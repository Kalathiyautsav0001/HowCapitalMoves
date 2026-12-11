/** Section links for the "In this article" box: one per H2, with a stable id for the #anchor. */
type Block = { _type?: string; _key?: string; style?: string; children?: { text?: string }[] }

const text = (b: Block) => (b.children ?? []).map((c) => c.text ?? '').join('').trim()

/** "1. The AI data centre business" → "The AI data centre business" (the box numbers items itself). */
export const withoutNumber = (s: string) => s.replace(/^\s*(\d+|[ivx]+)[.):]\s+/i, '').trim()

export function slugify(s: string): string {
  const slug = s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= 64) return slug || 'section'
  // Cut long headings at a whole word, never mid-word.
  const cut = slug.slice(0, 65)
  return cut.slice(0, cut.lastIndexOf('-')) || slug.slice(0, 64)
}

export type Heading = { key: string; id: string; label: string }

export function sectionHeadings(blocks: unknown[]): Heading[] {
  const used = new Map<string, number>()
  const out: Heading[] = []
  for (const b of blocks as Block[]) {
    if (b._type !== 'block' || b.style !== 'h2' || !b._key) continue
    const label = withoutNumber(text(b))
    if (!label) continue
    const base = slugify(label)
    const n = used.get(base) ?? 0
    used.set(base, n + 1)
    out.push({ key: b._key, id: n ? `${base}-${n + 1}` : base, label })
  }
  return out
}
