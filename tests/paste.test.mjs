/** Pastes real-world HTML through the Studio's converter, then checks tables, images and links. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compileSchema, defineSchema } from '@portabletext/schema'
import { JSDOM } from 'jsdom'
import { linkify } from '../lib/linkify.ts'
import { htmlToBody } from '../sanity/paste/htmlToBody.ts'
import { repairBody } from '../scripts/spacex-post.mjs'

const { window } = new JSDOM('')
Object.assign(globalThis, { DOMParser: window.DOMParser, document: window.document })

const schema = compileSchema(
  defineSchema({
    styles: [{ name: 'normal' }, { name: 'h2' }, { name: 'h3' }, { name: 'blockquote' }],
    lists: [{ name: 'bullet' }, { name: 'number' }],
    decorators: [{ name: 'strong' }, { name: 'em' }, { name: 'code' }],
    annotations: [{ name: 'link', fields: [{ name: 'href', type: 'string' }] }],
    blockObjects: [{ name: 'image' }, { name: 'table' }],
  }),
)
let n = 0
const paste = (html) => htmlToBody(html, schema, () => `k${n++}`)
const text = (b) => b.children?.map((c) => c.text).join('')
const outline = (r) => r.blocks.map((b) => (b._type === 'block' ? `${b.listItem ?? b.style}:${text(b)}` : b._type))
const cells = (b) => b.rows.map((r) => r.cells)

const TABLE = `<table><thead><tr><th>Segment</th><th>Revenue</th></tr></thead><tbody>
  <tr><td>Starlink</td><td>$11.4B</td></tr><tr><td><strong>Total</strong></td><td><strong>$18.7B</strong></td></tr></tbody></table>`

test('a Claude article keeps its table, and chart links become image slots with alt text', () => {
  const r = paste(`<meta charset="utf-8"><h2>Three businesses</h2><p>Some <strong>bold</strong> text and <a href="https://sec.gov/x">a link</a>.</p>
    <div class="overflow-x-auto">${TABLE}</div>
    <p><a href="https://claude.ai/chat/flow.png">Flow chart of revenue</a></p>
    <ul><li>One</li><li><strong>Two</strong> more</li></ul>`)
  assert.deepEqual(outline(r), ['h2:Three businesses', 'normal:Some bold text and a link.', 'table', 'image', 'bullet:One', 'bullet:Two more'])
  assert.deepEqual(cells(r.blocks[2]), [['Segment', 'Revenue'], ['Starlink', '$11.4B'], ['Total', '$18.7B']])
  assert.equal(r.blocks[2].totalRow, true)
  assert.equal(r.blocks[3].alt, 'Flow chart of revenue')
  assert.deepEqual(r.images, [{ key: r.blocks[3]._key, src: 'https://claude.ai/chat/flow.png', alt: 'Flow chart of revenue' }])
  assert.equal(r.blocks[1].markDefs[0].href, 'https://sec.gov/x')
  assert.ok(r.blocks[1].children.some((c) => c.text === 'bold' && c.marks.includes('strong')))
})

test('Google Docs tables and images', () => {
  const r = paste(`<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1a2b"><p dir="ltr"><span style="font-weight:700">Intro</span></p>
    <div dir="ltr"><table><colgroup><col/><col/></colgroup><tbody><tr><td><p dir="ltr"><span>Year</span></p></td><td><p dir="ltr"><span>Sales</span></p></td></tr>
    <tr><td><p dir="ltr"><span>2025</span></p></td><td><p dir="ltr"><span>$8B</span></p></td></tr></tbody></table></div>
    <p dir="ltr"><span><span><img src="https://lh7.googleusercontent.com/abc" alt="Sales chart" width="600"/></span></span></p><p dir="ltr"><span>Outro</span></p></b>`)
  assert.deepEqual(outline(r).filter((l) => l !== 'normal:'), ['normal:Intro', 'table', 'image', 'normal:Outro'])
  assert.deepEqual(cells(r.blocks.find((b) => b._type === 'table')), [['Year', 'Sales'], ['2025', '$8B']])
  assert.equal(r.images[0].alt, 'Sales chart')
})

test('Word tables', () => {
  const r = paste(`<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><p class=MsoNormal>Intro<o:p></o:p></p><table class=MsoTableGrid><tr>
    <td><p class=MsoNormal>A<o:p></o:p></p></td><td><p class=MsoNormal>B<o:p></o:p></p></td></tr><tr><td><p class=MsoNormal>1</p></td><td><p class=MsoNormal>2</p></td></tr></table></body></html>`)
  assert.deepEqual(cells(r.blocks.find((b) => b._type === 'table')), [['A', 'B'], ['1', '2']])
})

test('images inside text stay in order and the text survives', () => {
  const r = paste('<p>Before <img src="https://x.com/1.png" alt="one"><img src="https://x.com/2.png" alt="two"> after</p><p>Next</p>')
  assert.deepEqual(outline(r).map((l) => l.replace(/\s+/g, ' ')), ['normal:Before after', 'image', 'image', 'normal:Next'])
  assert.deepEqual(r.images.map((i) => i.alt), ['one', 'two'])
})

test('uneven rows are filled, and footers go last', () => {
  const r = paste('<table><tfoot><tr><td>All</td><td>3</td></tr></tfoot><tr><th colspan="2">Head</th></tr><tr><td>a</td><td>1</td></tr><tr><td>b</td></tr></table>')
  assert.deepEqual(cells(r.blocks[0]), [['Head', ''], ['a', '1'], ['b', ''], ['All', '3']])
  assert.equal(r.blocks[0].totalRow, true)
})

test('ordinary text, normal links and layout tables use the standard paste', () => {
  assert.equal(paste('<h2>Hi</h2><p>Text <a href="https://x.com/report.png">see chart</a> here</p>'), null)
  assert.equal(paste('<table><tr><td><p>Newsletter</p></td></tr></table>'), null)
})

const block = (t, marks = [], markDefs = []) => ({ _type: 'block', _key: 'b', markDefs, children: [{ _type: 'span', _key: 's', text: t, marks }] })
const hrefs = (b) => linkify([b])[0].markDefs.map((d) => d.href)

test('plain addresses become links without changing the text', () => {
  const b = block('SEC: https://www.sec.gov/edgar/search/ and (https://en.wikipedia.org/wiki/Visa_(company)), https://x.com/a.', ['strong'])
  const [out] = linkify([b])
  assert.deepEqual(hrefs(b), ['https://www.sec.gov/edgar/search/', 'https://en.wikipedia.org/wiki/Visa_(company)', 'https://x.com/a'])
  assert.equal(text(out), text(b))
  assert.ok(out.children.every((c) => c.marks.includes('strong')))
  assert.equal(new Set(out.children.map((c) => c._key)).size, out.children.length)
})

test('existing links, code and other blocks are left alone', () => {
  const link = block('https://a.com', ['l'], [{ _key: 'l', _type: 'link', href: 'https://b.com' }])
  const code = block('https://a.com', ['code'])
  const image = { _type: 'image', _key: 'i' }
  const out = linkify([link, code, image])
  assert.deepEqual(out, [link, code, image])
})

test('the SpaceX repair touches only the table and the broken images, and can run twice', () => {
  const flat = ['Segment (2025)', 'Revenue', 'Operating result', 'Starlink (Connectivity)', '$11.4B', '+$4.4B profit', 'Space (launch)', '$4.1B', '−$657M loss',
    'AI (xAI and X)', 'about $3.2B', '−$6.4B loss', 'Total', '$18.7B', '−$2.6B loss'].map((t, i) => ({ ...block(t), _key: `c${i}` }))
  const img = (file) => ({ ...block(`Alt ${file}`, ['l'], [{ _key: 'l', _type: 'link', href: `https://claude.ai/chat/${file}.png` }]), _key: file })
  const intro = block('Intro')
  const fixed = repairBody([intro, img('spacex-featured-1200x630'), ...flat, img('spacex-revenue-flow')])
  assert.deepEqual(fixed.map((b) => b._type), ['block', 'table', 'image'])
  assert.equal(fixed[0], intro)
  assert.equal(fixed[1].rows.length, 5)
  assert.equal(fixed[2].alt, 'Alt spacex-revenue-flow')
  assert.deepEqual(repairBody(fixed), fixed)
})
