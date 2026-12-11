/**
 * Turns the Markdown files in /drafts into Sanity DRAFTS (never published).
 * You review each one in Studio, add an image, and press Publish yourself.
 *
 *   Check only (no Sanity needed):  node scripts/import-drafts.mjs --check
 *   Create the drafts:              npm run import:drafts:key   (with SANITY_API_WRITE_TOKEN in .env.local)
 *                              or   npm run import:drafts       (after `sanity login`)
 *
 * A file is skipped when a blog with the same slug already exists, so running it twice is safe.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import path from 'node:path'

const DIR = path.resolve('drafts')
const SECTIONS = ['Financial Statements', 'Payment Mechanics', 'Corporate Strategy', 'B2B Empires']
const key = () => randomUUID().replace(/-/g, '').slice(0, 12)

/** **bold** and [text](url) inside a line → Portable Text spans and link marks. */
function inline(text) {
  const children = []
  const markDefs = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let last = 0
  let m
  const push = (t, marks = []) => t && children.push({ _type: 'span', _key: key(), text: t, marks })
  while ((m = re.exec(text))) {
    push(text.slice(last, m.index))
    if (m[1]) push(m[1], ['strong'])
    else {
      const k = key()
      markDefs.push({ _type: 'link', _key: k, href: m[3] })
      push(m[2], [k])
    }
    last = re.lastIndex
  }
  push(text.slice(last))
  return { children: children.length ? children : [{ _type: 'span', _key: key(), text: '', marks: [] }], markDefs }
}

const block = (style, text, extra = {}) => ({ _type: 'block', _key: key(), style, ...inline(text), ...extra })
const cellsOf = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

export function markdownToBody(md) {
  const lines = md.split(/\r?\n/)
  const body = []
  let para = []
  const flush = () => {
    if (para.length) body.push(block('normal', para.join(' ')))
    para = []
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim()) { flush(); continue }
    if (line.startsWith('### ')) { flush(); body.push(block('h3', line.slice(4).trim())); continue }
    if (line.startsWith('## ')) { flush(); body.push(block('h2', line.slice(3).trim())); continue }
    if (/^#\s/.test(line)) throw new Error(`No H1 allowed in the body: "${line}"`)
    if (/^- /.test(line)) { flush(); body.push(block('normal', line.slice(2).trim(), { listItem: 'bullet', level: 1 })); continue }
    if (line.trim().startsWith('|')) {
      flush()
      const rows = []
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        if (/^\|?\s*:?-{2,}/.test(lines[i].trim().replace(/^\|/, ''))) continue // header separator
        rows.push(cellsOf(lines[i]))
      }
      i--
      const last = rows[rows.length - 1]
      body.push({
        _type: 'table',
        _key: key(),
        rows: rows.map((cells) => ({ _type: 'tableRow', _key: key(), cells })),
        totalRow: !!last && /^total/i.test(last[0] ?? ''),
      })
      continue
    }
    para.push(line.trim())
  }
  flush()
  return body
}

export function parseDraft(file) {
  const raw = readFileSync(file, 'utf8')
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!m) throw new Error(`${file}: missing the --- header`)
  const meta = Object.fromEntries(
    m[1].split(/\r?\n/).filter(Boolean).map((l) => {
      const at = l.indexOf(':')
      return [l.slice(0, at).trim(), l.slice(at + 1).trim()]
    }),
  )
  const problems = []
  const need = (k, max) => {
    if (!meta[k]) problems.push(`${k} is missing`)
    else if (max && meta[k].length > max) problems.push(`${k} is ${meta[k].length} characters (max ${max})`)
  }
  need('title', 120); need('slug'); need('section'); need('excerpt', 240); need('quickAnswer', 450)
  need('seoTitle', 60); need('metaDescription', 160)
  if (meta.section && !SECTIONS.includes(meta.section)) problems.push(`section "${meta.section}" is not one of ${SECTIONS.join(', ')}`)
  const body = markdownToBody(m[2])
  return {
    problems,
    doc: {
      _type: 'post',
      title: meta.title,
      slug: { _type: 'slug', current: meta.slug },
      publishedAt: new Date().toISOString(),
      pillar: meta.section,
      tags: (meta.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 10),
      featured: false,
      excerpt: meta.excerpt,
      keyMetricBadge: meta.badge,
      quickAnswer: meta.quickAnswer,
      body,
      seo: { _type: 'seo', title: meta.seoTitle, description: meta.metaDescription, focusKeyword: meta.focusKeyword },
    },
    imageIdea: meta.imageIdea,
  }
}

const files = readdirSync(DIR).filter((f) => f.endsWith('.md')).map((f) => path.join(DIR, f))
const drafts = files.map((f) => ({ file: path.basename(f), ...parseDraft(f) }))
for (const d of drafts) {
  const count = (t) => d.doc.body.filter((b) => (t === 'table' ? b._type === 'table' : b.style === t && !b.listItem)).length
  console.log(`${d.file}: ${d.doc.body.length} blocks, ${count('h2')} headings, ${d.doc.body.filter((b) => b.listItem).length} bullets, ${count('table')} tables${d.problems.length ? `\n  PROBLEMS: ${d.problems.join('; ')}` : ''}`)
}
if (drafts.some((d) => d.problems.length)) process.exit(1)

if (!process.argv.includes('--check')) {
  // Either a write key in .env.local (SANITY_API_WRITE_TOKEN), or the `sanity login` user via `sanity exec`.
  try { process.loadEnvFile('.env.local') } catch { /* no .env.local */ }
  const token = process.env.SANITY_API_WRITE_TOKEN
  const client = token
    ? (await import('@sanity/client')).createClient({
        projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
        dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
        apiVersion: '2025-01-01',
        token,
        useCdn: false,
        perspective: 'raw',
      })
    : await (async () => {
        try {
          return (await import('sanity/cli')).getCliClient({ apiVersion: '2025-01-01' }).withConfig({ perspective: 'raw', useCdn: false })
        } catch {
          console.error('\nNo write key found. Add SANITY_API_WRITE_TOKEN=... to .env.local, then run: npm run import:drafts:key')
          process.exit(1)
        }
      })()
  const fail = (err) => {
    const unauth = err?.statusCode === 401 || err?.statusCode === 403
    console.error(unauth ? '\nSanity refused: no valid write key. Add SANITY_API_WRITE_TOKEN=... (an Editor key) to .env.local, then run: npm run import:drafts:key' : err)
    process.exit(1)
  }
  for (const d of drafts) {
    const existing = await client.fetch('*[_type == "post" && slug.current == $s][0]._id', { s: d.doc.slug.current }).catch(fail)
    if (existing) { console.log(`skip ${d.file}: a blog with slug "${d.doc.slug.current}" already exists (${existing})`); continue }
    const created = await client.create({ _id: `drafts.${randomUUID()}`, ...d.doc }).catch(fail)
    console.log(`draft created: ${d.doc.title} (${created._id})`)
  }
}
