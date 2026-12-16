import { CARD_SIZE, paywallCard } from '@/lib/paywall-card';
import { loadTeaser } from '@/lib/teaser';

export const alt = 'Paywall card with the title and price';
export const size = CARD_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-dynamic';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const link = await loadTeaser((await params).id);
  if (!link) return new Response('Not found', { status: 404 });
  return paywallCard({
    title: link.title,
    description: link.description,
    price: link.price,
    action: link.type === 'Article' ? 'Read the full article' : 'Unlock',
  });
}
