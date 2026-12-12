'use client'

import Link from 'next/link'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { ALL, PILLAR_DESCRIPTIONS, type PillarFilter } from '@/lib/pillars'
import { formatDate } from '@/lib/format'
import { site } from '@/lib/site'
import { searchPosts } from '@/lib/search'
import type { PostSummary } from '@/lib/types'
import { ArticleCard } from './ArticleCard'
import { SectionFilterBar } from './SectionFilterBar'
import { SectionHero } from './SectionHero'

export function Masthead({ pillar, count, updated, tagline }: { pillar: PillarFilter; count: number; updated?: string; tagline: string }) {
  const isAll = pillar === ALL
  return (
    <section aria-labelledby="page-title" className="mb-10 grid gap-5 border-b border-line pb-8 sm:mb-12 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
      <div>
        <p className="eyebrow flex items-center gap-2 text-gain-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-gain" aria-hidden />
          {isAll ? `${site.name} · The cash-flow desk` : 'Section'}
        </p>
        <h1 id="page-title" className="mt-3 font-serif text-[34px] font-semibold leading-[1.08] tracking-tight text-ink sm:text-[46px]">
          {isAll ? (
            <>
              <span className="sr-only">{site.name}: </span>
              {site.headline}
            </>
          ) : (
            pillar
          )}
        </h1>
      </div>
      <div className="lg:pb-1.5">
        <p className="text-[15px] leading-relaxed text-muted sm:text-base">
          {isAll ? tagline : PILLAR_DESCRIPTIONS[pillar]}
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
          <span className="tabular-nums">
            {count} {count === 1 ? 'breakdown' : 'breakdowns'}
          </span>
          {updated && (
            <>
              <span className="h-3 w-px bg-line" aria-hidden />
              <span>Last updated {formatDate(updated)}</span>
            </>
          )}
          <span className="h-3 w-px bg-line" aria-hidden />
          <span>Every figure in $ and ₹</span>
        </p>
      </div>
    </section>
  )
}

export function HomeFeed({ posts, lead, secondary, tagline, pillar = ALL }: { posts: PostSummary[]; lead?: PostSummary; secondary: PostSummary[]; tagline: string; pillar?: PillarFilter }) {
  const [q, setQ] = useState('')
  const query = useDeferredValue(q).trim()

  const filtered = useMemo(() => {
    const byPillar = pillar === ALL ? posts : posts.filter((p) => p.pillar === pillar)
    return searchPosts(byPillar, query)
  }, [posts, pillar, query])

  // Clear the text filter when switching sections.
  useEffect(() => setQ(''), [pillar])

  const isAll = pillar === ALL
  const showLead = isAll && !query && lead
  const sectionPosts = isAll ? posts : posts.filter((p) => p.pillar === pillar)
  // In a section, the newest story gets a wide feature card above the grid (kept while filtering if it is the top match).
  const feature = !isAll && filtered[0] === sectionPosts[0] ? filtered[0] : undefined
  const gridPosts = feature ? filtered.slice(1) : filtered

  return (
    <>
      {isAll ? (
        <Masthead pillar={pillar} count={posts.length} updated={posts[0]?.publishedAt} tagline={tagline} />
      ) : (
        <SectionHero pillar={pillar} count={sectionPosts.length} lastPublished={sectionPosts[0]?.publishedAt} />
      )}

      {showLead && (
        <section aria-label="Lead stories" className="grid gap-6 lg:grid-cols-[1.65fr_1fr] lg:gap-8">
          <ArticleCard post={lead} variant="lead" />
          <div className="card flex flex-col p-5 sm:p-6">
            <h2 className="eyebrow mb-4 border-b border-line pb-3 font-sans text-subtle">Latest</h2>
            <div className="flex flex-1 flex-col">
              {secondary.length ? (
                secondary.map((p) => <ArticleCard key={p.slug} post={p} variant="compact" />)
              ) : (
                <p className="text-sm text-subtle">More breakdowns coming soon.</p>
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-label={isAll ? 'All breakdowns' : `${pillar} breakdowns`} className={showLead ? 'mt-14 sm:mt-16' : ''}>
        {isAll ? (
          <div className="mb-6 flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink sm:text-[28px]">All cash-flow breakdowns</h2>
              <p className="mt-1 text-sm text-subtle" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'breakdown' : 'breakdowns'}
                {query && <> matching “{query}”</>}
              </p>
            </div>
            <label className="relative block w-full sm:w-72">
              <span className="sr-only">Filter breakdowns</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter by company or metric"
                className="h-10 w-full rounded-full border border-line bg-card pl-9 pr-4 text-sm text-ink placeholder:text-subtle focus:border-gain focus:outline-none"
              />
            </label>
          </div>
        ) : (
          sectionPosts.length > 0 && (
            <SectionFilterBar section={pillar} value={q} onChange={setQ} query={query} shown={filtered.length} total={sectionPosts.length} />
          )
        )}

        {feature && <ArticleCard post={feature} variant="wide" />}

        {gridPosts.length > 0 && (
          <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 ${feature ? 'mt-6' : ''}`}>
            {gridPosts.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="card px-6 py-16 text-center">
            <p className="font-serif text-xl font-semibold text-ink">{query ? 'No matches.' : 'No breakdowns in this section yet.'}</p>
            <p className="mt-2 text-sm text-subtle">{query ? `Nothing here matches “${query}”. Try a company name or a metric.` : 'New analysis is published here regularly.'}</p>
            {query && (
              <button
                type="button"
                onClick={() => setQ('')}
                className="mt-5 inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-ink transition-colors hover:border-gain"
              >
                Clear filter
              </button>
            )}
          </div>
        )}

        {!isAll && !query && sectionPosts.length > 0 && sectionPosts.length < 3 && (
          <p className="mt-8 text-sm text-subtle">
            More {pillar} breakdowns are on the way. Meanwhile, browse{' '}
            <Link href="/" scroll={false} className="text-ink underline decoration-line underline-offset-4 hover:decoration-gain">all breakdowns</Link>.
          </p>
        )}
      </section>
    </>
  )
}
