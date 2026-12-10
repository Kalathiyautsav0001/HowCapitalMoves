/** Dual-currency highlight pill, e.g. "$10B / ₹84,000 Cr". */
export function MetricPill({ value, size = 'sm' }: { value?: string; size?: 'sm' | 'md' }) {
  if (!value) return null
  const [usd, inr] = value.split('/').map((s) => s.trim())
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-gain/30 bg-gain/[0.08] font-semibold tabular-nums text-gain-ink ${
        size === 'md' ? 'px-3 py-1 text-[13px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-gain" aria-hidden />
      <span>{usd}</span>
      {inr && (
        <>
          <span className="text-gain-ink/50" aria-hidden>/</span>
          <span>{inr}</span>
        </>
      )}
    </span>
  )
}
