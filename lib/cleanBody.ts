/**
 * Tidies an article body before it is shown. Nothing saved in Sanity is changed.
 *
 * Text copied from chat tools or plain-text editors often arrives with:
 *  - the article title repeated as the first paragraph (the page already shows it as the H1);
 *  - empty paragraphs and leftover source tags such as "SEC+1" or "Microsoft+1";
 *  - lists saved as one short paragraph per line, which leaves big gaps between items;
 *  - small ALL-CAPS labels ("BUSINESS MODEL: HARDWARE SALES") and bold lead-in lines ("Step 1: …").
 */
type Span = { _type?: string; text?: string; marks?: string[] }
type Block = { _type?: string; _key?: string; style?: string; listItem?: string; level?: number; children?: Span[] }

const text = (b: Block) => (b.children ?? []).map((c) => c.text ?? '').join('')
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const isBlock = (b: Block) => b._type === 'block'
const isPara = (b: Block | undefined): b is Block => !!b && isBlock(b) && (b.style ?? 'normal') === 'normal' && !b.listItem
const isPlain = (b: Block) => (b.children ?? []).every((c) => !c.marks?.length)
const isAllBold = (b: Block) => (b.children ?? []).filter((c) => (c.text ?? '').trim()).every((c) => c.marks?.includes('strong'))

/** Source tags copied from chat answers, e.g. "SEC+1", "Annual Report 2025+1". */
const SOURCE_TAG = /\+\d{1,2}$/
/** Sentences that comment on a list rather than belong to it. */
const NOT_A_ITEM = /^(these|this|that|those|it|they|such|however|but|so|therefore|thus|meanwhile|for example|as a result|in short)\b/i

function isListLine(b: Block | undefined): b is Block {
  if (!isPara(b) || !isPlain(b)) return false
  const t = text(b).trim()
  return (
    t.length > 0 &&
    t.length <= 80 &&
    !t.endsWith(':') &&
    !/[.!?]\s+\S/.test(t) && // one sentence or phrase only
    !NOT_A_ITEM.test(t)
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function cleanBody<T extends Record<string, any>>(body: T[] | undefined, title?: string): T[] {
  const blocks = (body ?? []) as unknown as Block[]

  // 1. The title repeated as the first paragraph.
  let start = 0
  if (title && blocks[0] && isBlock(blocks[0]) && words(text(blocks[0])) === words(title)) start = 1

  // 2. Empty paragraphs and copied source tags.
  const kept = blocks.slice(start).filter((b, i, all) => {
    if (!isBlock(b)) return true
    const t = text(b).trim()
    if (!t) return false
    if (isPara(b) && isPlain(b) && t.length <= 45) {
      if (SOURCE_TAG.test(t)) return false
      // A short tag sitting between a paragraph and an empty line, e.g. "Equinix, Inc." or "SEC".
      const next = all[i + 1]
      if (next && isBlock(next) && !text(next).trim() && !/[:?!]$/.test(t)) return false
    }
    return true
  })

  // 3. Lists saved as separate paragraphs, after a line that ends with a colon.
  const out: Block[] = []
  for (let i = 0; i < kept.length; i++) {
    const b = kept[i]
    out.push(b)
    if (!isPara(b) || !text(b).trim().endsWith(':')) continue
    let j = i + 1
    while (isListLine(kept[j])) j++
    if (j - (i + 1) >= 2) {
      for (let k = i + 1; k < j; k++) out.push({ ...kept[k], listItem: 'bullet', level: 1 })
      i = j - 1
    }
  }

  // 4. Small labels and bold lead-in lines get their own styles.
  return out.map((b, i) => {
    if (!isPara(b)) return b
    const t = text(b).trim()
    if (isPlain(b) && t.length <= 70 && /\p{Lu}/u.test(t) && t === t.toUpperCase() && /\s/.test(t)) return { ...b, style: 'kicker' }
    if (t.length <= 80 && isAllBold(b) && isPara(out[i + 1])) return { ...b, style: 'leadIn' }
    return b
  }) as unknown as T[]
}
