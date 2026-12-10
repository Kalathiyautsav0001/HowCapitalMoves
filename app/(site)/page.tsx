import type { Metadata } from 'next'
import { Suspense } from 'react'
import { HomeFeed, Masthead } from '@/components/HomeFeed'
import { ArticleCard } from '@/components/ArticleCard'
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
      {/* Static fallback renders the full grid server-side; the client feed then hydrates with filters. */}
      <Suspense
        fallback={
          <>
          <Masthead pillar="All" count={posts.length} updated={posts[0]?.publishedAt} tagline={settings.tagline} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {posts.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
          </>
        }
      >
        <HomeFeed posts={posts} lead={lead} secondary={secondary} tagline={settings.tagline} />
      </Suspense>
    </div>
  )
}
