import { defineQuery } from 'next-sanity'

/** The only definition of "visible to the public". Used by every public query, including direct links. */
const isLive = /* groq */ `_type == "post" && defined(slug.current) && publishedAt <= now() && archived != true`

const cardFields = /* groq */ `
  title,
  "slug": slug.current,
  publishedAt,
  "updatedAt": _updatedAt,
  pillar,
  tags,
  "featured": coalesce(featured, false),
  "featuredImage": select(defined(featuredImage.asset) => {
    "url": featuredImage.asset->url,
    "alt": featuredImage.alt,
    "caption": featuredImage.caption,
    "width": featuredImage.asset->metadata.dimensions.width,
    "height": featuredImage.asset->metadata.dimensions.height
  }),
  keyMetricBadge,
  readTime,
  "textLength": length(pt::text(body)),
  excerpt,
  youtubeId,
  "hideFromSitemap": seo.noIndex == true || defined(seo.canonicalUrl)
`

const fullFields = /* groq */ `
  ${cardFields},
  quickAnswer,
  author->{ name, role, bio, url },
  seo { title, description, canonicalUrl, ogTitle, ogDescription, noIndex, noFollow, "ogImage": ogImage.asset->url },
  body[]{
    ...,
    _type == "image" => { ..., "asset": asset->{ _id, url, metadata { dimensions } } },
    _type == "cashFlowBreakdown" => { ..., chart { ..., "asset": asset->{ _id, url, metadata { dimensions } } } }
  }
`

export const allPostsQuery = defineQuery(`*[${isLive}] | order(publishedAt desc) { ${cardFields} }`)

export const postBySlugQuery = defineQuery(`*[${isLive} && slug.current == $slug][0] { ${fullFields} }`)

export const allSlugsQuery = defineQuery(`*[${isLive}].slug.current`)

/** Editors only: also matches drafts, scheduled and archived posts. */
export const previewPostQuery = defineQuery(`*[_type == "post" && slug.current == $slug][0] { ${fullFields} }`)

export const siteSettingsQuery = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    tagline, description, email, homeTitle, "shareImage": shareImage.asset->url,
    youtube, x, instagram, reddit, linkedin
  }
`)
