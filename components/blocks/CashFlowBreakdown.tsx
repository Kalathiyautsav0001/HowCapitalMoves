import Image from 'next/image'

interface FlowLine {
  _key?: string
  label: string
  usd: string
  inr?: string
  value?: number
}

export interface CashFlowValue {
  title?: string
  period?: string
  inflows?: FlowLine[]
  outflows?: FlowLine[]
  netLabel?: string
  netUsd?: string
  netInr?: string
  source?: string
  chart?: { alt?: string; asset?: { url?: string; metadata?: { dimensions?: { width: number; height: number } } } }
}

/** Use the explicit `value`; fall back to the first number in the USD string. */
const magnitude = (l: FlowLine) => {
  if (typeof l.value === 'number' && l.value >= 0) return l.value
  const m = l.usd?.replace(/,/g, '').match(/[\d.]+/)
  return m ? parseFloat(m[0]) : 0
}

const GAIN = '#00C805'
const LOSS = '#FF3B30'

/** Minimal two-stage Sankey: inflows → total → outflows + net. Pure SVG, no JS. */
function Sankey({ inflows, outflows, net }: { inflows: FlowLine[]; outflows: FlowLine[]; net: number }) {
  const W = 640
  const H = 280
  const nodeW = 10
  const gap = 8
  const right: Array<{ v: number; color: string }> = [
    ...outflows.map((o) => ({ v: magnitude(o), color: LOSS })),
    ...(net > 0 ? [{ v: net, color: GAIN }] : []),
  ]
  const left = inflows.map((i) => ({ v: magnitude(i), color: GAIN }))
  const totalIn = left.reduce((s, x) => s + x.v, 0)
  const totalOut = right.reduce((s, x) => s + x.v, 0)
  const total = Math.max(totalIn, totalOut) || 1
  const maxNodes = Math.max(left.length, right.length)
  const scale = (H - gap * (maxNodes - 1)) / total
  const midH = total * scale
  const midY = (H - midH) / 2
  const midX = W / 2 - nodeW / 2

  const stack = (items: { v: number }[]) => {
    const used = items.reduce((s, x) => s + x.v * scale, 0) + gap * (items.length - 1)
    let y = (H - used) / 2
    return items.map((x) => {
      const h = Math.max(x.v * scale, 1.5)
      const r = { y, h }
      y += h + gap
      return r
    })
  }

  const ribbon = (x0: number, y0: number, x1: number, y1: number, h: number) => {
    const c = (x0 + x1) / 2
    return `M${x0},${y0} C${c},${y0} ${c},${y1} ${x1},${y1} L${x1},${y1 + h} C${c},${y1 + h} ${c},${y0 + h} ${x0},${y0 + h} Z`
  }

  const L = stack(left)
  const R = stack(right)
  let mIn = midY
  let mOut = midY

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Cash-flow Sankey diagram: inflows on the left, outflows and net on the right">
      {left.map((n, i) => {
        const h = n.v * scale
        const d = ribbon(nodeW, L[i].y, midX, mIn, h)
        mIn += h
        return <path key={`li${i}`} d={d} fill={n.color} opacity={0.18 + 0.1 * ((i + 1) % 2)} />
      })}
      {right.map((n, i) => {
        const h = n.v * scale
        const d = ribbon(midX + nodeW, mOut, W - nodeW, R[i].y, h)
        mOut += h
        return <path key={`ri${i}`} d={d} fill={n.color} opacity={n.color === GAIN ? 0.3 : 0.16 + 0.08 * (i % 2)} />
      })}
      {L.map((r, i) => (
        <rect key={`ln${i}`} x={0} y={r.y} width={nodeW} height={r.h} rx={2} fill={GAIN} />
      ))}
      <rect x={midX} y={midY} width={nodeW} height={midH} rx={2} className="fill-ink" />
      {R.map((r, i) => (
        <rect key={`rn${i}`} x={W - nodeW} y={r.y} width={nodeW} height={r.h} rx={2} fill={right[i].color} />
      ))}
    </svg>
  )
}

function FlowList({ items, kind }: { items: FlowLine[]; kind: 'in' | 'out' }) {
  const color = kind === 'in' ? 'bg-gain' : 'bg-loss'
  const tone = kind === 'in' ? 'text-gain-ink' : 'text-loss-ink'
  return (
    <ul className="space-y-2.5">
      {items.map((l, i) => (
        <li key={l._key ?? i} className="flex items-start gap-2.5">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-sm ${color}`} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-snug text-muted">{l.label}</p>
            <p className={`text-sm font-semibold tabular-nums ${tone}`}>
              {kind === 'out' ? '−' : '+'}
              {l.usd}
              {l.inr && <span className="ml-1.5 font-medium text-subtle">/ {l.inr}</span>}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function CashFlowBreakdown({ value }: { value: CashFlowValue }) {
  const inflows = value.inflows ?? []
  const outflows = value.outflows ?? []
  const net = inflows.reduce((s, l) => s + magnitude(l), 0) - outflows.reduce((s, l) => s + magnitude(l), 0)
  const chartUrl = value.chart?.asset?.url
  const dims = value.chart?.asset?.metadata?.dimensions

  return (
    <figure className="not-prose card my-10 overflow-hidden">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
        <h2 className="font-serif text-lg font-semibold text-ink">{value.title || 'Cash-flow breakdown'}</h2>
        {value.period && <span className="text-xs text-subtle">{value.period}</span>}
      </header>

      <div className="px-3 pt-5 sm:px-6">
        {chartUrl ? (
          <Image
            src={chartUrl}
            alt={value.chart?.alt || value.title || 'Sankey chart'}
            width={dims?.width ?? 1600}
            height={dims?.height ?? 900}
            sizes="(min-width: 768px) 720px, 100vw"
            className="h-auto w-full rounded-lg"
          />
        ) : (
          (inflows.length > 0 || outflows.length > 0) && <Sankey inflows={inflows} outflows={outflows} net={net} />
        )}
      </div>

      <div className="grid gap-6 px-5 py-5 sm:grid-cols-2 sm:px-6">
        <div>
          <p className="eyebrow mb-3 text-gain-ink">Inflows</p>
          <FlowList items={inflows} kind="in" />
        </div>
        <div>
          <p className="eyebrow mb-3 text-loss-ink">Outflows</p>
          <FlowList items={outflows} kind="out" />
        </div>
      </div>

      {(value.netUsd || value.netInr) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-gain/[0.06] px-5 py-3.5 sm:px-6">
          <span className="text-sm font-semibold text-ink">= {value.netLabel || 'Net'}</span>
          <span className="text-base font-semibold tabular-nums text-gain-ink">
            {value.netUsd}
            {value.netInr && <span className="ml-2 font-medium text-subtle">/ {value.netInr}</span>}
          </span>
        </div>
      )}
      {value.source && <figcaption className="border-t border-line px-5 py-2.5 text-[11px] text-subtle sm:px-6">Source: {value.source}</figcaption>}
    </figure>
  )
}
