import type { PostSummary } from './types'

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')

/** Tiny, dependency-free ranked search. Every query term must match somewhere. */
export function searchPosts<T extends PostSummary>(posts: T[], query: string): T[] {
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return posts
  const scored: Array<{ p: T; s: number }> = []
  for (const p of posts) {
    const title = norm(p.title)
    const hay = norm(`${p.excerpt} ${p.pillar} ${p.keyMetricBadge ?? ''} ${p.tags?.join(' ') ?? ''}`)
    let s = 0
    let ok = true
    for (const t of terms) {
      if (title.includes(t)) s += title.split(/\W+/).some((w) => w.startsWith(t)) ? 5 : 3
      else if (hay.includes(t)) s += 1
      else {
        ok = false
        break
      }
    }
    if (ok) scored.push({ p, s })
  }
  return scored.sort((a, b) => b.s - a.s || b.p.publishedAt.localeCompare(a.p.publishedAt)).map((x) => x.p)
}
