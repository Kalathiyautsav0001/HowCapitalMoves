/**
 * Turns pasted HTML into blog blocks, keeping the two things the editor drops by default: tables and images.
 * Tables and images are swapped for marker paragraphs, the editor's own converter handles everything else
 * exactly as before, then the markers are swapped for real blocks.
 */
import { htmlToPortableText } from '@portabletext/html'

type Schema = NonNullable<NonNullable<Parameters<typeof htmlToPortableText>[1]>['schema']>
type Block = ReturnType<typeof htmlToPortableText>[number]
type TableRow = { _type: 'tableRow'; _key: string; cells: string[] }

/** An image that was pasted as an address. Its block is empty until the file has been uploaded. */
export type PastedImage = { key: string; src: string; alt: string }

const IMAGE_FILE = /\.(png|jpe?g|webp|avif|gif|svg)$/i
const TOTAL = /^(grand |sub-?)?total\b/i
const BLOCK_TAGS = 'p, h1, h2, h3, h4, h5, h6, figure, blockquote, pre'
const marker = (i: number) => `[[hcm-paste-${i}]]`
const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

/** Claude and some other chats paste a chart as a link to the image file, alone on its line. */
function isImageLink(a: Element): boolean {
  const path = (a.getAttribute('href') ?? '').split(/[?#]/)[0]
  if (!IMAGE_FILE.test(path) || a.querySelector('img')) return false
  const line = a.closest(`${BLOCK_TAGS}, li, td, th, div, body`)
  return !!line && !line.matches('li, td, th') && clean(line.textContent) === clean(a.textContent)
}

function readTable(table: Element, key: () => string) {
  const trs = [...table.querySelectorAll('tr')].filter((tr) => tr.closest('table') === table)
  const rows = trs
    .map((tr) => ({
      tr,
      cells: [...tr.children]
        .filter((c) => c.matches('td, th'))
        .flatMap((c) => {
          c.querySelectorAll('br').forEach((br) => br.replaceWith(' '))
          const span = Math.min(Number(c.getAttribute('colspan')) || 1, 20)
          return [clean(c.textContent), ...Array<string>(span - 1).fill('')]
        }),
    }))
    .filter((r) => r.cells.some(Boolean))
  // Browsers put <tfoot> last on screen wherever it is in the HTML.
  rows.sort((a, b) => Number(!!a.tr.closest('tfoot')) - Number(!!b.tr.closest('tfoot')))
  const width = Math.max(0, ...rows.map((r) => r.cells.length))
  // One row or one column is page layout, not data.
  if (rows.length < 2 || width < 2) return null

  const last = rows[rows.length - 1]
  return {
    _type: 'table',
    _key: key(),
    rows: rows.map(({ cells }): TableRow => ({ _type: 'tableRow', _key: key(), cells: [...cells, ...Array<string>(width - cells.length).fill('')] })),
    totalRow: rows.length > 2 && (!!last.tr.closest('tfoot') || TOTAL.test(last.cells[0])),
  }
}

/** Returns null when the HTML has no table or image, so the editor's normal paste runs untouched. */
export function htmlToBody(html: string, schema: Schema, key: () => string): { blocks: Block[]; images: PastedImage[] } | null {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const objects: Block[] = []
  const images: PastedImage[] = []

  const placeholder = (object: Block) => {
    const p = doc.createElement('p')
    p.textContent = marker(objects.length)
    objects.push(object)
    return p
  }

  for (const table of doc.querySelectorAll('table')) {
    if (table.parentElement?.closest('table')) continue
    const value = readTable(table, key)
    if (value) table.replaceWith(placeholder(value))
  }

  const insertedAfter = new Map<Element, Element>()
  for (const el of doc.querySelectorAll('img, a[href]')) {
    const isImg = el.matches('img')
    if (!isImg && !isImageLink(el)) continue
    const src = el.getAttribute(isImg ? 'src' : 'href') ?? ''
    // Tracking pixels and spacers are not content.
    if (!src || (isImg && Number(el.getAttribute('width') || 99) <= 2)) continue

    const image = { key: key(), src, alt: clean(isImg ? el.getAttribute('alt') : el.textContent) }
    images.push(image)
    const p = placeholder({ _type: 'image', _key: image.key, ...(image.alt ? { alt: image.alt } : {}) })

    // An image block cannot sit inside a paragraph or list, so it goes right after it.
    let host: Element | null = null
    for (let n: Element | null = el; n && n !== doc.body; n = n.parentElement) if (n.matches(`${BLOCK_TAGS}, ul, ol, table`)) host = n
    const link = el.closest('a')
    if (host) {
      ;(insertedAfter.get(host) ?? host).after(p)
      insertedAfter.set(host, p)
      ;(link && !clean(link.textContent) ? link : el).remove()
      if (!clean(host.textContent) && !host.querySelector('img, a[href]')) host.remove()
    } else {
      ;(link ?? el).replaceWith(p)
    }
  }
  if (!objects.length) return null

  const blocks = htmlToPortableText(html, { schema, keyGenerator: key, parseHtml: () => doc }).map((block) => {
    const children = 'children' in block && Array.isArray(block.children) ? (block.children as Array<{ text?: string }>) : []
    const match = /^\[\[hcm-paste-(\d+)\]\]$/.exec(children.map((c) => c.text ?? '').join('').trim())
    return match ? objects[Number(match[1])] : block
  })
  return { blocks, images }
}
