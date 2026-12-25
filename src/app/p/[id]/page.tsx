import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { loadTeaser } from '@/lib/teaser';
import { recordView } from '@/lib/record-view';
import { DIRECT_VISIT, LINKEDIN_VISIT, SUBSTACK_VISIT } from '@/lib/visitors';
import { loadGbpRate } from '@/lib/gbp';
import UnlockPage from './UnlockPage';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const link = await loadTeaser((await params).id);
  if (!link) return { title: 'Link not found | Pico' };
  const title = `${link.title} — ${link.price} USDC`;
  return {
    metadataBase: new URL('https://picomicropay.nl'),
    title,
    description: link.description,
    openGraph: { title, description: link.description, siteName: 'Pico', type: 'website' },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, query, request] = await Promise.all([params, searchParams, headers()]);

  // Readers sent here by embed.js were already counted on the publisher's page.
  const isPrefetch = request.has('next-router-prefetch') || /prefetch/.test(request.get('sec-purpose') ?? '');
  if (query.embed !== '1' && !isPrefetch && (await loadTeaser(id))) {
    const view = {
      linkId: id,
      referrer: query.from === 'substack' ? SUBSTACK_VISIT
        : query.from === 'linkedin' ? LINKEDIN_VISIT
        : request.get('referer') ?? DIRECT_VISIT,
      userAgent: request.get('user-agent'),
    };
    after(() => recordView(view));
  }

  // Vercel sets the country; pounds are only a useful guide in the UK.
  const inUk = request.get('x-vercel-ip-country') === 'GB' || process.env.NODE_ENV === 'development';
  return <UnlockPage id={id} gbpRate={inUk ? await loadGbpRate() : null} />;
}
