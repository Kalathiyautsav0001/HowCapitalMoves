/** Makes plain web addresses in article text clickable. Runs when a page is shown; saved content is untouched. */
type Span = { _type: string; _key?: string; text?: string; marks?: string[] }
type Block = { _type: string; children?: Span[]; markDefs?: Array<{ _key: string; _type: string; href?: string }> }

const URL_PATTERN = /https?:\/\/[^\s<>"“”]+/g

/** Drops punctuation that belongs to the sentence, but keeps a closing bracket that is part of the address. */
function trimUrl(url: string): string {
  for (;;) {
    const last = url.at(-1) ?? ''
    const unbalanced = last === ')' && url.split(')').length > url.split('(').length
    if (!/[.,;:!?'’\]}*]/.test(last) && !unbalanced) return url
    url = url.slice(0, -1)
  }
}

export function linkify<T>(body: T[]): T[] {
  return body.map((item) => {
    const block = item as unknown as Block
    if (block._type !== 'block' || !block.children?.some((c) => c.text?.includes('://'))) return item

    const markDefs = [...(block.markDefs ?? [])]
    const linked = new Set(markDefs.filter((d) => d._type === 'link').map((d) => d._key))
    const children = block.children.flatMap((span, s) => {
      const { text, marks = [] } = span
      if (span._type !== 'span' || !text || marks.some((m) => m === 'code' || linked.has(m))) return [span]

      const parts: Span[] = []
      const add = (value: string, extra: string[] = []) => {
        if (value) parts.push({ ...span, _key: `${span._key ?? s}-${parts.length}`, text: value, marks: [...marks, ...extra] })
      }
      let end = 0
      for (const match of text.matchAll(URL_PATTERN)) {
        const href = trimUrl(match[0])
        if (!URL.canParse(href)) continue
        const key = `auto-${s}-${match.index}`
        markDefs.push({ _key: key, _type: 'link', href })
        add(text.slice(end, match.index))
        add(href, [key])
        end = match.index + href.length
      }
      if (!end) return [span]
      add(text.slice(end))
      return parts
    })
    return { ...item, children, markDefs }
  })
}
