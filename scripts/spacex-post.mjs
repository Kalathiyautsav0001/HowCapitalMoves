/** The repair for the post "how-spacex-makes-money". Run it with scripts/fix-spacex-post.mjs. */
const TABLE = [
  ['Segment (2025)', 'Revenue', 'Operating result'],
  ['Starlink (Connectivity)', '$11.4B', '+$4.4B profit'],
  ['Space (launch)', '$4.1B', '−$657M loss'],
  ['AI (xAI and X)', 'about $3.2B', '−$6.4B loss'],
  ['Total', '$18.7B', '−$2.6B loss'],
]
const CELLS = TABLE.flat()
const text = (b) => (b?._type === 'block' ? (b.children ?? []).map((c) => c.text ?? '').join('').trim() : null)

/** Changes only the flattened table and the broken claude.ai image links. Safe to run twice. */
export function repairBody(body) {
  const out = []
  for (let i = 0; i < body.length; i++) {
    const block = body[i]
    if (CELLS.every((cell, n) => text(body[i + n]) === cell)) {
      const rows = TABLE.map((cells, r) => ({ _type: 'tableRow', _key: `${block._key}r${r}`, cells }))
      out.push({ _type: 'table', _key: `${block._key}t`, rows, totalRow: true })
      i += CELLS.length - 1
      continue
    }
    const broken = block.markDefs?.find((d) => /^https:\/\/claude\.ai\/chat\/[^/]+\.png$/.test(d.href ?? ''))
    if (broken) {
      // This one is already the post's featured image, shown at the top of the page.
      if (broken.href.endsWith('/spacex-featured-1200x630.png')) continue
      // Leave an empty image in the right place, ready for the upload. Readers do not see it.
      out.push({ _type: 'image', _key: `${block._key}i`, alt: text(block) })
      continue
    }
    out.push(block)
  }
  return out
}
