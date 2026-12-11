import type { Heading } from '@/lib/headings'

/** "In this article": numbered links that jump to each section. Plain links, so it works without JavaScript. */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  return (
    <nav aria-labelledby="toc-title" className="not-prose mb-10 rounded-2xl border border-line bg-card p-5 sm:p-6">
      <p id="toc-title" className="eyebrow text-subtle">
        In this article
      </p>
      <ol className="mt-4 grid gap-2.5">
        {headings.map((h, i) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className="group flex items-start gap-3 text-[15px] font-medium leading-snug text-ink">
              <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gain/15 text-[11px] font-semibold tabular-nums text-gain-ink transition-colors group-hover:bg-gain group-hover:text-white">
                {i + 1}
              </span>
              <span className="underline decoration-gain/35 decoration-2 underline-offset-[5px] transition-colors group-hover:decoration-gain">
                {h.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
