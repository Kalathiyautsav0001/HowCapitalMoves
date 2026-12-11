/**
 * Finds question-and-answer pairs in an article, so they can be marked up as an FAQ.
 * Works with the two ways writers usually lay them out under a "Frequently Asked Questions" heading:
 *  - a bold question at the start of a paragraph, followed by the answer;
 *  - a subheading that is a question, followed by answer paragraphs.
 */
type Span = { _type?: string; text?: string; marks?: string[] }
type Block = { _type?: string; style?: string; listItem?: string; children?: Span[] }

export type Faq = { question: string; answer: string }

const FAQ_HEADING = /\b(faqs?|frequently asked questions|common questions|questions and answers)\b/i
const text = (b: Block) => (b.children ?? []).map((c) => c.text ?? '').join('').replace(/\s+/g, ' ').trim()

export function faqFromBody(body: unknown[] | undefined): Faq[] {
  const blocks = (body ?? []) as Block[]
  const start = blocks.findIndex((b) => b._type === 'block' && /^h[23]$/.test(b.style ?? '') && FAQ_HEADING.test(text(b)))
  if (start === -1) return []
  const level = blocks[start].style

  const faq: Faq[] = []
  let open: Faq | null = null
  for (const b of blocks.slice(start + 1)) {
    if (b._type !== 'block') continue
    // The FAQ section ends at the next heading of the same or higher level.
    if (b.style === 'h2' || (b.style === level && level === 'h3')) break
    const t = text(b)
    if (!t) continue

    if (b.style === 'h3' && t.endsWith('?')) {
      open = { question: t, answer: '' }
      faq.push(open)
      continue
    }
    const first = b.children?.[0]
    const lead = first?.marks?.includes('strong') ? (first.text ?? '').trim() : ''
    if (lead.endsWith('?') && b.style !== 'h3') {
      open = { question: lead, answer: t.slice(t.indexOf(lead) + lead.length).trim() }
      faq.push(open)
      continue
    }
    if (open) open.answer = `${open.answer} ${t}`.trim()
  }
  return faq.filter((f) => f.question.length > 3 && f.answer.length > 0)
}
