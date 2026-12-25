import React from 'react';

/**
 * Shared footer used on every entry-point page (home, signup, login,
 * dashboard, payment page). Names the providers that sell USDC to our
 * users and carries a risk warning. It is not legal sign-off: the UK
 * financial promotion rules still apply to what our pages say.
 *
 * `variant="compact"` shrinks the spacing for places where the footer
 * sits under a dense UI (the creator dashboard) rather than at the
 * end of a long marketing page.
 */
export default function LegalFooter({ variant = 'default' }: { variant?: 'default' | 'compact' }) {
  const compact = variant === 'compact';
  return (
    <footer
      style={{
        marginTop: compact ? '3rem' : '6rem',
        paddingTop: '2rem',
        paddingBottom: compact ? '2rem' : '4rem',
        borderTop: '1px solid var(--card-border)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        maxWidth: '640px',
        marginInline: 'auto',
      }}
    >
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
        Built on{' '}
        <a
          href="https://www.x402.org"
          target="_blank"
          rel="noopener"
          style={{ color: 'var(--accent)' }}
        >
          x402
        </a>{' '}
        · Settled on Base L2 · Coinbase Smart Wallet
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', margin: 0, lineHeight: 1.55 }}>
        © 2026 Pico · Pico is a non-custodial software platform and is not FCA authorised or registered. USDC is bought and sold through Coinbase or Transak Limited (FCA-registered cryptoasset firm, 928910){process.env.NEXT_PUBLIC_RAMP_API_KEY && <>, or Ramp Swaps Ltd (FCA-registered cryptoasset firm, 928783)</>}, not from Pico. Cryptoassets are high-risk investments — you may lose all the money you put in.
      </p>
    </footer>
  );
}
