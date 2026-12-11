import 'server-only'
import { draftMode } from 'next/headers'
import { client, previewClient } from '@/sanity/lib/client'
import { allPostsQuery, allSlugsQuery, postBySlugQuery, previewPostQuery } from '@/sanity/lib/queries'
import { formatReadTime } from './format'
import { mockPosts } from './mock-posts'
import type { Post, PostSummary } from './types'

/**
 * Single data-access layer. Every page goes through here, so swapping between
 * Sanity and the built-in sample articles is one env var.
 *
 * Caching: responses are kept for REVALIDATE_SECONDS, which is also how soon a
 * scheduled post appears. The Sanity webhook (/api/revalidate) purges them
 * instantly on publish.
 */
export const REVALIDATE_SECONDS = 300
const fetchOpts = { next: { revalidate: REVALIDATE_SECONDS, tags: ['post'] } }

const toSummary = ({ body: _body, author: _author, seo: _seo, quickAnswer: _quickAnswer, ...rest }: Post): PostSummary => rest
const byDateDesc = (a: PostSummary, b: PostSummary) => b.publishedAt.localeCompare(a.publishedAt)

type Raw<T> = T & { textLength?: number | null }

/** Sanity returns null for blanks; turn those into "missing" and fill in the reading time. */
function clean<T extends PostSummary>({ textLength, ...post }: Raw<T>): T {
  const out = Object.fromEntries(Object.entries(post).filter(([, v]) => v !== null)) as unknown as T
  out.readTime = out.readTime?.trim() || formatReadTime(textLength ?? 0)
  return out
}

const cleanPost = (raw: Raw<Post> | null): Post | null => (raw ? { ...clean(raw), body: raw.body ?? [] } : null)

export async function getAllPosts(): Promise<PostSummary[]> {
  if (!client) return mockPosts.map(toSummary).sort(byDateDesc)
  const posts = await client.fetch<Raw<PostSummary>[]>(allPostsQuery, {}, fetchOpts)
  return posts.map((p) => clean(p))
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!client) return mockPosts.find((p) => p.slug === slug) ?? null
  if (previewClient && (await draftMode()).isEnabled) {
    return cleanPost(await previewClient.fetch<Raw<Post> | null>(previewPostQuery, { slug }, { cache: 'no-store' }))
  }
  return cleanPost(await client.fetch<Raw<Post> | null>(postBySlugQuery, { slug }, fetchOpts))
}

export async function getAllSlugs(): Promise<string[]> {
  if (!client) return mockPosts.map((p) => p.slug)
  return client.fetch<string[]>(allSlugsQuery, {}, fetchOpts)
}

/** Same pillar first, then most recent — always 3 if the archive allows. */
export async function getRelatedPosts(post: PostSummary, count = 3): Promise<PostSummary[]> {
  const all = (await getAllPosts()).filter((p) => p.slug !== post.slug)
  const same = all.filter((p) => p.pillar === post.pillar)
  const rest = all.filter((p) => p.pillar !== post.pillar)
  return [...same, ...rest].slice(0, count)
}

/** Lead story = newest featured post (or newest post); then 4 most recent others. */
export function splitLead(posts: PostSummary[]) {
  const lead = posts.find((p) => p.featured) ?? posts[0]
  const secondary = posts.filter((p) => p !== lead).slice(0, 4)
  return { lead, secondary }
}
