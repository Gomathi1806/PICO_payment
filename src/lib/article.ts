import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { articles } from '@/db/schema';

// Server-only. Articles are stored as plain text and never leave the
// server until a payment or gift has been verified by the caller.

export const MAX_ARTICLE_CHARS = 200_000;

export type UnlockedArticle = {
  text: string;
  /** Built by escaping everything first, so it is safe to insert. */
  html: string;
  /** The only website the checkout popup may hand the article to. */
  siteOrigin: string | null;
};

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

/** Paragraphs, "## headings", **bold** and [links](https://…). */
export function articleToHtml(text: string): string {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const heading = /^##\s+([^\n]+)\n?([\s\S]*)$/.exec(block);
      if (!heading) return `<p>${inline(block)}</p>`;
      return `<h2>${inline(heading[1])}</h2>${heading[2].trim() ? `<p>${inline(heading[2].trim())}</p>` : ''}`;
    })
    .join('');
}

export async function loadArticle(linkId: string): Promise<UnlockedArticle | null> {
  const row = await db.query.articles.findFirst({ where: eq(articles.linkId, linkId) });
  if (!row) return null;
  return { text: row.body, html: articleToHtml(row.body), siteOrigin: row.siteOrigin };
}

export type ArticleInput = { body: string; website: string };

/** Validates a creator's article. `article: null` means remove it. */
export function cleanArticle(
  input: ArticleInput,
): { ok: true; article: { body: string; siteOrigin: string | null } | null } | { ok: false; error: string } {
  const body = String(input.body ?? '').replace(/\r\n/g, '\n').trim();
  if (!body) return { ok: true, article: null };
  if (body.length > MAX_ARTICLE_CHARS) return { ok: false, error: 'That article is too long (200,000 characters maximum).' };

  const website = String(input.website ?? '').trim();
  if (!website) return { ok: true, article: { body, siteOrigin: null } };
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(website) ? website : `https://${website}`);
    const local = url.hostname === 'localhost' && url.protocol === 'http:';
    if (url.protocol !== 'https:' && !local) return { ok: false, error: 'Your website address must start with https://' };
    return { ok: true, article: { body, siteOrigin: url.origin } };
  } catch {
    return { ok: false, error: 'Enter your website like https://example.com' };
  }
}
