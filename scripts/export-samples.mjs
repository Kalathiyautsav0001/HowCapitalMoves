/**
 * Writes the built-in articles and website settings to sample-content.ndjson,
 * ready for `npm run content:import`. Slugs are unchanged, so every URL stays the same.
 */
import { writeFileSync } from 'node:fs'
import { mockPosts } from '../lib/mock-posts.ts'
import { site } from '../lib/site.ts'

const withType = (lines = []) => lines.map((l) => ({ _type: 'flowLine', ...l }))

export const posts = mockPosts.map(({ slug, body, ...post }) => ({
  _id: `sample-${slug}`.slice(0, 100),
  _type: 'post',
  ...post,
  slug: { _type: 'slug', current: slug },
  body: body.map((b) => (b._type === 'cashFlowBreakdown' ? { ...b, inflows: withType(b.inflows), outflows: withType(b.outflows) } : b)),
}))

export const settings = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  homeTitle: site.homeTitle,
  ...Object.fromEntries(site.socials.map((s) => [s.label.toLowerCase(), s.href])),
}

if (process.argv[1]?.endsWith('export-samples.mjs')) {
  const docs = [...posts, settings]
  writeFileSync('sample-content.ndjson', docs.map((d) => JSON.stringify(d)).join('\n') + '\n')
  console.log(`Wrote ${docs.length} documents to sample-content.ndjson`)
}
