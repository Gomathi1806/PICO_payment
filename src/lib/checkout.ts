import type { Config } from 'wagmi';
import { signMessage } from 'wagmi/actions';
import type { Hex } from 'viem';
import { confirmPayment } from '@/app/actions/pico';
import type { UnlockedArticle } from '@/lib/article';
import { proofMessage, type PaymentProof } from '@/lib/payment-proof';

type Reason = 'invalid' | 'pending' | 'needs-signature';

/**
 * Ask the server to verify a payment, waiting out slow confirmations.
 * `check` gets the proof, plus a wallet signature if the server asks.
 */
export async function proveWithRetry<T extends { success: boolean; reason?: Reason }>(
  config: Config,
  args: { scope: string; txHash: string; payer: string; secret: string },
  check: (proof: PaymentProof) => Promise<T>,
): Promise<T> {
  const proof: PaymentProof = { secret: args.secret };
  let result = await check(proof);
  for (let attempt = 0; attempt < 3 && !result.success; attempt++) {
    if (result.reason === 'needs-signature' && !proof.signature) {
      proof.signature = await signMessage(config, {
        account: args.payer as Hex,
        message: proofMessage(args.scope, args.txHash),
      });
    } else if (result.reason === 'pending') {
      await new Promise((r) => setTimeout(r, 3000));
    } else {
      break;
    }
    result = await check(proof);
  }
  return result;
}

// The buyer's receipt stays on this device so a refresh re-opens what
// they bought, and a slow confirmation never means paying twice.
export type Receipt = { txHash: string; payer: string; secret: string };
const receiptKey = (linkId: string) => `pico_receipt_${linkId}`;

export function saveReceipt(linkId: string, receipt: Receipt) {
  try { localStorage.setItem(receiptKey(linkId), JSON.stringify(receipt)); } catch { /* private mode */ }
}

export async function reopenPurchase(linkId: string): Promise<
  { contentUrl: string | null; article: UnlockedArticle | null; txHash: string } | null
> {
  try {
    const raw = localStorage.getItem(receiptKey(linkId));
    if (!raw) return null;
    const { txHash, payer, secret } = JSON.parse(raw) as Receipt;
    const res = await confirmPayment({ linkId, txHash, payerAddress: payer, proof: { secret } });
    return res.success ? { contentUrl: res.contentUrl, article: res.article, txHash } : null;
  } catch {
    return null;
  }
}
