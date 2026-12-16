import { db } from '@/db';
import { widgetViews } from '@/db/schema';

/** Save one paywall visit. Analytics must never break a page, so it can't throw. */
export async function recordView(view: {
  linkId: string;
  referrer: string | null;
  userAgent: string | null;
}) {
  try {
    await db.insert(widgetViews).values({
      linkId: view.linkId,
      referrer: view.referrer?.slice(0, 500) ?? null,
      userAgent: view.userAgent?.slice(0, 500) ?? null,
    });
  } catch (e) {
    console.warn('[pico] widget_views insert failed:', e);
  }
}
