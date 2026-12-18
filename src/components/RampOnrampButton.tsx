'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Ramp Network, opened in its hosted page, as a funding option for UK
 * readers who would rather pay with PayPal (Ramp offers PayPal for UK
 * purchases only).
 *
 * USDC goes straight to the reader's own connected wallet; Pico never
 * holds it. Ramp requires a partner API key (hostApiKey), so the button
 * only appears once NEXT_PUBLIC_RAMP_API_KEY is set. Ramp's key is a
 * public identifier for the widget, not a secret.
 */
const RAMP_KEY = process.env.NEXT_PUBLIC_RAMP_API_KEY;

export function rampEnabled(): boolean {
  return Boolean(RAMP_KEY);
}

export default function RampOnrampButton({ walletAddress, fiatAmount = 10, onClosed }: {
  walletAddress?: string;
  fiatAmount?: number; // in GBP
  onClosed?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  if (!RAMP_KEY) return null;

  const open = () => {
    if (!walletAddress || busy) return;
    const params = new URLSearchParams({
      hostApiKey: RAMP_KEY,
      hostAppName: 'Pico',
      hostLogoUrl: `${window.location.origin}/favicon.ico`,
      defaultFlow: 'ONRAMP',
      enabledCryptoAssets: 'BASE_USDC',
      outAsset: 'BASE_USDC',
      inAsset: 'GBP',
      // Ramp wants fiat in minor units: £10.00 → "1000".
      inAssetValue: String(Math.round(Math.max(fiatAmount, 6) * 100)),
      userAddress: walletAddress,
      selectedCountryCode: 'GB',
    });
    const popup = window.open(`https://app.rampnetwork.com/?${params}`, 'ramp', 'width=460,height=720');
    if (!popup) {
      window.location.href = `https://app.rampnetwork.com/?${params}`;
      return;
    }
    setBusy(true);
    pollRef.current = setInterval(() => {
      if (popup.closed) {
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = null;
        setBusy(false);
        onClosed?.();
      }
    }, 700);
  };

  return (
    <button
      type="button"
      onClick={open}
      disabled={busy || !walletAddress}
      className="btn btn-secondary"
      style={{ width: '100%', padding: '0.85rem', fontSize: '0.85rem' }}
    >
      {busy ? 'Ramp is open…' : '🅿️ Add USDC with PayPal (UK, via Ramp)'}
    </button>
  );
}
