'use client'

import { useRef } from 'react'

type Props = {
  section: string
  value: string
  onChange: (value: string) => void
  /** Query the visible results belong to (may lag `value` slightly while typing). */
  query: string
  shown: number
  total: number
}

/** Single filter bar above a section's articles: search field on the left, result count on the right. */
export function SectionFilterBar({ section, value, onChange, query, shown, total }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const noun = total === 1 ? 'breakdown' : 'breakdowns'

  const clear = () => {
    onChange('')
    input.current?.focus()
  }

  return (
    <div
      role="search"
      className="card mb-6 flex flex-col transition-colors focus-within:border-gain sm:h-14 sm:flex-row sm:items-center"
    >
      <div className="flex h-12 min-w-0 items-center gap-3 pl-4 pr-2 sm:h-full sm:flex-1 sm:pl-5">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className="shrink-0 text-subtle" aria-hidden>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          ref={input}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onChange('')}
          aria-label={`Filter ${section} by company or metric`}
          placeholder="Filter by company or metric"
          className="h-full min-w-0 flex-1 appearance-none bg-transparent text-base text-ink placeholder:text-subtle focus:outline-none focus-visible:outline-none sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear filter"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-subtle transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>

      <p
        aria-live="polite"
        className="flex shrink-0 items-center gap-2 border-t border-line px-4 py-2.5 text-[13px] text-muted sm:border-l sm:border-t-0 sm:px-5 sm:py-1.5"
      >
        {query ? (
          <span>
            <span className="font-semibold tabular-nums text-ink">{shown}</span> of {total} {noun}
          </span>
        ) : (
          <>
            <span>
              <span className="font-semibold tabular-nums text-ink">{total}</span> {noun}
            </span>
            {total > 1 && <span className="text-subtle">· Newest first</span>}
          </>
        )}
      </p>
    </div>
  )
}
