'use client';

import React from 'react';

const box: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--card-border)',
  padding: '1rem',
  borderRadius: '12px',
  color: 'white',
  fontSize: '0.9rem',
  outline: 'none',
};

/** Paid article text plus the website allowed to display it. */
export default function ArticleEditor({ body, website, onBody, onWebsite }: {
  body: string;
  website: string;
  onBody: (v: string) => void;
  onWebsite: (v: string) => void;
}) {
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const hint: React.CSSProperties = { fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: '0.4rem 0 0.9rem' };
  return (
    <div>
      <textarea
        rows={12}
        aria-label="Paid article text"
        placeholder="Paste the paid part of your article here."
        value={body}
        onChange={(e) => onBody(e.target.value)}
        maxLength={200_000}
        style={{ ...box, resize: 'vertical', lineHeight: 1.6 }}
      />
      <p style={hint}>
        {words.toLocaleString()} words · Leave a blank line between paragraphs. Use ## for a heading,
        **bold**, and [text](https://link). Images aren&apos;t supported yet.
      </p>
      <input
        type="url"
        aria-label="Your website"
        placeholder="https://yourpublication.com"
        value={website}
        onChange={(e) => onWebsite(e.target.value)}
        style={box}
      />
      <p style={hint}>
        Your website, exactly as readers see it (with or without www). After payment the article opens
        there. Leave blank to show it on Pico only. <b>Remove the paid text from your own page</b>, or
        people can still read it there for free.
      </p>
    </div>
  );
}
