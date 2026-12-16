import { ImageResponse } from 'next/og';

export const CARD_SIZE = { width: 1200, height: 630 };

const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/**
 * The paywall as a picture, for places that don't run embed.js: Substack
 * posts, newsletters and social previews. Only public teaser text goes in.
 */
export function paywallCard(card: { title: string; description: string; price: string; action: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', background: '#f8f5ee', color: '#0b0b0d',
          padding: '64px 72px', borderTop: '14px solid #0b0b0d',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 60, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            {clip(card.title, 90)}
          </div>
          <div style={{ display: 'flex', fontSize: 31, lineHeight: 1.4, color: '#4b5563', marginTop: 26 }}>
            {clip(card.description.replace(/\s+/g, ' ').trim(), 130)}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', background: '#0b0b0d', color: '#f8f5ee', fontSize: 34, padding: '22px 38px' }}>
            {`${card.action} — ${card.price} USDC`}
          </div>
          <div style={{ display: 'flex', fontSize: 27, color: '#4b5563' }}>Pay once with Pico</div>
        </div>
      </div>
    ),
    {
      ...CARD_SIZE,
      // The default is cached for a year, which would keep an old price alive.
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=300' },
    },
  );
}
