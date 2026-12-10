import type { MetadataRoute } from 'next'
import { getAllPosts } from '@/lib/posts'
import { site } from '@/lib/site'

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts()
  return [
    { url: site.url, changeFrequency: 'daily', priority: 1, lastModified: posts[0]?.publishedAt },
    ...['/about', '/disclaimer', '/privacy'].map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'yearly' as const, priority: 0.3 })),
    ...posts.filter((p) => !p.hideFromSitemap).map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.updatedAt && p.updatedAt > p.publishedAt ? p.updatedAt : p.publishedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}
