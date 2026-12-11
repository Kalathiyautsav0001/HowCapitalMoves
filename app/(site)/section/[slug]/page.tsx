import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HomeFeed } from '@/components/HomeFeed'
import { JsonLd } from '@/components/JsonLd'
import { PILLARS, PILLAR_DESCRIPTIONS, SECTION_TITLES, pillarFromSlug, pillarToParam, sectionHref } from '@/lib/pillars'
import { getAllPosts, splitLead } from '@/lib/posts'
import { sectionJsonLd } from '@/lib/seo'

export const revalidate = 300
export const dynamicParams = false

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return PILLARS.map((p) => ({ slug: pillarToParam(p)! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pillar = pillarFromSlug((await params).slug)
  if (!pillar) return {}
  const title = SECTION_TITLES[pillar]
  const description = PILLAR_DESCRIPTIONS[pillar]
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: sectionHref(pillar) },
    openGraph: { type: 'website', title, description, url: sectionHref(pillar) },
    twitter: { card: 'summary_large_image', title, description },
  }
}

/** A section's own page, e.g. /section/payment-mechanics. */
export default async function SectionPage({ params }: Props) {
  const pillar = pillarFromSlug((await params).slug)
  if (!pillar) notFound()
  const posts = await getAllPosts()
  const { lead, secondary } = splitLead(posts)
  return (
    <div className="container-site pb-8 pt-8 sm:pt-10">
      <JsonLd data={sectionJsonLd(pillar, posts.filter((p) => p.pillar === pillar))} />
      <HomeFeed posts={posts} lead={lead} secondary={secondary} tagline="" pillar={pillar} />
    </div>
  )
}
