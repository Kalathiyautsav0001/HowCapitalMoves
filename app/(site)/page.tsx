import type { Metadata } from 'next'
import { HomeFeed } from '@/components/HomeFeed'
import { JsonLd } from '@/components/JsonLd'
import { getAllPosts, splitLead } from '@/lib/posts'
import { homeJsonLd } from '@/lib/seo'
import { getSettings } from '@/lib/settings'

// ISR safety net — the Sanity webhook revalidates instantly on publish.
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const { homeTitle } = await getSettings()
  return { title: { absolute: homeTitle } }
}

export default async function HomePage() {
  const [posts, settings] = await Promise.all([getAllPosts(), getSettings()])
  const { lead, secondary } = splitLead(posts)

  return (
    <div className="container-site pb-8 pt-8 sm:pt-10">
      <JsonLd data={homeJsonLd(settings)} />
      <HomeFeed posts={posts} lead={lead} secondary={secondary} tagline={settings.tagline} />
    </div>
  )
}
