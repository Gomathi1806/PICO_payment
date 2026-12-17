import { createPublicClient, http, isAddress, parseAbiItem, parseEventLogs, parseUnits, WaitForTransactionReceiptTimeoutError, type Hex } from 'viem';
import { base } from 'viem/chains';
import { and, inArray, ne, or, eq } from 'drizzle-orm';
import { db } from '@/db';
import { giftCards, payments } from '@/db/schema';
import { FEE_CHANGED_AT, PICO_FEE_BPS, PICO_TREASURY_ADDRESS, USDC_MAINNET_ADDRESS, legacyFeeBps, splitFee } from '@/lib/constants';
import { proofCommitment, proofMessage, transferWithProof, type PaymentProof } from '@/lib/payment-proof';

// Server-only. Plain module, not 'use server': nothing here is callable
// from the browser.

const RPC_URL = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
const TX_HASH_RE = /^0x[0-9a-f]{64}$/i;
const SIGNATURE_MAX_AGE_S = 60n * 60n;
// Checkout pages left open over the fee change still send the old split.
const LEGACY_FEE_UNTIL = BigInt(FEE_CHANGED_AT.getTime() / 1000) + 48n * 60n * 60n;
const TRANSFER_EVENT = parseAbiItem(
  'event Transfer(address indexed from, address indexed to, uint256 value)',
);

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: 'invalid' | 'pending' | 'needs-signature' };

/**
 * The least the creator must receive for `price`, after Pico's fee share.
 * They may receive more: the first sale has no fee. `legacyUnits` is the
 * lower share from before the fee was cut.
 */
export function creatorUnitsFor(price: string): { units: bigint; legacyUnits: bigint } {
  const total = parseUnits(price, 6);
  const feeOn = PICO_TREASURY_ADDRESS !== '0x0000000000000000000000000000000000000000';
  if (!feeOn) return { units: total, legacyUnits: total };
  return {
    units: splitFee(total, PICO_FEE_BPS).creatorAmount,
    legacyUnits: splitFee(total, legacyFeeBps(Number(price))).creatorAmount,
  };
}

/** Confirm on Base that `payer` paid `recipient`, and that the caller is the payer. */
export async function verifyUsdcPayment(args: {
  txHash: string;
  payer: string;
  recipient: string;
  units: bigint;
  legacyUnits: bigint;
  scope: string;
  proof: PaymentProof;
}): Promise<VerifyResult> {
  const { txHash, payer, recipient, units, legacyUnits, scope, proof } = args;
  if (!TX_HASH_RE.test(txHash) || !isAddress(payer) || !isAddress(recipient) || units <= 0n || legacyUnits <= 0n) {
    return { ok: false, reason: 'invalid' };
  }
  if (typeof proof?.secret !== 'string' || proof.secret.length < 32) {
    return { ok: false, reason: 'invalid' };
  }

  const hash = txHash as Hex;
  const client = createPublicClient({ chain: base, transport: http(RPC_URL) });

  try {
    const receipt = await client.waitForTransactionReceipt({ hash, timeout: 20_000 });
    if (receipt.status !== 'success') return { ok: false, reason: 'invalid' };

    const least = legacyUnits < units ? legacyUnits : units;
    const received = parseEventLogs({ abi: [TRANSFER_EVENT], logs: receipt.logs }).filter((l) =>
      l.address.toLowerCase() === USDC_MAINNET_ADDRESS.toLowerCase() &&
      l.args.from.toLowerCase() === payer.toLowerCase() &&
      l.args.to.toLowerCase() === recipient.toLowerCase() &&
      l.args.value >= least,
    ).map((l) => l.args.value);
    if (!received.length) return { ok: false, reason: 'invalid' };

    const block = await client.getBlock({ blockHash: receipt.blockHash });
    const paid = received.filter((value) => value >= units || block.timestamp < LEGACY_FEE_UNTIL);
    if (!paid.length) return { ok: false, reason: 'invalid' };

    // Smart wallets nest the call inside a larger one, so look for the
    // exact transfer + commitment anywhere in the transaction input.
    const tx = await client.getTransaction({ hash });
    const commitment = proofCommitment(scope, proof.secret);
    const input = tx.input.toLowerCase();
    if (paid.some((value) => input.includes(transferWithProof(recipient, value, commitment).slice(2).toLowerCase()))) {
      return { ok: true };
    }

    if (!proof.signature) return { ok: false, reason: 'needs-signature' };

    // Recent payments only, so an old unrelated transfer can't be reused.
    if (BigInt(Math.floor(Date.now() / 1000)) - block.timestamp > SIGNATURE_MAX_AGE_S) {
      return { ok: false, reason: 'invalid' };
    }
    const signed = await client.verifyMessage({
      address: payer,
      message: proofMessage(scope, hash),
      signature: proof.signature,
    });
    return signed ? { ok: true } : { ok: false, reason: 'invalid' };
  } catch (error) {
    if (!(error instanceof WaitForTransactionReceiptTimeoutError)) {
      console.error('[verify-payment] lookup failed:', error);
    }
    return { ok: false, reason: 'pending' };
  }
}

/**
 * Has this transaction already bought something else? One payment buys
 * one thing. x402 payments are stored with a CAIP-2 network prefix.
 */
export async function isTxSpentElsewhere(
  txHash: string,
  current: { linkId: string } | { giftCardId: string | null },
): Promise<boolean> {
  const hash = txHash.toLowerCase();
  const forms = [hash, `eip155:${base.id}:${hash}`];
  const isUnlock = 'linkId' in current;

  const [payment, gift] = await Promise.all([
    db.query.payments.findFirst({
      where: isUnlock
        ? and(
            inArray(payments.txHash, forms),
            // An x402 row already delivered its content over HTTP.
            or(ne(payments.linkId, current.linkId), eq(payments.txHash, forms[1])),
          )
        : inArray(payments.txHash, forms),
    }),
    db.query.giftCards.findFirst({
      where: !isUnlock && current.giftCardId
        ? and(eq(giftCards.fundingTx, hash), ne(giftCards.id, current.giftCardId))
        : eq(giftCards.fundingTx, hash),
    }),
  ]);
  return Boolean(payment || gift);
}
