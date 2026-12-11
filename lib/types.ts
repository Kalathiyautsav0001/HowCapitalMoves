import type { PortableTextBlock } from '@portabletext/react'
import type { Pillar } from './pillars'

export interface ContentImage {
  url: string
  alt?: string
  caption?: string
  width?: number
  height?: number
}

/** Fields needed to render a card, the search index and related posts. */
export interface PostSummary {
  title: string
  slug: string
  publishedAt: string
  updatedAt?: string
  pillar: Pillar
  tags?: string[]
  featured: boolean
  featuredImage?: ContentImage
  keyMetricBadge?: string
  readTime?: string
  excerpt: string
  youtubeId?: string
  /** True when the post must stay out of the sitemap (noindex, or canonical on another site). */
  hideFromSitemap?: boolean
}

export interface Author {
  name: string
  role?: string
  bio?: string
  url?: string
}

/** Per-post overrides; every field falls back to the post itself. */
export interface PostSeo {
  title?: string
  description?: string
  canonicalUrl?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  noIndex?: boolean
  noFollow?: boolean
}

export interface Post extends PostSummary {
  /** Short direct answer shown at the top of the article. */
  quickAnswer?: string
  body: PortableTextBlock[] | Array<Record<string, unknown>>
  author?: Author
  seo?: PostSeo
}

export interface SiteSettings {
  tagline: string
  description: string
  email: string
  homeTitle: string
  shareImage?: string
  socials: ReadonlyArray<{ label: string; href: string }>
}
