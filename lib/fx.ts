/**
 * Today's US dollar to rupee rate for the top bar.
 * Two free sources (no key needed), checked at most once an hour; both publish a daily rate.
 * If both fail, the bar shows the fallback and labels it as approximate.
 */
export const FALLBACK_USD_INR = 95

export type UsdInr = { rate: number; live: boolean; date?: string }

const sources: { url: string; read: (j: any) => { rate?: number; date?: string } }[] = [
  { url: 'https://open.er-api.com/v6/latest/USD', read: (j) => ({ rate: j?.rates?.INR, date: j?.time_last_update_utc ? new Date(j.time_last_update_utc).toISOString().slice(0, 10) : undefined }) },
  { url: 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR', read: (j) => ({ rate: j?.rates?.INR, date: j?.date }) },
]

export async function getUsdInr(): Promise<UsdInr> {
  for (const s of sources) {
    try {
      const res = await fetch(s.url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) })
      if (!res.ok) continue
      const { rate, date } = s.read(await res.json())
      if (typeof rate === 'number' && rate > 50 && rate < 200) return { rate, live: true, date }
    } catch {
      // try the next source
    }
  }
  return { rate: FALLBACK_USD_INR, live: false }
}
