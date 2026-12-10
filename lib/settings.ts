import 'server-only'
import { client } from '@/sanity/lib/client'
import { siteSettingsQuery } from '@/sanity/lib/queries'
import { site } from './site'
import type { SiteSettings } from './types'

const PROFILES = ['YouTube', 'X', 'Instagram', 'Reddit', 'LinkedIn']

const defaults: SiteSettings = {
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  homeTitle: site.homeTitle,
  socials: site.socials,
}

/** Settings edited in the Studio, falling back to lib/site.ts until they are published. */
export async function getSettings(): Promise<SiteSettings> {
  if (!client) return defaults
  const s = await client.fetch<Record<string, string | null> | null>(siteSettingsQuery, {}, { next: { revalidate: 300, tags: ['siteSettings'] } })
  if (!s) return defaults
  return {
    tagline: s.tagline || defaults.tagline,
    description: s.description || defaults.description,
    email: s.email || defaults.email,
    homeTitle: s.homeTitle || defaults.homeTitle,
    shareImage: s.shareImage || undefined,
    socials: PROFILES.flatMap((label) => {
      const href = s[label.toLowerCase()]
      return href ? [{ label, href }] : []
    }),
  }
}
