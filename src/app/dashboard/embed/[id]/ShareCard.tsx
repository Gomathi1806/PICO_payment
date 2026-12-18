'use client';

import React, { useState } from 'react';

export type SharePlatform = 'substack' | 'linkedin';

const GUIDES: Record<SharePlatform, { intro: string; steps: string[]; note: string }> = {
  substack: {
    intro: "Substack doesn't run outside scripts, so use this card instead. Readers tap it, pay, and read the rest on Pico.",
    steps: [
      'In your Substack post, write the free part, then add the card image.',
      'Select the image, choose the link icon, and paste the copied link.',
      'Below it, add a custom button from the Buttons menu with the same link and the button text.',
      'Preview the post and tap both before you publish.',
    ],
    note: "Substack's agreement restricts taking subscription payments outside Substack, so use this for single articles and check their current terms.",
  },
  linkedin: {
    intro: "LinkedIn doesn't run outside scripts either. Use this card in a LinkedIn article or newsletter, or share the link in a post. Readers pay and read the rest on Pico.",
    steps: [
      'In a LinkedIn article or newsletter, write the free part, then add the card image.',
      'Select the image and paste the copied link, if your editor offers a link for images.',
      'Below it, type the button text, select it, choose Link, and paste the same link.',
      'In a normal post, paste the link instead: LinkedIn shows the card, title and price as a preview.',
      'Preview the article and tap the link before you publish.',
    ],
    note: 'LinkedIn may show posts with outside links to fewer people. Articles and newsletters are a safer place for the card.',
  },
};

/** Platforms that block scripts get the paywall as a linked image and a link or button. */
export default function ShareCard({ platform, linkId, title, price, origin }: {
  platform: SharePlatform; linkId: string; title: string; price: string; origin: string;
}) {
  const guide = GUIDES[platform];
  const [copied, setCopied] = useState<'link' | 'button' | null>(null);
  const image = `/p/${linkId}/opengraph-image`;
  const url = `${origin}/p/${linkId}?from=${platform}`;
  const button = `Read the full article — ${price} USDC`;

  const copy = async (what: 'link' | 'button', text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
      <p style={{ color: 'var(--text-muted)', margin: '0 0 0.85rem' }}>
        {guide.intro}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={`Paywall card for ${title}, ${price} USDC`}
        width={1200}
        height={630}
        style={{ width: '100%', height: 'auto', borderRadius: '10px', border: '1px solid var(--card-border)' }}
      />
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '0.85rem 0' }}>
        <a href={image} download={`pico-card-${linkId.slice(0, 8)}.png`} className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.55rem 0.9rem', textDecoration: 'none' }}>
          Download card
        </a>
        <button type="button" onClick={() => copy('link', url)} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '0.55rem 0.9rem' }}>
          {copied === 'link' ? '✓ Copied' : 'Copy link'}
        </button>
        <button type="button" onClick={() => copy('button', button)} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '0.55rem 0.9rem' }}>
          {copied === 'button' ? '✓ Copied' : platform === 'linkedin' ? 'Copy link text' : 'Copy button text'}
        </button>
      </div>
      <ol style={{ color: 'var(--text-muted)', paddingLeft: '1.2rem', margin: 0, listStyle: 'decimal' }}>
        {guide.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <p style={{ color: 'var(--text-muted)', margin: '0.85rem 0 0' }}>
        Never put the paid text in the free part. If you change the title or price, replace the card. {guide.note}
      </p>
    </div>
  );
}
