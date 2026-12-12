import { type NextRequest, NextResponse } from 'next/server'
import { submitToIndexNow } from '@/lib/indexnow'
import { sectionHref } from '@/lib/pillars'
import { getAllPosts } from '@/lib/posts'
import { site } from '@/lib/site'

/**
 * Daily Vercel cron (see vercel.json): sends blogs published or edited in the last ~day to IndexNow,
 * plus the homepage and their section pages. Runs only for Vercel's cron (or with CRON_SECRET, if set).
 */
export const dynamic = 'force-dynamic'

const WINDOW_MS = 26 * 60 * 60 * 1000

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  const authorized = secret ? req.headers.get('authorization') === `Bearer ${secret}` : (req.headers.get('user-agent') ?? '').startsWith('vercel-cron/')
  if (!authorized) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const since = Date.now() - WINDOW_MS
  const recent = (await getAllPosts()).filter((p) => !p.hideFromSitemap && Date.parse(p.updatedAt ?? p.publishedAt) >= since)
  if (!recent.length) return NextResponse.json({ submitted: 0, message: 'No new or changed blogs' })

  const urls = [site.url, ...recent.map((p) => `${site.url}/blog/${p.slug}`), ...recent.map((p) => `${site.url}${sectionHref(p.pillar)}`)]
  try {
    const result = await submitToIndexNow(urls)
    return NextResponse.json({ ...result, urls }, { status: result.ok ? 200 : 502 })
  } catch (err) {
    console.error('[indexnow]', err)
    return NextResponse.json({ message: 'IndexNow request failed' }, { status: 502 })
  }
}
