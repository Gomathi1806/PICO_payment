import { CARD_SIZE, paywallCard } from '@/lib/paywall-card';

export const alt = 'Example Pico paywall card';
export const size = CARD_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return paywallCard({
    title: 'Why the local pub closed last Tuesday',
    description: 'What one parking rule, approved in a four-minute meeting, did to a street.',
    price: '0.50',
    action: 'Read the full article',
  });
}
