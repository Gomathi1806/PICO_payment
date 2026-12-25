import Link from 'next/link';
import FeeCalculator from '@/components/FeeCalculator';
import RevenueCalculator from '@/components/RevenueCalculator';

export const metadata = {
  title: 'Pico for Publishers — Per-article micropayments for newsletters and journalism',
  description:
    'Sell single articles from 0.20 USDC. Keep 97.5%. Readers and AI agents pay once, and the money goes straight to your wallet.',
};

const EMBED_SNIPPET = `<!-- Place where you want the paywall -->
<div class="pico-paywall"
     data-article
     data-link-id="YOUR_PICO_LINK_ID"
     data-price="0.50"
     data-title="The full article">
</div>

<!-- Place once near </body> -->
<script src="https://picomicropay.nl/embed.js" async></script>`;

export default function PublishersPage() {
  return (
    <div className="animate-fade" style={{ paddingBottom: '4rem' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <Link href="/" style={{ fontSize: '1.2rem', fontWeight: 800, textDecoration: 'none', color: 'white' }}>
          Pico.
        </Link>
        <Link href="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '10px', textDecoration: 'none' }}>
          Get started
        </Link>
      </nav>

      {/* Hero */}
      <header style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
        <div style={{
          display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em',
          color: 'var(--accent)', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)',
          padding: '0.3rem 0.7rem', borderRadius: '100px', marginBottom: '1.5rem',
        }}>
          BUILT ON x402 · THE INTERNET&apos;S PAYMENT STANDARD
        </div>
        <h1 className="text-gradient" style={{ fontSize: '2.4rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1rem' }}>
          Sell one article for 0.20 USDC. Keep 97.5%.
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '580px', margin: '0 auto 2rem', lineHeight: 1.5 }}>
          For newsletters, newsrooms and independent writers. Readers pay once in <b style={{ color: 'white' }}>USDC, a digital dollar</b>, with no subscription. AI agents can pay too, through <b style={{ color: 'white' }}>x402</b>, an open payment protocol.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/signup"
             className="btn btn-primary" style={{ padding: '0.85rem 1.5rem', fontSize: '0.9rem', textDecoration: 'none' }}>
            Start selling — free
          </Link>
          <a href="#how" className="btn btn-secondary" style={{ padding: '0.85rem 1.5rem', fontSize: '0.9rem', textDecoration: 'none' }}>
            See how it works
          </a>
        </div>
      </header>

      {/* x402 differentiator */}
      <section className="glass" style={{
        padding: '1.5rem 1.75rem', marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(99,102,241,0.02) 100%)',
        border: '1px solid rgba(99,102,241,0.25)',
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: '#a5b4fc', marginBottom: '0.5rem' }}>
          🤖 AGENT-READY PAYWALL
        </div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.6rem' }}>
          A paywall AI agents can pay
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.55, margin: 0 }}>
          Most paywalls need a person to fill in a form. Pico also answers software with <b style={{ color: 'white' }}>HTTP 402 Payment Required</b>: the price, and how to pay it. An agent with an x402 wallet can buy the article by itself. Pico takes no fee on x402 payments, and your visitor report shows which AI companies are already visiting your paywalls.
        </p>
      </section>

      {/* The deal */}
      <section className="glass" style={{
        padding: '2rem', marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(16,185,129,0.02) 100%)',
        border: '1px solid rgba(16,185,129,0.25)',
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--success)', marginBottom: '0.5rem' }}>
          🤝 FOUNDING PUBLISHERS
        </div>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>We set it up with you</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
          We&apos;re onboarding our first 10 publishers personally. There is no setup cost and no monthly fee: Pico takes nothing from your first sale, then 2.5% of reader sales.
        </p>
        <ul style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.7, paddingLeft: '1.25rem', marginBottom: 0 }}>
          <li>Free 30-minute setup call</li>
          <li>Help putting your first three articles on sale</li>
          <li>Direct email support from the founder</li>
          <li>A report of the AI crawlers and readers visiting your paywalls</li>
        </ul>
      </section>

      {/* Why */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Why sell single articles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <FeatureCard
            icon="💸"
            title="Small prices work"
            body="Pico takes 2.5% with no fixed charge, so even a 0.20 USDC article pays you."
          />
          <FeatureCard
            icon="⚡"
            title="Paid directly"
            body="The reader pays your wallet. Pico never holds your money."
          />
          <FeatureCard
            icon="🛡️"
            title="Zero chargebacks"
            body="USDC payments are final, so there are no card disputes or dispute fees."
          />
          <FeatureCard
            icon="🌍"
            title="Global by default"
            body="One price in USDC for every country."
          />
          <FeatureCard
            icon="🪪"
            title="No Pico account for readers"
            body="They pay USDC from a wallet opened with FaceID or a fingerprint."
          />
          <FeatureCard
            icon="📈"
            title="Alongside subscriptions"
            body="An option for readers who want one story, not a membership."
          />
        </div>
      </section>

      {/* How it works */}
      <section id="how" style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>How it works</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem', lineHeight: 1.5 }}>
          Publish only the free preview on your site. Pico keeps the paid text and sends it to your page after the reader pays. It stays open on that device.
        </p>
        <pre style={{
          background: 'rgba(0,0,0,0.4)', border: '1px solid var(--card-border)', borderRadius: '12px',
          padding: '1.25rem', fontSize: '0.75rem', lineHeight: 1.5, overflowX: 'auto',
          color: '#e7e7ea', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}>
{EMBED_SNIPPET}
        </pre>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginTop: '1.25rem' }}>
          <StepCard num="1" title="Create a link" body="Sign up, paste the paid text and set a price, such as 0.50 USDC." />
          <StepCard num="2" title="Paste the embed" body="For WordPress, Ghost, Webflow and other sites that allow custom HTML. On Substack, use a paywall card." />
          <StepCard num="3" title="Reader unlocks" body="They pay in USDC and the rest of the article opens." />
          <StepCard num="4" title="You get paid" body="USDC goes straight to your wallet. Cash out through an exchange such as Coinbase." />
        </div>
      </section>

      {/* Substack */}
      <section className="glass" style={{ padding: '1.5rem 1.75rem', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.6rem' }}>Writing on Substack?</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
          Substack doesn&apos;t run outside scripts, so Pico makes a paywall card with your title and price. Add it to your post as a linked image, with a button below. Readers tap it, pay, and read the rest on Pico.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/publishers/opengraph-image"
          alt="Example paywall card: an article title, its price in USDC and a Read the full article button"
          width={1200}
          height={630}
          style={{ width: '100%', height: 'auto', borderRadius: '12px', border: '1px solid var(--card-border)' }}
        />
      </section>

      {/* Revenue opportunity calculator — the bigger of the two */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>What could single sales add?</h2>
        <RevenueCalculator />
      </section>

      {/* Per-transaction fee calculator */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>How much do you keep per unlock?</h2>
        <FeeCalculator />
      </section>

      {/* What you get */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>What a 1.00 USDC article pays you</h2>
        <div className="glass" style={{ padding: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ color: 'var(--text-muted)', fontSize: '0.7rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem 0' }}>Sale</th>
                <th style={{ textAlign: 'right', padding: '0.5rem 0' }}>Reader pays</th>
                <th style={{ textAlign: 'right', padding: '0.5rem 0' }}>You keep</th>
              </tr>
            </thead>
            <tbody>
              <SaleRow sale="Your first sale (no fee)" pays="1.00" keep="1.00" />
              <SaleRow sale="Reader sale (2.5% fee)" pays="1.00" keep="0.975" />
              <SaleRow sale="x402 sale, such as an AI agent (no fee)" pays="1.00" keep="1.00" />
            </tbody>
          </table>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.75rem', lineHeight: 1.4 }}>
            Amounts in USDC. Cashing out to your bank may cost extra.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Questions publishers actually ask</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Faq q="Do my readers need a crypto wallet or an account?"
               a="They don&#39;t need a Pico account. They do need USDC in a wallet. Pico opens a Coinbase Smart Wallet with FaceID or a fingerprint, with no seed phrase to write down. First-time buyers add USDC first, through Coinbase Onramp in the checkout, then pay. Today this suits readers who are comfortable with that step." />
          <Faq q="What happens if Pico goes bust?"
               a="Money already paid to you is in your own wallet, so it isn&#39;t affected. Keep your own copy of your articles, as the paywall would stop working." />
          <Faq q="How fast do I get paid?"
               a="The reader&#39;s payment goes to your wallet, usually within seconds. To get money in your bank, cash out through Coinbase Offramp from your Pico dashboard, or sell the USDC on another exchange. The exchange sets its own fees and timing." />
          <Faq q="What about chargebacks?"
               a="USDC payments can&#39;t be reversed by a card company. If you want to refund a reader, you send it yourself." />
          <Faq q="Does it work on WordPress / Ghost / Substack?"
               a="WordPress: paste it in a Custom HTML block, if your plan allows scripts. Ghost: use an HTML card. Substack blocks scripts, so Pico gives you a paywall card: an image and a button to add to your post. Readers pay and read the rest on Pico. Check Substack&#39;s terms before selling outside it." />
          <Faq q="What about rules and regulation?"
               a="Pico is software and never holds your money: readers pay your wallet directly. Rules on accepting and cashing out USDC depend on your country, so check with your accountant or adviser." />
          <Faq q="What about VAT?"
               a="You are the seller, so VAT and other taxes on your sales are your responsibility. Pico doesn&#39;t collect or file them." />
        </div>
      </section>

      {/* CTA */}
      <section className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Be a founding publisher</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', maxWidth: '480px', margin: '0 auto 1.5rem', lineHeight: 1.5 }}>
          We&apos;re hand-onboarding our first 10 publishers. Tell us about your publication and we&apos;ll help you put your first articles on sale.
        </p>
        <a href="mailto:hello@picomicropay.nl?subject=Pico%20founding%20publisher%20%E2%80%94%20%5Byour%20publication%5D&body=Hi%2C%0A%0AI%20publish%20%5Bname%5D%20with%20%5BX%5D%20readers%2C%20mostly%20about%20%5Btopic%5D.%20My%20current%20paywall%2Fmonetisation%20is%20%5Bsubscription%2Fmembership%2Fnone%5D.%20I%27d%20like%20to%20try%20Pico%20for%20%5Buse%20case%5D.%0A%0ASite%3A%20%5Burl%5D%0AAvailable%3A%20%5Bdates%2Ftimes%5D%0A%0AThanks!"
           className="btn btn-primary" style={{ padding: '0.85rem 1.5rem', fontSize: '0.9rem', textDecoration: 'none' }}>
          Email us to get started
        </a>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          Or sign up directly →{' '}
          <Link href="/signup" style={{ color: 'var(--accent)' }}>create a creator account</Link>
        </p>
      </section>

      {/* Ecosystem trust strip — third-party validation of the x402 integration */}
      <section style={{ marginTop: '3rem', textAlign: 'center' }}>
        {/* Product access after Coinbase's review, not a partnership: see TrustStrip.tsx. */}
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
          ✓ Pico has been reviewed and approved by Coinbase to use <b style={{ color: 'white' }}>Coinbase Onramp &amp; Offramp</b>.
          Readers buy USDC with Coinbase in the checkout, and you can cash out through Coinbase.
          This is approval to use Coinbase&apos;s service, not a partnership or an endorsement.
        </p>
        <div style={{
          fontSize: '0.65rem', color: 'var(--text-muted)',
          letterSpacing: '0.14em', textTransform: 'uppercase',
          fontWeight: 600, marginBottom: '0.85rem',
        }}>
          Listed in the x402 ecosystem
        </div>
        <a
          href="https://x402-list.com/services/pico?utm_source=badge&utm_medium=referral&utm_campaign=embed"
          target="_blank"
          rel="noopener"
          style={{ display: 'inline-block' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://x402-list.com/badge/pico.svg?data=uptime&period=7d"
            alt="Listed on x402-list — 7-day uptime"
            height={28}
            style={{ height: '28px', verticalAlign: 'middle' }}
          />
        </a>
      </section>

      <footer style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        <p>© 2026 Pico. Built on the <a href="https://www.x402.org" target="_blank" rel="noopener" style={{ color: 'var(--accent)' }}>x402 protocol</a>, Coinbase Smart Wallet &amp; Base L2.</p>
        <p style={{ marginTop: '0.5rem' }}>
          Pico is not FCA authorised or registered. USDC is bought and sold through Coinbase or Transak Limited (FCA-registered cryptoasset firm, 928910), not from Pico. Cryptoassets are high-risk investments — you may lose all the money you put in.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="glass" style={{ padding: '1.25rem' }}>
      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{title}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{body}</div>
    </div>
  );
}

function StepCard({ num, title, body }: { num: string; title: string; body: string }) {
  return (
    <div style={{
      padding: '1rem', background: 'rgba(255,255,255,0.02)',
      border: '1px solid var(--card-border)', borderRadius: '12px',
    }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '0.4rem' }}>STEP {num}</div>
      <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem' }}>{title}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{body}</div>
    </div>
  );
}

function SaleRow({ sale, pays, keep }: { sale: string; pays: string; keep: string }) {
  return (
    <tr style={{ borderTop: '1px solid var(--card-border)' }}>
      <td style={{ padding: '0.6rem 0' }}>{sale}</td>
      <td style={{ padding: '0.6rem 0', textAlign: 'right', color: 'var(--text-muted)' }}>{pays}</td>
      <td style={{ padding: '0.6rem 0', textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>{keep}</td>
    </tr>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <details className="glass" style={{ padding: '1rem 1.25rem' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', listStyle: 'none' }}>
        {q}
      </summary>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '0.75rem' }}>
        {a}
      </p>
    </details>
  );
}
