'use server';

import { db } from '@/db';
import { giftCardRedemptions, giftCards } from '@/db/schema';
import { and, eq, inArray } from 'drizzle-orm';
import { auth } from '@/auth';
import { isAdmin } from '@/lib/roles';
import { settleCreatorPromos, type SettlementResult } from '@/lib/settlement';

/** Admin button: run the creator settlement job now. */
export async function settleCreatorPromosNow(): Promise<SettlementResult> {
  const session = await auth();
  if (!(await isAdmin(session?.user?.id, session?.user?.email ?? undefined))) {
    return { success: false, settledCount: 0, paidCreators: 0, totalUsdc: '0.00', error: 'Not authorized.' };
  }
  return settleCreatorPromos();
}

/**
 * Manual reconciliation — mark outstanding promo debts as settled WITHOUT
 * an on-chain transfer. Use after paying creators by hand (e.g. from
 * Coinbase). Admin-gated for defence in depth. No treasury key needed.
 */
export async function markPromosSettledManually() {
  const session = await auth();
  const allowed = await isAdmin(session?.user?.id, session?.user?.email ?? undefined);
  if (!allowed) {
    return { success: false, settledCount: 0, error: 'Not authorized.' };
  }

  try {
    const rows = await db
      .select({ id: giftCardRedemptions.id })
      .from(giftCardRedemptions)
      .innerJoin(giftCards, eq(giftCards.id, giftCardRedemptions.giftCardId))
      .where(and(eq(giftCardRedemptions.settled, false), eq(giftCards.prefunded, false)));

    if (rows.length === 0) {
      return { success: true, settledCount: 0 };
    }

    await db
      .update(giftCardRedemptions)
      .set({ settled: true, settlementTx: 'manual' })
      .where(inArray(giftCardRedemptions.id, rows.map((r) => r.id)));

    return { success: true, settledCount: rows.length };
  } catch (error) {
    console.error('[settlement] manual settle failed:', error);
    return { success: false, settledCount: 0, error: 'Manual settlement failed.' };
  }
}

/** Total USDC Pico currently owes creators for unsettled promos. */
export async function getOutstandingPromoLiability() {
  try {
    const rows = await db
      .select({ amount: giftCardRedemptions.valueUsed })
      .from(giftCardRedemptions)
      .innerJoin(giftCards, eq(giftCards.id, giftCardRedemptions.giftCardId))
      .where(and(eq(giftCardRedemptions.settled, false), eq(giftCards.prefunded, false)));
    const total = rows.reduce((s, r) => s + Number(r.amount), 0);
    return { success: true, outstanding: total.toFixed(2), count: rows.length };
  } catch (error) {
    console.error('[settlement] liability query failed:', error);
    return { success: false, outstanding: '0.00', count: 0 };
  }
}
