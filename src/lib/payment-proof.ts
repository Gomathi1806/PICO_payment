import { concatHex, encodeFunctionData, keccak256, stringToHex, type Hex } from 'viem';
import { ERC20_ABI } from '@/lib/constants';

/**
 * Binds an on-chain USDC transfer to the browser that made it.
 *
 * Transaction hashes and payer addresses are public, so they prove that
 * someone paid, not who is asking. The buyer's browser therefore keeps a
 * random secret and appends its hash to the transfer calldata (ERC-20
 * ignores trailing bytes). Only that browser can reveal the secret, and
 * the hash includes the scope, so a payment can't unlock anything else.
 */
export type PaymentProof = { secret: string; signature?: Hex };

export const unlockScope = (linkId: string) => `unlock:${linkId}`;
export const giftScope = (linkId: string) => `gift:${linkId}`;

export function createSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function proofCommitment(scope: string, secret: string): Hex {
  return keccak256(stringToHex(`pico:${scope}:${secret}`));
}

/** transfer(to, amount) calldata carrying the commitment. */
export function transferWithProof(to: Hex, amount: bigint, commitment: Hex): Hex {
  return concatHex([
    encodeFunctionData({ abi: ERC20_ABI, functionName: 'transfer', args: [to, amount] }),
    commitment,
  ]);
}

/** Fallback for wallets that drop the commitment: the payer signs this. */
export function proofMessage(scope: string, txHash: string): string {
  return `Pico: confirm this payment is mine.\n\nFor: ${scope}\nTransaction: ${txHash.toLowerCase()}`;
}
