import { defineEnableDraftMode } from 'next-sanity/draft-mode'
import { previewClient } from '@/sanity/lib/client'

/**
 * Turns on preview for an editor. The Studio sends a one-time secret that is
 * checked against Sanity, so visitors cannot switch this on themselves.
 */
const handler = previewClient ? defineEnableDraftMode({ client: previewClient }) : null

export async function GET(req: Request) {
  if (!handler) return new Response('Preview is not set up yet. Add SANITY_API_READ_TOKEN (see README).', { status: 503 })
  return handler.GET(req)
}
