import { cache } from 'react';
import { getPicoLinkById } from '@/app/actions/pico';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The public, pre-payment view of a link. Shared by the page and its metadata. */
export const loadTeaser = cache(async (id: string) => {
  if (!UUID_RE.test(id)) return null;
  const { link } = await getPicoLinkById(id);
  return link ?? null;
});
