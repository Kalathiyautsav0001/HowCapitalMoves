import type { Metadata } from 'next'
import { parseYouTubeId } from './format'
import { PILLAR_DESCRIPTIONS, SECTION_TITLES, sectionHref, type Pillar } from './pillars'
import { site } from './site'
import { faqFromBody } from './faq'
import type { Post, SiteSettings } from './types'

const SANITY_CDN = 'https://cdn.sanity.io/'

/** Crop Sanity images to the 1200×630 size social networks expect. */
export const toShareImage = (url: string) => (url.startsWith(SANITY_CDN) ? `${url}?w=1200&h=630&fit=crop&fm=jpg&q=80` : url)

function shareImage(post: Post, settings: SiteSettings) {
  const own = post.seo?.ogImage || post.featuredImage?.url
  if (own) return { url: toShareImage(own), width: 1200, height: 630, alt: post.featuredImage?.alt || post.title }
  const yt = parseYouTubeId(post.youtubeId)
  if (yt) return { url: `https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`, width: 1280, height: 720, alt: post.title }
  if (settings.shareImage) return { url: toShareImage(settings.shareImage), width: 1200, height: 630, alt: site.name }
  return { url: `${site.url}/og.png`, width: 1200, height: 630, alt: site.name }
}

/** Editing a scheduled post must not give a "modified" date before it was published. */
const modifiedAt = (post: Post) => (post.updatedAt && post.updatedAt > post.publishedAt ? post.updatedAt : post.publishedAt)

export function postMetadata(post: Post, settings: SiteSettings): Metadata {
  const { seo } = post
  const title = seo?.title || post.title
  const description = seo?.description || post.excerpt
  const ogTitle = seo?.ogTitle || title
  const ogDescription = seo?.ogDescription || description
  const image = shareImage(post, settings)
  const url = `/blog/${post.slug}`
  return {
    // Google shows about 60 characters; drop the site name rather than cut the article title.
    title: title.length + site.name.length + 3 > 60 ? { absolute: title } : title,
    description,
    alternates: { canonical: seo?.canonicalUrl || url },
    robots: { index: !seo?.noIndex, follow: !seo?.noFollow },
    authors: [{ name: post.author?.name ?? site.name, url: post.author?.url }],
    openGraph: {
      type: 'article',
      siteName: site.name,
      title: ogTitle,
      description: ogDescription,
      url,
      publishedTime: post.publishedAt,
      modifiedTime: modifiedAt(post),
      section: post.pillar,
      tags: post.tags,
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: site.handle,
      creator: site.handle,
      title: ogTitle,
      description: ogDescription,
      ...(image ? { images: [image] } : {}),
    },
  }
}

const publisher = (settings: SiteSettings) => ({
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  alternateName: ['HowCapitalMoves', 'How Capital Moves blog'],
  url: site.url,
  slogan: site.headline,
  description: settings.description,
  logo: { '@type': 'ImageObject', url: `${site.url}/logo.png`, width: 512, height: 512 },
  sameAs: settings.socials.map((s) => s.href),
})

export function postJsonLd(post: Post, settings: SiteSettings) {
  const url = `${site.url}/blog/${post.slug}`
  const image = shareImage(post, settings)
  const crumbs = [
    { name: 'Home', item: site.url },
    { name: post.pillar, item: `${site.url}${sectionHref(post.pillar)}` },
    { name: post.title, item: url },
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        headline: post.title,
        description: post.seo?.description || post.excerpt,
        datePublished: post.publishedAt,
        dateModified: modifiedAt(post),
        articleSection: post.pillar,
        inLanguage: 'en',
        isAccessibleForFree: true,
        abstract: post.quickAnswer || undefined,
        keywords: post.tags?.length ? post.tags : undefined,
        image: image ? [image.url] : undefined,
        mainEntityOfPage: url,
        author: post.author
          ? { '@type': 'Person', name: post.author.name, jobTitle: post.author.role, url: post.author.url }
          : { '@type': 'Organization', name: site.name, url: site.url },
        publisher: publisher(settings),
      },
      ...faqJsonLd(post),
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
      },
    ],
  }
}

/** The post's "Frequently Asked Questions" section, in the form search engines and AI assistants read answers from. */
function faqJsonLd(post: Post) {
  const faq = faqFromBody(post.body)
  if (faq.length < 2) return []
  return [
    {
      '@type': 'FAQPage',
      '@id': `${site.url}/blog/${post.slug}#faq`,
      mainEntity: faq.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
    },
  ]
}

/** Section page: a collection of articles, with breadcrumbs. */
export function sectionJsonLd(pillar: Pillar, posts: { title: string; slug: string }[]) {
  const url = `${site.url}${sectionHref(pillar)}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: SECTION_TITLES[pillar],
        description: PILLAR_DESCRIPTIONS[pillar],
        inLanguage: 'en',
        isPartOf: { '@id': `${site.url}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/blog/${p.slug}`, name: p.title })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: pillar, item: url },
        ],
      },
    ],
  }
}

export function homeJsonLd(settings: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisher(settings),
      { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, alternateName: ['HowCapitalMoves', 'How Capital Moves blog'], url: site.url, inLanguage: 'en', description: settings.description, publisher: { '@id': `${site.url}/#organization` } },
    ],
  }
}
