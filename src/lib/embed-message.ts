import type { UnlockedArticle } from '@/lib/article';

/**
 * Tell the publisher page that opened this checkout about the unlock.
 *
 * Article text is only ever addressed to the website its creator
 * registered. The browser drops the message for any other page, so an
 * unrelated site can't open a checkout and collect what a reader owns.
 */
export function notifyPublisherPage(linkId: string, txHash: string | null, article: UnlockedArticle | null) {
  const opener = window.opener as Window | null;
  if (!opener || opener.closed) return;

  if (!article) {
    // Link-only products: no content in the message, so any origin is fine.
    opener.postMessage({ type: 'pico:unlock', linkId, txHash }, '*');
    setTimeout(() => window.close(), 2500);
    return;
  }
  if (!article.siteOrigin) return;

  // Close only once the page confirms it is showing the article.
  // Otherwise the reader keeps it here.
  const onReceived = (event: MessageEvent) => {
    if (event.origin !== article.siteOrigin || event.data?.type !== 'pico:received') return;
    window.removeEventListener('message', onReceived);
    setTimeout(() => window.close(), 1500);
  };
  window.addEventListener('message', onReceived);
  opener.postMessage({ type: 'pico:unlock', linkId, txHash, articleHtml: article.html }, article.siteOrigin);
}
