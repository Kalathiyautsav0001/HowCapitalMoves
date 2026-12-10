/**
 * One definition of a blog's lifecycle, shared by the Studio dashboard and badges.
 *   draft      never published (or unpublished)
 *   scheduled  published in the Studio with a future "Published at"
 *   published  live on the website
 *   archived   hidden from the website, kept in the Studio
 */
export type PostStatus = 'draft' | 'scheduled' | 'published' | 'archived'

export interface RawPost {
  _id: string
  _updatedAt: string
  title?: string
  publishedAt?: string
  pillar?: string
  archived?: boolean
}

export interface PostRow {
  id: string
  title: string
  pillar?: string
  publishedAt?: string
  updatedAt: string
  status: PostStatus
  /** Live blog with edits that have not been published yet. */
  hasUnpublishedEdits: boolean
}

export function getPostStatus(published: Partial<RawPost> | null | undefined, now = Date.now()): PostStatus {
  if (!published) return 'draft'
  if (published.archived) return 'archived'
  if (!published.publishedAt || Date.parse(published.publishedAt) > now) return 'scheduled'
  return 'published'
}

/** Merge raw draft + published documents into one row per blog. Release versions are ignored. */
export function toPostRows(docs: RawPost[], now = Date.now()): PostRow[] {
  const byId = new Map<string, { draft?: RawPost; published?: RawPost }>()
  for (const doc of docs) {
    if (doc._id.startsWith('versions.')) continue
    const isDraft = doc._id.startsWith('drafts.')
    const id = isDraft ? doc._id.slice('drafts.'.length) : doc._id
    const entry = byId.get(id) ?? {}
    entry[isDraft ? 'draft' : 'published'] = doc
    byId.set(id, entry)
  }
  return [...byId.entries()]
    .map(([id, { draft, published }]) => {
      const latest = (draft ?? published)!
      return {
        id,
        title: latest.title || 'Untitled',
        pillar: latest.pillar,
        publishedAt: (published ?? latest).publishedAt,
        updatedAt: latest._updatedAt,
        // An archived draft-only blog still counts as archived.
        status: !published && draft?.archived ? ('archived' as const) : getPostStatus(published, now),
        hasUnpublishedEdits: Boolean(draft && published),
      }
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}
