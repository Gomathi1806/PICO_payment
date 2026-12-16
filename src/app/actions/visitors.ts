'use server';

import { and, count, eq, gte, inArray, max } from 'drizzle-orm';
import { db } from '@/db';
import { payments, picoLinks, widgetViews } from '@/db/schema';
import { currentUserId } from '@/lib/session';
import { identifyVisitor, visitSource, type VisitorKind } from '@/lib/visitors';

export type VisitorRow = { name: string; detail?: string; visits: number; lastSeen: string };
export type VisitorReport = {
  days: number;
  totals: Record<VisitorKind, number>;
  ai: VisitorRow[];
  tools: VisitorRow[];
  sources: { name: string; visits: number }[];
  links: { id: string; title: string; readers: number; ai: number; sales: number }[];
};

const PERIODS = [7, 30, 90];

/** Who visited the signed-in creator's paywalls. Null if signed out or it failed. */
export async function getVisitorReport(requestedDays: number): Promise<VisitorReport | null> {
  const creatorId = await currentUserId();
  if (!creatorId) return null;
  const days = PERIODS.includes(requestedDays) ? requestedDays : 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const links = await db
      .select({ id: picoLinks.id, title: picoLinks.title })
      .from(picoLinks)
      .where(eq(picoLinks.creatorId, creatorId));

    const report: VisitorReport = {
      days,
      totals: { reader: 0, ai: 0, search: 0, tool: 0, unknown: 0 },
      ai: [], tools: [], sources: [], links: [],
    };
    if (links.length === 0) return report;
    const ids = links.map((l) => l.id);

    const [visits, sales] = await Promise.all([
      db
        .select({
          linkId: widgetViews.linkId,
          userAgent: widgetViews.userAgent,
          referrer: widgetViews.referrer,
          visits: count(),
          lastSeen: max(widgetViews.createdAt),
        })
        .from(widgetViews)
        .where(and(inArray(widgetViews.linkId, ids), gte(widgetViews.createdAt, since)))
        .groupBy(widgetViews.linkId, widgetViews.userAgent, widgetViews.referrer),
      db
        .select({ linkId: payments.linkId, sales: count() })
        .from(payments)
        .where(and(inArray(payments.linkId, ids), gte(payments.createdAt, since)))
        .groupBy(payments.linkId),
    ]);

    const perLink = new Map(links.map((l) => [l.id, { ...l, readers: 0, ai: 0, sales: 0 }]));
    for (const row of sales) perLink.get(row.linkId)!.sales = row.sales;

    const ai = new Map<string, VisitorRow>();
    const tools = new Map<string, VisitorRow>();
    const sources = new Map<string, number>();

    for (const row of visits) {
      const visitor = identifyVisitor(row.userAgent, row.referrer);
      report.totals[visitor.kind] += row.visits;
      if (visitor.kind === 'reader') {
        perLink.get(row.linkId)!.readers += row.visits;
        const source = visitSource(row.referrer!);
        sources.set(source, (sources.get(source) ?? 0) + row.visits);
        continue;
      }
      if (visitor.kind === 'ai') perLink.get(row.linkId)!.ai += row.visits;
      const group = visitor.kind === 'ai' ? ai : visitor.kind === 'tool' ? tools : null;
      if (!group) continue;
      const lastSeen = row.lastSeen?.toISOString() ?? '';
      const seen = group.get(visitor.name);
      group.set(visitor.name, {
        name: visitor.name,
        detail: visitor.detail,
        visits: (seen?.visits ?? 0) + row.visits,
        lastSeen: seen && seen.lastSeen > lastSeen ? seen.lastSeen : lastSeen,
      });
    }

    const byVisits = (a: { visits: number }, b: { visits: number }) => b.visits - a.visits;
    report.ai = [...ai.values()].sort(byVisits);
    report.tools = [...tools.values()].sort(byVisits).slice(0, 8);
    report.sources = [...sources].map(([name, n]) => ({ name, visits: n })).sort(byVisits).slice(0, 8);
    report.links = [...perLink.values()]
      .filter((l) => l.readers || l.ai || l.sales)
      .sort((a, b) => b.sales - a.sales || b.readers - a.readers || b.ai - a.ai);
    return report;
  } catch (error) {
    console.error('[visitors] report failed:', error);
    return null;
  }
}
