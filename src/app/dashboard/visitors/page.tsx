'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getVisitorReport, type VisitorReport, type VisitorRow } from '@/app/actions/visitors';

const PERIODS = [7, 30, 90];
const n = (value: number) => value.toLocaleString('en-US');
const muted: React.CSSProperties = { color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5 };

export default function VisitorsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [days, setDays] = useState(30);
  const [result, setResult] = useState<{ days: number; report: VisitorReport | null } | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let cancelled = false;
    getVisitorReport(days)
      .catch(() => null)
      .then((report) => { if (!cancelled) setResult({ days, report }); });
    return () => { cancelled = true; };
  }, [days, status]);

  const ready = result?.days === days;
  const report = ready ? result.report : null;

  return (
    <div className="animate-fade" style={{ paddingBottom: '4rem' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link href="/dashboard" aria-label="Back to dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '1.2rem' }}>←</Link>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Visitor report</h1>
          <p style={{ ...muted, margin: '0.2rem 0 0' }}>Who is opening your paywalls: readers, AI companies and other bots.</p>
        </div>
      </header>

      <div role="group" aria-label="Period" style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem' }}>
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === days}
            onClick={() => setDays(p)}
            className="btn btn-secondary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.78rem', ...(p === days ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}) }}
          >
            {p} days
          </button>
        ))}
      </div>

      {!ready && <p style={{ ...muted, textAlign: 'center', padding: '4rem 0' }}>Loading your visitors…</p>}
      {ready && !report && (
        <p role="alert" style={{ ...muted, textAlign: 'center', padding: '4rem 0' }}>
          The report didn&apos;t load. Refresh the page to try again.
        </p>
      )}
      {report && <Report report={report} />}
    </div>
  );
}

function Report({ report }: { report: VisitorReport }) {
  const { totals } = report;
  return (
    <>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <Total label="Reader visits" value={totals.reader} strong />
        <Total label="AI company visits" value={totals.ai} strong />
        <Total label="Search and previews" value={totals.search} />
        <Total label="Other bots" value={totals.tool} />
        <Total label="Unclear" value={totals.unknown} />
      </section>

      <Panel title="AI companies">
        {report.ai.length === 0
          ? <p style={muted}>No AI company has opened your paywalls in the last {report.days} days.</p>
          : <Rows rows={report.ai} />}
      </Panel>

      <Panel title="Your paywalls">
        {report.links.length === 0 ? (
          <p style={muted}>No reader or AI visits yet. <Link href="/dashboard" style={{ color: 'var(--accent)' }}>Share a link</Link> to get your first ones.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                  <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem 0.35rem 0', fontWeight: 500 }}>Title</th>
                  <Th>Readers</Th><Th>AI</Th><Th>Sales</Th>
                </tr>
              </thead>
              <tbody>
                {report.links.map((l) => (
                  <tr key={l.id} style={{ borderTop: '1px solid var(--card-border)' }}>
                    <td style={{ padding: '0.55rem 0.5rem 0.55rem 0', overflowWrap: 'anywhere' }}>{l.title}</td>
                    <Td>{l.readers}</Td><Td>{l.ai}</Td><Td>{l.sales}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {report.sources.length > 0 && (
        <Panel title="Where readers came from">
          <Rows rows={report.sources} />
        </Panel>
      )}

      {report.tools.length > 0 && (
        <Panel title="Other bots">
          <p style={{ ...muted, margin: '0 0 0.6rem' }}>Directories, price checkers and scripts. Most never buy.</p>
          <Rows rows={report.tools} />
        </Panel>
      )}

      <div className="glass" style={{ padding: '1.25rem', ...muted }}>
        <b style={{ color: 'white' }}>How to read this</b>
        <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.1rem', listStyle: 'disc' }}>
          <li>It counts visits to your Pico paywalls, not your whole website. Many AI crawlers read a page without loading the paywall on it, so the real number is probably higher.</li>
          <li>Visitors name themselves and can pretend to be someone else, so treat these as estimates. Your own visits count too.</li>
          <li>“Unclear” looks like a browser but didn&apos;t come from a page, so it is probably a script.</li>
          <li>Visits to Pico checkout links are counted from 16 December 2026. Earlier numbers cover embeds and direct API requests only.</li>
        </ul>
      </div>
    </>
  );
}

function Total({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="glass" style={{ padding: '0.9rem 1rem' }}>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: '0.2rem', color: strong ? 'white' : 'var(--text-muted)' }}>{n(value)}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
      <h2 style={{ fontSize: '1rem', margin: '0 0 0.75rem' }}>{title}</h2>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: (Pick<VisitorRow, 'name' | 'visits'> & Partial<VisitorRow>)[] }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {rows.map((r) => (
        <li key={r.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.5rem 0', borderTop: '1px solid var(--card-border)', fontSize: '0.82rem' }}>
          <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {r.name}
            {(r.detail || r.lastSeen) && (
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {[r.detail, r.lastSeen && `last seen ${new Date(r.lastSeen).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>
          <div style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{n(r.visits)} {r.visits === 1 ? 'visit' : 'visits'}</div>
        </li>
      ))}
    </ul>
  );
}

const Th = ({ children }: { children: React.ReactNode }) => (
  <th style={{ textAlign: 'right', padding: '0.35rem 0 0.35rem 0.75rem', fontWeight: 500 }}>{children}</th>
);
const Td = ({ children }: { children: number }) => (
  <td style={{ textAlign: 'right', padding: '0.55rem 0 0.55rem 0.75rem', fontVariantNumeric: 'tabular-nums' }}>{n(children)}</td>
);
