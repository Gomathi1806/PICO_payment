'use server';

import { db } from '@/db';
import { articles, picoLinks, users, payments } from '@/db/schema';
import { cleanArticle, loadArticle, type ArticleInput, type UnlockedArticle } from '@/lib/article';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { currentUserId } from '@/lib/session';
import { feesOnSales, nextSaleFeeBps } from '@/lib/fees';
import { creatorUnitsFor, isTxSpentElsewhere, verifyUsdcPayment } from '@/lib/verify-payment';
import { unlockScope, type PaymentProof } from '@/lib/payment-proof';

const LOGIN_AGAIN = 'Please log in again.';

/** Only web links: a `javascript:` URL would run in the buyer's browser. */
function cleanContentUrl(raw: string | undefined): { ok: boolean; url: string | null } {
  const value = raw?.trim();
  if (!value) return { ok: true, url: null };
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    return { ok: url.protocol === 'https:' || url.protocol === 'http:', url: url.href };
  } catch {
    return { ok: false, url: null };
  }
}

const isValidPrice = (price: string) => /^\d{1,8}(\.\d{1,2})?$/.test(price) && Number(price) > 0;

export async function createPicoLink(data: {
  title: string;
  description: string;
  price: string;
  contentUrl?: string;
  article?: ArticleInput;
  type?: string;
}) {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, error: LOGIN_AGAIN };
    if (!isValidPrice(data.price)) return { success: false, error: 'Enter a price above zero, like 0.50.' };
    const content = cleanContentUrl(data.contentUrl);
    if (!content.ok) return { success: false, error: 'The content URL must be a web link.' };

    const cleaned = data.article ? cleanArticle(data.article) : null;
    if (cleaned && !cleaned.ok) return { success: false, error: cleaned.error };

    const id = crypto.randomUUID();
    const insertLink = db.insert(picoLinks).values({
      id,
      title: data.title,
      description: data.description,
      price: data.price,
      creatorId,
      contentUrl: content.url,
      type: data.type || 'PDF',
    });
    // Together or not at all, so nobody can buy a link with no article.
    if (cleaned?.article) {
      await db.batch([insertLink, db.insert(articles).values({ linkId: id, ...cleaned.article })]);
    } else {
      await insertLink;
    }

    revalidatePath('/dashboard');
    return { success: true, id };
  } catch (error) {
    console.error('Failed to create pico link:', error);
    return { success: false, error: 'Database connection failed. Check your DATABASE_URL in .env' };
  }
}

// Owner-only fetch — includes contentUrl so creators can edit it.
// Ownership is checked against the session, never a caller-supplied id.
export async function getPicoLinkForOwner(linkId: string) {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, link: null };
    const link = await db.query.picoLinks.findFirst({
      where: (picoLinks, { and, eq }) => and(
        eq(picoLinks.id, linkId),
        eq(picoLinks.creatorId, creatorId),
      ),
    });
    if (!link) return { success: false, link: null };
    const article = await loadArticle(linkId);
    return {
      success: true,
      link: {
        ...link,
        articleBody: article?.text ?? null,
        siteOrigin: article?.siteOrigin ?? null,
        createdAt: link.createdAt ? link.createdAt.toISOString() : null,
      },
    };
  } catch (error) {
    console.error('Failed to fetch owner link:', error);
    return { success: false, link: null };
  }
}

