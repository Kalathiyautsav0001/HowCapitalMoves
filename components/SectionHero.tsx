import Link from 'next/link'
import { PILLARS, PILLAR_DESCRIPTIONS, pillarToParam, type Pillar } from '@/lib/pillars'
import { formatDate } from '@/lib/format'

/** Header block for a single pillar ("section") view of the homepage. */
export function SectionHero({ pillar, count, lastPublished }: { pillar: Pillar; count: number; lastPublished?: string }) {
  const index = PILLARS.indexOf(pillar) + 1
  const others = PILLARS.filter((p) => p !== pillar)

  return (
    <section aria-labelledby="page-title" className="card relative mb-10 overflow-hidden sm:mb-12">
      <span className="absolute inset-x-0 top-0 h-[3px] bg-gain" aria-hidden />

      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-14">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs text-subtle">
              <li>
                <Link href="/" scroll={false} className="hover:text-ink">Home</Link>
              </li>
              <li aria-hidden>/</li>
              <li>Sections</li>
              <li aria-hidden>/</li>
              <li className="text-ink" aria-current="page">{pillar}</li>
            </ol>
          </nav>

          <p className="eyebrow mt-6 flex items-center gap-2 text-gain-ink">
            <span className="tabular-nums">Section {String(index).padStart(2, '0')}</span>
            <span className="h-px w-6 bg-gain/60" aria-hidden />
            <span className="text-subtle">of {String(PILLARS.length).padStart(2, '0')}</span>
          </p>
          <h1 id="page-title" className="mt-3 font-serif text-[36px] font-semibold leading-[1.05] tracking-tight text-ink sm:text-[52px]">
            {pillar}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">{PILLAR_DESCRIPTIONS[pillar]}</p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-paper/60 dark:bg-[#0B132B]/60">
          <div className="min-w-0 px-3 py-4 sm:px-4">
            <dt className="text-[10px] font-medium uppercase tracking-wider text-subtle sm:text-[11px]">Breakdowns</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">{count}</dd>
          </div>
          <div className="min-w-0 px-3 py-4 sm:px-4">
            <dt className="text-[10px] font-medium uppercase tracking-wider text-subtle sm:text-[11px]">Latest</dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink">{lastPublished ? formatDate(lastPublished) : '—'}</dd>
          </div>
          <div className="min-w-0 px-3 py-4 sm:px-4">
            <dt className="text-[10px] font-medium uppercase tracking-wider text-subtle sm:text-[11px]">Figures</dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink">
              <span className="sm:hidden">$ · ₹</span>
              <span className="hidden sm:inline">$ USD · ₹ INR</span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:px-10">
        <span className="eyebrow shrink-0 text-subtle">Other sections</span>
        <ul className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {others.map((p) => (
            <li key={p}>
              <Link
                href={`/?pillar=${pillarToParam(p)}`}
                scroll={false}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-3.5 text-[13px] font-medium text-muted transition-colors hover:border-gain hover:text-ink"
              >
                {p}
                <span aria-hidden className="text-subtle">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
