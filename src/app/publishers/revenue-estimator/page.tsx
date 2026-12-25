import Link from 'next/link';
import RevenueCalculator from '@/components/RevenueCalculator';

export const metadata = {
  title: 'Pico Revenue Estimator — What could single article sales add?',
  description:
    'Enter your monthly visitors and an article price to see what single article sales would pay you in USDC.',
};

export default function RevenueEstimatorPage() {
  return (
    <div className="animate-fade" style={{ paddingBottom: '4rem' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <Link href="/" style={{ fontSize: '1.2rem', fontWeight: 800, textDecoration: 'none', color: 'white' }}>
          Pico.
        </Link>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Link href="/publishers" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'underline' }}>
            Creator pitch
          </Link>
          <Link href="/publishers/print" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'underline' }}>
            Newsroom pitch
          </Link>
          <Link href="/publishers/demo" style={{ fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'underline' }}>
            Demo article →
          </Link>
        </div>
      </nav>

      <header style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em',
          color: 'var(--success)', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)',
          padding: '0.3rem 0.7rem', borderRadius: '100px', marginBottom: '1.25rem',
        }}>
          REVENUE ESTIMATOR · 30 SECONDS · NO SIGN-UP
        </div>
        <h1 className="text-gradient" style={{ fontSize: '2.2rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '0.9rem' }}>
          What could single article sales add?
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.5 }}>
          Enter your numbers to see what you would earn if a small share of article reads were bought. Prices are in USDC, a digital dollar.
        </p>
      </header>

      <RevenueCalculator />

      {/* What this means + CTA */}
      <section style={{ marginTop: '2rem' }}>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Like the numbers? See it on a real article.</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem', lineHeight: 1.5 }}>
            The demo shows the paywall card and how the article opens. The payment step is simulated, and you don&apos;t need to sign up.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/publishers/demo" className="btn btn-primary" style={{ padding: '0.8rem 1.4rem', fontSize: '0.85rem', textDecoration: 'none' }}>
              Try the demo article →
            </Link>
            <a
              href="mailto:newsrooms@picomicropay.nl?subject=Pico%20revenue%20estimator%20%E2%80%94%20%5Bpublication%5D"
              className="btn btn-secondary"
              style={{ padding: '0.8rem 1.4rem', fontSize: '0.85rem', textDecoration: 'none' }}
            >
              Email us to discuss
            </a>
          </div>
        </div>
      </section>

      <footer style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        <p>
          Built on the <a href="https://www.x402.org" target="_blank" rel="noopener" style={{ color: 'var(--accent)' }}>x402 protocol</a> · USDC on Base L2 · USDC available through Transak Limited (FCA-registered cryptoasset firm, 928910).
        </p>
      </footer>
    </div>
  );
}
