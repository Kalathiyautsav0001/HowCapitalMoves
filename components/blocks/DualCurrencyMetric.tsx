export interface DualCurrencyMetricValue {
  label: string
  usd: string
  inr: string
  context?: string
  trend?: 'up' | 'down' | 'neutral'
}

export function DualCurrencyMetric({ value }: { value: DualCurrencyMetricValue }) {
  const { label, usd, inr, context, trend = 'neutral' } = value
  const tone = trend === 'up' ? 'text-gain-ink' : trend === 'down' ? 'text-loss-ink' : 'text-subtle'
  const bar = trend === 'up' ? 'bg-gain' : trend === 'down' ? 'bg-loss' : 'bg-line'
  return (
    <aside className="not-prose card relative my-8 overflow-hidden" aria-label={label}>
      <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} aria-hidden />
      <div className="px-5 py-4 sm:px-6">
        <p className="eyebrow text-subtle">{label}</p>
        <div className="mt-3 grid grid-cols-2 divide-x divide-line">
          <div className="pr-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">$ USD</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-[28px]">{usd}</p>
          </div>
          <div className="pl-4 sm:pl-6">
            <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">₹ INR</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-[28px]">{inr}</p>
          </div>
        </div>
        {context && (
          <p className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${tone}`}>
            {trend === 'up' && <span aria-hidden>▲</span>}
            {trend === 'down' && <span aria-hidden>▼</span>}
            {context}
          </p>
        )}
      </div>
    </aside>
  )
}
