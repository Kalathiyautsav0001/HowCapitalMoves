export interface TableValue {
  rows?: Array<{ _key?: string; cells?: string[] }>
  totalRow?: boolean
}

/** "$11.4B", "−$657M loss", "about $3.2B", "39%", "₹3,01,560 Cr" */
const FIGURE = /^(about |approx\.? |around |over |under |~|≈|<|>)?[(+\-−–]?\s?([$₹€£]|US\$|Rs\.?\s?)?\s?[+\-−–]?\d/i
const EMPTY = /^(|[-–—]|n\/?a)$/i

/** A column is right-aligned when every filled cell under its header is a short figure. The first column holds names. */
function isFigureColumn(rows: string[][], column: number): boolean {
  const cells = rows.map((r) => (r[column] ?? '').trim()).filter((c) => !EMPTY.test(c))
  return column > 0 && cells.length > 0 && cells.every((c) => c.length <= 24 && FIGURE.test(c))
}

export function DataTable({ value }: { value: TableValue }) {
  const [head, ...rest] = (value?.rows ?? []).map((r) => r.cells ?? [])
  if (!head) return null
  const total = value.totalRow && rest.length > 1 ? rest[rest.length - 1] : null
  const body = total ? rest.slice(0, -1) : rest
  const align = head.map((_, i) => (isFigureColumn(rest, i) ? 'whitespace-nowrap text-right' : 'min-w-[7.5rem] text-left'))

  return (
    <div tabIndex={0} role="region" aria-label="Table" className="card not-prose my-8 overflow-x-auto">
      <table className="w-full border-collapse text-[14px] leading-snug tabular-nums sm:text-[15px]">
        <thead>
          <tr className="border-b border-line bg-ink/5">
            {head.map((c, i) => (
              <th key={i} scope="col" className={`px-3 py-3 align-bottom text-[13px] font-semibold text-ink sm:px-4 ${align[i]}`}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((cells, r) => (
            <tr key={r} className="border-b border-line last:border-b-0">
              {cells.map((c, i) => (
                <td key={i} className={`px-3 py-3 align-top sm:px-4 ${i === 0 ? 'font-medium text-ink' : 'text-muted'} ${align[i] ?? ''}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {total && (
          <tfoot>
            <tr className="border-t-2 border-line bg-ink/5">
              {total.map((c, i) => (
                <td key={i} className={`px-3 py-3 align-top font-bold text-ink sm:px-4 ${align[i] ?? ''}`}>{c}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
