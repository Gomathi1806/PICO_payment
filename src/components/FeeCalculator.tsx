'use client';

import React, { useMemo, useState } from 'react';
import { calculateFeeBps } from '@/lib/constants';

interface Provider {
  name: string;
  net: (price: number) => number;
  rejects?: (price: number) => boolean;
  highlight?: boolean;
}

// US dollar rates, with 1 USDC counted as $1. Only platforms whose
// published fee fits a one-off sale are listed.
const PROVIDERS: Provider[] = [
  {
    name: 'Stripe US card (2.9% + $0.30)',
    net: (p) => Math.max(0, p - (p * 0.029 + 0.3)),
    rejects: (p) => p < 0.5, // Stripe's published USD minimum charge
  },
  {
    name: 'Gumroad direct sale (10% + $0.50)',
    net: (p) => Math.max(0, p - (p * 0.1 + 0.5)),
  },
  {
    name: 'Pico reader sale',
    // Same tiers the checkout charges.
    net: (p) => p * (1 - Number(calculateFeeBps(p)) / 10_000),
    highlight: true,
  },
];

const fmt = (n: number) =>
  `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`;

/**
 * Inline calculator that lets a prospect plug their own price + monthly
 * volume in and see the per-transaction and per-month net comparison.
 * Designed to drop into either landing page without extra wrapper styles.
 */
export default function FeeCalculator() {
  const [price, setPrice] = useState(1);
  const [volume, setVolume] = useState(1000);

  const rows = useMemo(() => {
    return PROVIDERS.map((p) => {
      const rejected = p.rejects?.(price) ?? false;
      const net = rejected ? 0 : p.net(price);
      return {
        ...p,
        rejected,
        perTx: net,
        perMonth: net * volume,
      };
    });
  }, [price, volume]);

  const picoMonth = rows.find((r) => r.highlight)?.perMonth ?? 0;

  return (
    <div
      className="glass"
      style={{
        padding: '1.5rem',
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(99,102,241,0.01) 100%)',
        border: '1px solid rgba(99,102,241,0.2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>📊 What would you actually keep?</h3>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Plug in your numbers</span>
      </div>

      {/* Inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <NumberField
          label="Price per unlock"
          unit="USDC"
          value={price}
          onChange={setPrice}
          min={0.1}
          max={500}
          step={0.1}
        />
        <NumberField
          label="Unlocks / month"
          value={volume}
          onChange={setVolume}
          min={1}
          max={1_000_000}
          step={50}
        />
      </div>

      {/* Comparison table */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        padding: '0.75rem 1rem',
        marginBottom: '1rem',
        overflowX: 'auto',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ color: 'var(--text-muted)', fontSize: '0.65rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              <th style={{ textAlign: 'left', padding: '0.4rem 0.25rem' }}>Provider</th>
              <th style={{ textAlign: 'right', padding: '0.4rem 0.25rem' }}>Net per unlock</th>
              <th style={{ textAlign: 'right', padding: '0.4rem 0.25rem' }}>Net / month</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} style={{ borderTop: '1px solid var(--card-border)' }}>
                <td style={{
                  padding: '0.6rem 0.25rem',
                  fontWeight: r.highlight ? 700 : 400,
                  color: r.highlight ? 'var(--success)' : r.rejected ? '#f87171' : 'inherit',
                }}>
                  {r.name}
                </td>
                <td style={{ padding: '0.6rem 0.25rem', textAlign: 'right' }}>
                  {r.rejected ? <span style={{ color: '#f87171' }}>Below minimum</span> : fmt(r.perTx)}
                </td>
                <td style={{
                  padding: '0.6rem 0.25rem',
                  textAlign: 'right',
                  fontWeight: r.highlight ? 700 : 600,
                  color: r.highlight ? 'var(--success)' : 'inherit',
                }}>
                  {r.rejected ? '—' : fmt(r.perMonth)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
        At <b style={{ color: 'white' }}>{fmt(price)}</b> and <b style={{ color: 'white' }}>{volume.toLocaleString('en-US')}</b> sales a month, you keep <b style={{ color: 'var(--success)' }}>{fmt(picoMonth)}</b> with Pico.
      </div>

      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.75rem', lineHeight: 1.4 }}>
        Pico takes 5% under 10 USDC, 4% under 50, 3.8% under 100 and 2.8% above. Payments made through x402, including AI agents, have no Pico fee. Other platforms&apos; fees vary by country and can change. Cashing out USDC may cost extra.
      </div>
    </div>
  );
}

function NumberField({
  label, unit, value, onChange, min, max, step,
}: {
  label: string; unit?: string; value: number; onChange: (n: number) => void;
  min: number; max: number; step: number;
}) {
  // Decimal keypad when the field is a price, integer-only otherwise.
  const mode: 'decimal' | 'numeric' = unit ? 'decimal' : 'numeric';
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.35rem', letterSpacing: '0.05em' }}>
        {label}
      </span>
      <div style={{ position: 'relative' }}>
        {unit && (
          <span style={{
            position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', fontSize: '0.75rem',
          }}>{unit}</span>
        )}
        <input
          type="number"
          inputMode={mode}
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
            padding: unit ? '0.7rem 3.2rem 0.7rem 0.9rem' : '0.7rem 0.9rem',
            borderRadius: '10px',
            color: 'white',
            fontSize: '0.95rem',
            outline: 'none',
          }}
        />
      </div>
    </label>
  );
}
