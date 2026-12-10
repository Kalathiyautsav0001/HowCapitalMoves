import { getAllPosts } from '@/lib/posts'

// Built once, cached at the edge, purged by /api/revalidate on publish.
export const dynamic = 'force-static'
export const revalidate = 300

export async function GET() {
  const posts = await getAllPosts()
  return Response.json(posts, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' },
  })
}