// Update an existing link. Re-checks ownership inside the WHERE clause
// so a creator can never patch a link that isn't theirs even if they
// guess another link's UUID.
export async function updatePicoLink(data: {
  linkId: string;
  title?: string;
  description?: string;
  price?: string;
  contentUrl?: string;
  article?: ArticleInput;
  type?: string;
}) {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, error: LOGIN_AGAIN };
    if (data.price !== undefined && !isValidPrice(data.price)) {
      return { success: false, error: 'Enter a price above zero, like 0.50.' };
    }
    const content = cleanContentUrl(data.contentUrl);
    if (!content.ok) return { success: false, error: 'The content URL must be a web link.' };

    const cleaned = data.article ? cleanArticle(data.article) : null;
    if (cleaned && !cleaned.ok) return { success: false, error: cleaned.error };

    const updateValues: Record<string, unknown> = {};
    if (data.title !== undefined) updateValues.title = data.title;
    if (data.description !== undefined) updateValues.description = data.description;
    if (data.price !== undefined) updateValues.price = data.price;
    if (data.contentUrl !== undefined) updateValues.contentUrl = content.url;
    if (data.type !== undefined) updateValues.type = data.type;

    // Article-only edit: still run the update, as it is the ownership check.
    if (cleaned && Object.keys(updateValues).length === 0) updateValues.creatorId = creatorId;
    if (Object.keys(updateValues).length === 0) {
      return { success: false, error: 'No fields to update.' };
    }

    const result = await db
      .update(picoLinks)
      .set(updateValues)
      .where(sql`${picoLinks.id} = ${data.linkId} AND ${picoLinks.creatorId} = ${creatorId}`)
      .returning({ id: picoLinks.id });

    if (!result.length) {
      return { success: false, error: 'Link not found or you do not own it.' };
    }

    // Ownership was just proven by the update above.
    if (cleaned?.article) {
      const values = { ...cleaned.article, updatedAt: new Date() };
      await db.insert(articles).values({ linkId: data.linkId, ...values })
        .onConflictDoUpdate({ target: articles.linkId, set: values });
    } else if (cleaned) {
      await db.delete(articles).where(eq(articles.linkId, data.linkId));
    }

    revalidatePath('/dashboard');
    revalidatePath(`/p/${data.linkId}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to update pico link:', error);
    return { success: false, error: 'Failed to update link.' };
  }
}

export async function getPicoLinks() {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, links: [] };

    const links = await db.query.picoLinks.findMany({
      where: (picoLinks, { eq }) => eq(picoLinks.creatorId, creatorId),
      orderBy: (picoLinks, { desc }) => [desc(picoLinks.createdAt)],
    });
    
    // Convert Date objects to ISO strings to prevent client-side serialization errors
    const serializedLinks = (links || []).map(link => ({
      ...link,
      createdAt: link.createdAt ? link.createdAt.toISOString() : null,
    }));

    return { success: true, links: serializedLinks };
  } catch (error) {
    console.error('Failed to fetch pico links:', error);
    return { success: false, links: [] };
  }
}

// Public lookup for the unlock page. Must NEVER include contentUrl —
// confirmPayment returns that, only after the caller proves they paid. Also strips URLs from the
// description as defence-in-depth in case the creator mispasted the
// gated link into the teaser field.
export async function getPicoLinkById(id: string) {
  try {
    const link = await db.query.picoLinks.findFirst({
      where: (picoLinks, { eq }) => eq(picoLinks.id, id),
    });

    if (!link) return { success: true, link: null };

    const { contentUrl: _hidden, creatorId: _creator, description, ...safe } = link;
    const sanitizedDescription = stripUrls(description || '');

    return {
      success: true,
      link: {
        ...safe,
        description: sanitizedDescription,
        createdAt: link.createdAt ? link.createdAt.toISOString() : null,
      },
    };
  } catch (error) {
    console.error('Failed to fetch pico link:', error);
    return { success: false, link: null };
  }
}

// Strip any http(s):// or www. URLs so the teaser description can't
// accidentally reveal the gated content link.
function stripUrls(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, '[link removed — visible after unlock]')
    .replace(/\bwww\.\S+/gi, '[link removed — visible after unlock]');
}

// Where a checkout pays, and the Pico fee it should split off.
export async function getCreatorWalletByLinkId(linkId: string) {
  try {
    const link = await db.query.picoLinks.findFirst({
      where: (picoLinks, { eq }) => eq(picoLinks.id, linkId),
    });

    if (!link) return { success: false, walletAddress: null, error: 'Link not found' };

    const creator = await db.query.users.findFirst({
      where: eq(users.id, link.creatorId),
    });

    if (!creator?.walletAddress) {
      return { success: false, walletAddress: null, error: 'Creator has not connected their wallet yet' };
    }

    return { success: true, walletAddress: creator.walletAddress, feeBps: await nextSaleFeeBps(creator.id) };
  } catch (error) {
    console.error('Failed to fetch creator wallet:', error);
    return { success: false, walletAddress: null, error: 'Failed to fetch creator info' };
  }
}

/**
 * The only way a direct checkout unlocks content. Confirms on Base that
 * the caller paid this link's creator the full price, records the sale
 * once, and returns the gated URL. Safe to call again with the same
 * proof: that is how a buyer re-opens what they bought.
 */
export async function confirmPayment(data: {
  linkId: string;
  txHash: string;
  payerAddress: string;
  proof: PaymentProof;
}): Promise<
  | { success: true; contentUrl: string | null; article: UnlockedArticle | null }
  | { success: false; reason: 'invalid' | 'pending' | 'needs-signature' }
> {
  try {
    const { linkId, payerAddress, proof } = data;
    const txHash = String(data.txHash).toLowerCase();

    const link = await db.query.picoLinks.findFirst({ where: eq(picoLinks.id, linkId) });
    if (!link) return { success: false, reason: 'invalid' };
    const creator = await db.query.users.findFirst({ where: eq(users.id, link.creatorId) });
    if (!creator?.walletAddress) return { success: false, reason: 'invalid' };

    const result = await verifyUsdcPayment({
      txHash,
      payer: payerAddress,
      recipient: creator.walletAddress,
      ...creatorUnitsFor(link.price),
      scope: unlockScope(linkId),
      proof,
    });
    if (!result.ok) return { success: false, reason: result.reason };
    if (await isTxSpentElsewhere(txHash, { linkId })) return { success: false, reason: 'invalid' };

    const recorded = await db.query.payments.findFirst({
      where: and(eq(payments.linkId, linkId), eq(payments.txHash, txHash)),
    });
    if (!recorded) {
      await db.insert(payments).values({ linkId, txHash, payerAddress, amount: link.price });
    }
    return { success: true, contentUrl: link.contentUrl ?? null, article: await loadArticle(linkId) };
  } catch (error) {
    console.error('Failed to confirm payment:', error);
    return { success: false, reason: 'pending' };
  }
}

// Get total earnings for a creator
export async function getCreatorEarnings() {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, totalEarnings: '0.00', totalSales: 0, totalFees: 0 };

    const sales = await db
      .select({
        creatorId: picoLinks.creatorId,
        amount: payments.amount,
        txHash: payments.txHash,
        createdAt: payments.createdAt,
      })
      .from(payments)
      .innerJoin(picoLinks, eq(payments.linkId, picoLinks.id))
      .where(eq(picoLinks.creatorId, creatorId));

    return {
      success: true,
      totalEarnings: sales.reduce((sum, s) => sum + Number(s.amount), 0).toFixed(2),
      totalSales: sales.length,
      totalFees: feesOnSales(sales),
    };
  } catch (error) {
    console.error('Failed to fetch earnings:', error);
    return { success: true, totalEarnings: '0.00', totalSales: 0, totalFees: 0 };
  }
}

// Get sales count per link
export async function getLinkSalesCount(linkId: string) {
  try {
    const result = await db
      .select({ count: sql<number>`COUNT(${payments.id})` })
      .from(payments)
      .where(eq(payments.id, linkId));

    return result[0]?.count || 0;
  } catch (error) {
    console.error('Failed to fetch sales count:', error);
    return 0;
  }
}

// Per-link aggregate stats (sales count + total earned) for a creator's dashboard.
export async function getPerLinkStats() {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, stats: {} };

    const rows = await db
      .select({
        linkId: payments.linkId,
        count: sql<number>`COUNT(${payments.id})`,
        total: sql<string>`COALESCE(SUM(${payments.amount}), '0.00')`,
      })
      .from(payments)
      .innerJoin(picoLinks, eq(payments.linkId, picoLinks.id))
      .where(eq(picoLinks.creatorId, creatorId))
      .groupBy(payments.linkId);

    const stats: Record<string, { sales: number; earned: string }> = {};
    for (const r of rows) {
      stats[r.linkId] = { sales: Number(r.count), earned: r.total };
    }
    return { success: true, stats };
  } catch (error) {
    console.error('Failed to fetch per-link stats:', error);
    return { success: false, stats: {} };
  }
}

// Recent payments for the activity feed (last 10 by default).
export async function getRecentActivity(limit = 10) {
  try {
    const creatorId = await currentUserId();
    if (!creatorId) return { success: false, activity: [] };

    const rows = await db
      .select({
        id: payments.id,
        linkId: payments.linkId,
        amount: payments.amount,
        txHash: payments.txHash,
        createdAt: payments.createdAt,
        title: picoLinks.title,
      })
      .from(payments)
      .innerJoin(picoLinks, eq(payments.linkId, picoLinks.id))
      .where(eq(picoLinks.creatorId, creatorId))
      .orderBy(sql`${payments.createdAt} DESC`)
      .limit(limit);

    const serialized = rows.map((r) => ({
      ...r,
      createdAt: r.createdAt ? r.createdAt.toISOString() : null,
    }));
    return { success: true, activity: serialized };
  } catch (error) {
    console.error('Failed to fetch recent activity:', error);
    return { success: false, activity: [] };
  }
}

// Live USDC → GBP rate via Coinbase's public spot API, cached 60s server-side.
let gbpRateCache: { rate: number; ts: number } | null = null;
export async function getUSDCtoGBP() {
  try {
    if (gbpRateCache && Date.now() - gbpRateCache.ts < 60_000) {
      return { success: true, rate: gbpRateCache.rate };
    }
    const res = await fetch('https://api.coinbase.com/v2/prices/USDC-GBP/spot', {
      next: { revalidate: 60 },
    });
    const json = await res.json();
    const rate = Number(json?.data?.amount) || 0.78;
    gbpRateCache = { rate, ts: Date.now() };
    return { success: true, rate };
  } catch {
    return { success: true, rate: 0.78 };
  }
}
