'use client'

/**
 * Embedded Sanity Studio: the private admin area, served at /studio.
 * Access requires a Sanity account invited to this project (Sanity login),
 * plus optional HTTP Basic Auth from proxy.ts.
 */
import { codeInput } from '@sanity/code-input'
import { ArchiveIcon } from '@sanity/icons/Archive'
import { CogIcon } from '@sanity/icons/Cog'
import { DashboardIcon } from '@sanity/icons/Dashboard'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { StarIcon } from '@sanity/icons/Star'
import { TagIcon } from '@sanity/icons/Tag'
import { UserIcon } from '@sanity/icons/User'
import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { media } from 'sanity-plugin-media'
import { defineLocations, presentationTool } from 'sanity/presentation'
import { structureTool } from 'sanity/structure'
import { PILLARS } from './lib/pillars'
import { apiVersion, dataset, projectId } from './sanity/env'
import { schemaTypes } from './sanity/schemaTypes'
import { Dashboard } from './sanity/studio/Dashboard'
import { LogoMark } from './components/LogoMark'
import { ArchiveAction, StatusBadge, withScheduleLabel } from './sanity/studio/documentActions'

const SETTINGS = 'siteSettings'
const newestFirst = [{ field: 'publishedAt', direction: 'desc' as const }]

export default defineConfig({
  name: 'howcapitalmoves',
  title: 'How Capital Moves — Admin',
  basePath: '/studio',
  icon: () => <LogoMark size={22} />,
  projectId: projectId || 'unconfigured',
  dataset,
  schema: { types: schemaTypes },
  // Team features this one-editor site does not use. Scheduling is the "Published at" date.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  tools: (prev) => [{ name: 'dashboard', title: 'Dashboard', icon: DashboardIcon, component: Dashboard }, ...prev],
  plugins: [
    structureTool({
      name: 'blogs',
      title: 'Blogs',
      structure: (S) => {
        const list = (title: string, filter: string, params: Record<string, unknown> = {}) =>
          S.documentList().title(title).schemaType('post').apiVersion(apiVersion).filter(filter).params(params).defaultOrdering(newestFirst)
        return S.list()
          .title('Manage')
          .items([
            S.listItem().title('All blogs').icon(DocumentsIcon).child(S.documentTypeList('post').title('All blogs').defaultOrdering(newestFirst)),
            S.listItem().title('Featured').icon(StarIcon).child(list('Featured', '_type == "post" && featured == true')),
            S.listItem().title('Archived').icon(ArchiveIcon).child(list('Archived', '_type == "post" && archived == true')),
            S.divider().title('Sections'),
            ...PILLARS.map((p) =>
              S.listItem()
                .id(p.toLowerCase().replace(/\s+/g, '-'))
                .title(p)
                .icon(TagIcon)
                .child(list(p, '_type == "post" && pillar == $p', { p })),
            ),
            S.divider().title('Website'),
            S.listItem().title('Authors').icon(UserIcon).child(S.documentTypeList('author').title('Authors')),
            S.listItem()
              .title('Website & SEO settings')
              .icon(CogIcon)
              .child(S.document().schemaType(SETTINGS).documentId(SETTINGS).title('Website & SEO settings')),
          ])
      },
    }),
    // Preview shows drafts on the real website design. Needs SANITY_API_READ_TOKEN.
    presentationTool({
      title: 'Preview',
      previewUrl: { previewMode: { enable: '/api/draft-mode/enable', disable: '/api/draft-mode/disable' } },
      resolve: {
        locations: {
          post: defineLocations({
            select: { title: 'title', slug: 'slug.current' },
            resolve: (doc) =>
              doc?.slug
                ? { locations: [{ title: `Preview: ${doc.title || 'Untitled'}`, href: `/blog/${doc.slug}` }, { title: 'Homepage', href: '/' }] }
                : { message: 'Add a title and generate the slug to preview this blog.', tone: 'caution' },
          }),
        },
      },
    }),
    media(),
    codeInput(),
    // Developer query tool: only shown while running locally.
    ...(process.env.NODE_ENV === 'development' ? [visionTool({ defaultApiVersion: apiVersion })] : []),
  ],
  document: {
    newDocumentOptions: (prev) => prev.filter((t) => t.templateId === 'post' || t.templateId === 'author'),
    actions: (prev, { schemaType }) => {
      if (schemaType === SETTINGS) return prev.filter(({ action }) => action === 'publish' || action === 'discardChanges' || action === 'restore')
      if (schemaType !== 'post') return prev
      const actions = prev.map((a) => (a.action === 'publish' ? withScheduleLabel(a) : a))
      const beforeDelete = actions.findIndex((a) => a.action === 'delete')
      actions.splice(beforeDelete === -1 ? actions.length : beforeDelete, 0, ArchiveAction)
      return actions
    },
    badges: (prev, { schemaType }) => (schemaType === 'post' ? [...prev, StatusBadge] : prev),
  },
})
