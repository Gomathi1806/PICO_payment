import { and, eq, like, notLike, sql } from 'drizzle-orm';
import { db } from '@/db';
import { giftCards, payments, picoLinks } from '@/db/schema';
import { FEE_CHANGED_AT, PICO_FEE_BPS, legacyFeeBps } from '@/lib/constants';

// Server-only. x402 sales carry no Pico fee and are stored with a CAIP-2
// network prefix, which is how they are told apart from checkout sales.
const X402_PREFIX = 'eip155:';

/** The fee on this creator's next checkout sale: nothing until they have sold once. */
export async function nextSaleFeeBps(creatorId: string): Promise<number> {
  const ownedLink = sql`${picoLinks.creatorId} = ${creatorId}`;
  const [sale, gift] = await Promise.all([
    db.select({ id: payments.id })
      .from(payments)
      .innerJoin(picoLinks, eq(payments.linkId, picoLinks.id))
      .where(and(ownedLink, notLike(payments.txHash, `${X402_PREFIX}%`)))
      .limit(1),
    // A fan's gift is a paid sale too; it is recorded on the gift card.
    db.select({ id: giftCards.id })
      .from(giftCards)
      .innerJoin(picoLinks, sql`${giftCards.scopeId} = ${picoLinks.id}::text`)
      .where(and(ownedLink, eq(giftCards.funderType, 'fan'), like(giftCards.fundingTx, '0x%')))
      .limit(1),
  ]);
  return sale.length || gift.length ? Number(PICO_FEE_BPS) : 0;
}

type Sale = { creatorId: string; amount: string; txHash: string; createdAt: Date | null };

/** Estimated Pico fees on past sales, at the rate in force when each was made. */
export function feesOnSales(sales: Sale[]): number {
  const hasSold = new Set<string>();
  let total = 0;
  for (const s of [...sales].sort((a, b) => Number(a.createdAt) - Number(b.createdAt))) {
    if (s.txHash.startsWith(X402_PREFIX)) continue;
    const isFirst = !hasSold.has(s.creatorId);
    hasSold.add(s.creatorId);
    const amount = Number(s.amount);
    const bps = s.createdAt && s.createdAt < FEE_CHANGED_AT
      ? legacyFeeBps(amount)
      : isFirst ? 0n : PICO_FEE_BPS;
    total += (amount * Number(bps)) / 10_000;
  }
  return total;
}
