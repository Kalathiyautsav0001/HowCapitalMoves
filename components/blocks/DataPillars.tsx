export interface DataPillarsValue {
  unitEconomics?: string
  revenueVsProfit?: string
  cashBurnVsProfitEngine?: string
  competitorMargins?: string
  financialTakeaway?: string
}

const ROWS: Array<{ key: keyof DataPillarsValue; title: string }> = [
  { key: 'unitEconomics', title: 'Unit Economics' },
  { key: 'revenueVsProfit', title: '5-Year Revenue vs. Profit' },
  { key: 'cashBurnVsProfitEngine', title: 'Cash Burn vs. Profit Engine' },
  { key: 'competitorMargins', title: 'Competitor Margin Comparison' },
  { key: 'financialTakeaway', title: 'Financial Takeaway' },
]

export function DataPillars({ value }: { value: DataPillarsValue }) {
  return (
    <section className="not-prose card my-10 overflow-hidden" aria-labelledby="pillars-title">
      <header className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
        <h2 id="pillars-title" className="font-serif text-lg font-semibold text-ink">The 5 Data Pillars</h2>
        <span className="eyebrow text-subtle">Summary</span>
      </header>
      <ol className="divide-y divide-line">
        {ROWS.map(({ key, title }, i) => {
          const text = value[key]
          if (!text) return null
          const last = key === 'financialTakeaway'
          return (
            <li key={key} className={`grid grid-cols-[2rem_1fr] gap-3 px-5 py-4 sm:grid-cols-[2.5rem_1fr] sm:px-6 ${last ? 'bg-gain/[0.06]' : ''}`}>
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold tabular-nums ${
                  last ? 'bg-gain text-[#0B132B]' : 'border border-line text-muted'
                }`}
                aria-hidden
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{text}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
