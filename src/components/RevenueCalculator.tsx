'use client';

import React, { useMemo, useState } from 'react';
import { calculateFeeBps } from '@/lib/constants';

/**
 * What single-article sales would pay at a few small purchase rates.
 *
 * The rates are examples, not forecasts: Pico doesn't have enough sales
 * yet to say what is typical, and the page must not imply otherwise.
 */
const EXAMPLE_RATES = [0.001, 0.005, 0.01];

const usdc = (n: number) =>
  `${n.toLocaleString('en-US', { maximumFractionDigits: 0 })} USDC`;
const count = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export default function RevenueCalculator() {
  const [visitors, setVisitors] = useState(50_000);
  const [articlesEach, setArticlesEach] = useState(2);
  const [price, setPrice] = useState(0.5);

  const reads = visitors * articlesEach;
  const rows = useMemo(() => {
    const keep = 1 - Number(calculateFeeBps(price)) / 10_000;
    return EXAMPLE_RATES.map((rate) => ({ rate, sales: reads * rate, net: reads * rate * price * keep }));
  }, [reads, price]);

  return (
    <div
      className="glass"
      style={{
        padding: '1.5rem',
        background: 'linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(16,185,129,0.01) 100%)',
        border: '1px solid rgba(16,185,129,0.25)',
        marginBottom: '2rem',
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <Field label="Monthly visitors" value={visitors} onChange={setVisitors} min={100} max={50_000_000} step={1_000} />
        <Field label="Articles read by each" value={articlesEach} onChange={setArticlesEach} min={1} max={50} step={1} />
        <Field label="Price per article" unit="USDC" value={price} onChange={setPrice} min={0.05} max={50} step={0.05} />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
              <th style={{ textAlign: 'left', padding: '0.4rem 0.25rem' }}>If this share of reads is bought</th>
              <th style={{ textAlign: 'right', padding: '0.4rem 0.25rem' }}>Sales a month</th>
              <th style={{ textAlign: 'right', padding: '0.4rem 0.25rem' }}>You keep</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.rate} style={{ borderTop: '1px solid var(--card-border)' }}>
                <td style={{ padding: '0.6rem 0.25rem' }}>{(r.rate * 100).toFixed(1)}%</td>
                <td style={{ padding: '0.6rem 0.25rem', textAlign: 'right' }}>{count(r.sales)}</td>
                <td style={{ padding: '0.6rem 0.25rem', textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>{usdc(r.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.9rem 0 0', lineHeight: 1.5 }}>
        Based on {count(reads)} article reads a month, after Pico&apos;s fee. These rates are examples, not forecasts: your own results will depend on your readers and your stories.
      </p>
    </div>
  );
}

function Field({
  label, unit, value, onChange, min, max, step,
}: {
  label: string; unit?: string; value: number; onChange: (n: number) => void;
  min: number; max: number; step: number;
}) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.3rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        {label}
      </span>
      <div style={{ position: 'relative' }}>
        {unit && (
          <span style={{
            position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', fontSize: '0.72rem',
          }}>{unit}</span>
        )}
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
          min={min}
          max={max}
          step={step}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--card-border)',
            padding: unit ? '0.65rem 3rem 0.65rem 0.75rem' : '0.65rem 0.75rem',
            borderRadius: '10px',
            color: 'white',
            fontSize: '0.9rem',
            outline: 'none',
          }}
        />
      </div>
    </label>
  );
}
