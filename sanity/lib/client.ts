import { createClient } from 'next-sanity'
import { apiVersion, dataset, isSanityConfigured, projectId } from '../env'

export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      // CDN is fine: Next's own cache + on-demand revalidation sits in front.
      useCdn: true,
      perspective: 'published',
      token: process.env.SANITY_API_READ_TOKEN || undefined,
    })
  : null

/** Reads unpublished drafts. Server-only, and only used once an editor has turned on preview. */
export const previewClient =
  client && process.env.SANITY_API_READ_TOKEN
    ? client.withConfig({ useCdn: false, perspective: 'drafts', token: process.env.SANITY_API_READ_TOKEN })
    : null
