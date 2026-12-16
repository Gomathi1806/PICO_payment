'use client';

import React, { useState } from 'react';

/** Substack blocks scripts, so writers add the paywall as a linked image and a button. */
export default function SubstackCard({ linkId, title, price, origin }: {
  linkId: string; title: string; price: string; origin: string;
}) {
  const [copied, setCopied] = useState<'link' | 'button' | null>(null);
  const image = `/p/${linkId}/opengraph-image`;
  const url = `${origin}/p/${linkId}?from=substack`;
  const button = `Read the full article — ${price} USDC`;

  const copy = async (what: 'link' | 'button', text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
      <p style={{ color: 'var(--text-muted)', margin: '0 0 0.85rem' }}>
        Substack doesn&apos;t run outside scripts, so use this card instead. Readers tap it, pay, and read the rest on Pico.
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
          {copied === 'button' ? '✓ Copied' : 'Copy button text'}
        </button>
      </div>
      <ol style={{ color: 'var(--text-muted)', paddingLeft: '1.2rem', margin: 0, listStyle: 'decimal' }}>
        <li>In your Substack post, write the free part, then add the card image.</li>
        <li>Select the image, choose the link icon, and paste the copied link.</li>
        <li>Below it, add a custom button from the Buttons menu with the same link and the button text.</li>
        <li>Preview the post and tap both before you publish.</li>
      </ol>
      <p style={{ color: 'var(--text-muted)', margin: '0.85rem 0 0' }}>
        Never put the paid text in the Substack post. If you change the title or price, replace the card. Substack&apos;s agreement restricts taking subscription payments outside Substack, so use this for single articles and check their current terms.
      </p>
    </div>
  );
}
