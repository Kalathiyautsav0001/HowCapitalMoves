import { revalidatePath } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'
import { parseBody } from 'next-sanity/webhook'
import { submitToIndexNow } from '@/lib/indexnow'
import { site } from '@/lib/site'

/**
 * On-Demand ISR endpoint for the Sanity GROQ webhook.
 * Sanity signs each request with SANITY_REVALIDATE_SECRET; unsigned calls are rejected.
 * Webhook projection: {_type, "slug": slug.current}
 */
type WebhookPayload = { _type?: string; slug?: string }

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET
    if (!secret) return NextResponse.json({ message: 'Missing SANITY_REVALIDATE_SECRET' }, { status: 500 })

    // `true` waits briefly so the Sanity CDN has the new content before we purge.
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true)
    if (!isValidSignature) return NextResponse.json({ message: 'Invalid signature' }, { status: 401 })
    if (body?._type === 'siteSettings' || body?._type === 'author') {
      revalidatePath('/', 'layout')
      return NextResponse.json({ revalidated: true, scope: 'site', now: Date.now() })
    }
    if (body?._type !== 'post') return NextResponse.json({ message: 'Ignored', body }, { status: 200 })

    const paths = ['/', '/search-index.json', '/feed.xml', '/sitemap.xml']
    if (body.slug) paths.push(`/blog/${body.slug}`)
    for (const p of paths) revalidatePath(p)
    // Related-post rails on every article may change too.
    revalidatePath('/blog/[slug]', 'page')
    revalidatePath('/section/[slug]', 'page')

    // Tell Bing straight away. A failure here must not fail the revalidation.
    const indexNow = body.slug ? await submitToIndexNow([`${site.url}/blog/${body.slug}`, site.url]).catch(() => null) : null

    return NextResponse.json({ revalidated: true, paths, indexNow, now: Date.now() })
  } catch (err) {
    console.error('[revalidate]', err)
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 })
  }
}
