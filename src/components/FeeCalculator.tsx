'use client';

import React, { useState } from 'react';
import { PICO_FEE_BPS } from '@/lib/constants';

const KEEP = 1 - Number(PICO_FEE_BPS) / 10_000;

const fmt = (n: number) =>
  `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} USDC`;

/** What a publisher keeps per unlock and per month, at their own price and volume. */
export default function FeeCalculator() {
  const [price, setPrice] = useState(1);
  const [volume, setVolume] = useState(1000);

  const perUnlock = price * KEEP;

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

      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
        You keep <b style={{ color: 'var(--success)' }}>{fmt(perUnlock)}</b> per unlock, or <b style={{ color: 'var(--success)' }}>{fmt(perUnlock * volume)}</b> a month at {volume.toLocaleString('en-US')} sales.
      </div>

      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.75rem', lineHeight: 1.4 }}>
        After Pico&apos;s 2.5% fee. There is no fee on your first sale. Payments made through x402, including AI agents, have no Pico fee. Cashing out USDC may cost extra.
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
