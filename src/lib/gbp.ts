/** Pounds per USDC, or null if the rate can't be fetched. Refreshed hourly. */
export async function loadGbpRate(): Promise<number | null> {
  try {
    const res = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USDC', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { rates?: { GBP?: string } } };
    const rate = Number(json.data?.rates?.GBP);
    return rate > 0 ? rate : null;
  } catch {
    return null;
  }
}

/** A USDC price as a rounded guide in pounds, such as "About 8p" or "About £1.56". */
export function approxGbp(usdc: string, rate: number | null): string | null {
  if (!rate) return null;
  const pence = Math.round(Number(usdc) * rate * 100);
  if (!Number.isFinite(pence)) return null;
  if (pence < 1) return 'Under 1p';
  return pence < 100 ? `About ${pence}p` : `About £${(pence / 100).toFixed(2)}`;
}
