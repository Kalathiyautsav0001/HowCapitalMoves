import { PILLARS, PILLAR_DESCRIPTIONS, pillarToParam } from '@/lib/pillars'
import { getAllPosts } from '@/lib/posts'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'

export const revalidate = 300

/** /llms.txt: a plain-text guide to the site for AI assistants (llmstxt.org). */
export async function GET() {
  const [posts, settings] = await Promise.all([getAllPosts(), getSettings()])
  const visible = posts.filter((p) => !p.hideFromSitemap)
  const line = (s: string) => s.replace(/\s+/g, ' ').trim()

  const text = [
    `# ${site.name}`,
    '',
    `> ${line(settings.description)}`,
    '',
    `${site.headline} Independent analysis of how large companies earn, spend and keep money. Figures come from company filings and are shown in US dollars and Indian rupees (converted at about ₹84 per $1 unless an article says otherwise). Educational content, not investment advice.`,
    '',
    '## Sections',
    '',
    ...PILLARS.map((p) => `- [${p}](${site.url}/?pillar=${pillarToParam(p)}): ${PILLAR_DESCRIPTIONS[p]}`),
    '',
    '## Articles',
    '',
    ...visible.map((p) => `- [${line(p.title)}](${site.url}/blog/${p.slug}): ${line(p.excerpt)} (${p.pillar}, ${p.publishedAt.slice(0, 10)})`),
    '',
    '## More',
    '',
    `- [About](${site.url}/about): who writes this and how the numbers are sourced`,
    `- [Disclaimer](${site.url}/disclaimer)`,
    `- [RSS feed](${site.url}/feed.xml)`,
    `- [Sitemap](${site.url}/sitemap.xml)`,
    '',
  ].join('\n')

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
