import type { Metadata } from 'next'
import { parseYouTubeId } from './format'
import { pillarToParam } from './pillars'
import { site } from './site'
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
  return null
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
    title,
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
  url: site.url,
  logo: { '@type': 'ImageObject', url: `${site.url}/icon.svg` },
  sameAs: settings.socials.map((s) => s.href),
})

export function postJsonLd(post: Post, settings: SiteSettings) {
  const url = `${site.url}/blog/${post.slug}`
  const image = shareImage(post, settings)
  const crumbs = [
    { name: 'Home', item: site.url },
    { name: post.pillar, item: `${site.url}/?pillar=${pillarToParam(post.pillar)}` },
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
        keywords: post.tags?.length ? post.tags : undefined,
        image: image ? [image.url] : undefined,
        mainEntityOfPage: url,
        author: post.author
          ? { '@type': 'Person', name: post.author.name, jobTitle: post.author.role, url: post.author.url }
          : { '@type': 'Organization', name: site.name, url: site.url },
        publisher: publisher(settings),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
      },
    ],
  }
}

export function homeJsonLd(settings: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisher(settings),
      { '@type': 'WebSite', name: site.name, url: site.url, description: settings.description, publisher: { '@id': `${site.url}/#organization` } },
    ],
  }
}
