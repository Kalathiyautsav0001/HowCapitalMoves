/** Runs the website's real Sanity queries against a small in-memory dataset. No account needed. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { evaluate, parse } from 'groq-js'
import { toPostRows } from '../lib/post-status.ts'
import { allPostsQuery, allSlugsQuery, postBySlugQuery, previewPostQuery, siteSettingsQuery } from '../sanity/lib/queries.ts'
import { posts, settings } from '../scripts/export-samples.mjs'

const HOUR = 3_600_000
const now = new Date('2026-12-10T12:00:00Z')
const at = (ms) => new Date(now.getTime() + ms).toISOString()

const doc = (slug, extra = {}) => ({
  _id: slug,
  _type: 'post',
  _updatedAt: at(-HOUR),
  title: slug,
  slug: { current: slug },
  publishedAt: at(-HOUR),
  pillar: 'B2B Empires',
  excerpt: 'x',
  body: [{ _type: 'block', children: [{ _type: 'span', text: 'a'.repeat(2400) }] }],
  ...extra,
})

const published = [
  doc('live', { featuredImage: { alt: 'Chart', asset: { _ref: 'image-1' } }, author: { _ref: 'asha' }, seo: { title: 'SEO title' } }),
  doc('scheduled', { publishedAt: at(HOUR) }),
  doc('archived', { archived: true }),
  doc('restored', { archived: false }),
  doc('hidden', { seo: { noIndex: true } }),
  { _id: 'image-1', _type: 'sanity.imageAsset', url: 'https://cdn.sanity.io/x.jpg', metadata: { dimensions: { width: 10, height: 5 } } },
  { _id: 'asha', _type: 'author', name: 'Asha' },
  settings,
]
const run = async (query, params = {}, dataset = published, timestamp = now) =>
  (await evaluate(parse(query, { params }), { dataset, params, timestamp })).get()

test('only live posts are listed, and scheduled posts appear at their time', async () => {
  assert.deepEqual((await run(allSlugsQuery)).sort(), ['hidden', 'live', 'restored'])
  assert.ok((await run(allSlugsQuery, {}, published, new Date(at(HOUR)))).includes('scheduled'))
})

test('scheduled and archived posts cannot be opened by direct link', async () => {
  assert.equal((await run(postBySlugQuery, { slug: 'scheduled' })) ?? null, null)
  assert.equal((await run(postBySlugQuery, { slug: 'archived' })) ?? null, null)
  assert.equal((await run(postBySlugQuery, { slug: 'live' })).title, 'live')
})

test('preview can open them', async () => {
  assert.equal((await run(previewPostQuery, { slug: 'scheduled' })).title, 'scheduled')
})

test('image, author, SEO and reading length are resolved', async () => {
  const p = await run(postBySlugQuery, { slug: 'live' })
  assert.deepEqual(p.featuredImage, { url: 'https://cdn.sanity.io/x.jpg', alt: 'Chart', caption: null, width: 10, height: 5 })
  assert.equal(p.author.name, 'Asha')
  assert.equal(p.seo.title, 'SEO title')
  assert.equal(p.textLength, 2400)
})

test('"Hide from Google" keeps a post out of the sitemap', async () => {
  const all = await run(allPostsQuery)
  assert.deepEqual(all.filter((p) => p.hideFromSitemap === true).map((p) => p.slug), ['hidden'])
})

test('imported articles keep their URLs, and settings load', async () => {
  const dataset = [...posts, settings]
  assert.deepEqual((await run(allSlugsQuery, {}, dataset)).sort(), posts.map((p) => p.slug.current).sort())
  assert.equal((await run(siteSettingsQuery, {}, dataset)).email, settings.email)
})

test('dashboard counts each blog once with the right status', () => {
  const raw = (id, extra = {}) => ({ _id: id, _updatedAt: at(0), title: id, publishedAt: at(-HOUR), ...extra })
  const rows = toPostRows(
    [
      raw('a'), raw('drafts.a'),
      raw('drafts.b'),
      raw('c', { publishedAt: at(HOUR) }),
      raw('d', { archived: true }),
      raw('drafts.e', { archived: true }),
      raw('versions.r1.a'),
    ],
    now.getTime(),
  )
  const status = Object.fromEntries(rows.map((r) => [r.id, r.status]))
  assert.deepEqual(status, { a: 'published', b: 'draft', c: 'scheduled', d: 'archived', e: 'archived' })
  assert.equal(rows.find((r) => r.id === 'a').hasUnpublishedEdits, true)
})
