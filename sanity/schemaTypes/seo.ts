import { defineField, defineType } from 'sanity'
import { IMAGE_ACCEPT } from './imageRules'

/** Everything here is optional: blank fields fall back to the title, excerpt and featured image. */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: { collapsible: false },
  fields: [
    defineField({
      name: 'title',
      title: 'SEO title',
      type: 'string',
      description: 'The blue link in Google. Blank = blog title.',
      validation: (r) => r.max(60).warning('Google usually cuts titles after about 60 characters.'),
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      description: 'The grey text under the link. Aim for 120–160 characters. Blank = excerpt.',
      validation: (r) => r.max(160).warning('Google usually cuts descriptions after about 160 characters.'),
    }),
    defineField({
      name: 'focusKeyword',
      title: 'Focus keyword',
      type: 'string',
      description: 'Your own writing check, e.g. "Visa business model". Not shown on the website.',
      validation: (r) =>
        r
          .custom((keyword, context) => {
            const k = keyword?.trim().toLowerCase()
            if (!k) return true
            const doc = context.document as { title?: string; excerpt?: string; seo?: { title?: string; description?: string } } | undefined
            const missing = [
              !(doc?.seo?.title || doc?.title || '').toLowerCase().includes(k) && 'title',
              !(doc?.seo?.description || doc?.excerpt || '').toLowerCase().includes(k) && 'description',
            ].filter(Boolean)
            return missing.length ? `Keyword is not in the ${missing.join(' or ')}.` : true
          })
          .warning(),
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'Canonical URL',
      type: 'url',
      description: 'Leave blank. Only fill this in if the same blog was first published on another website.',
      validation: (r) => r.uri({ scheme: ['https', 'http'] }),
    }),
    defineField({ name: 'ogTitle', title: 'Social share title', type: 'string', description: 'For X, WhatsApp, Facebook, Reddit. Blank = SEO title.' }),
    defineField({ name: 'ogDescription', title: 'Social share description', type: 'text', rows: 2, description: 'Blank = meta description.' }),
    defineField({
      name: 'ogImage',
      title: 'Social share image',
      type: 'image',
      options: { accept: IMAGE_ACCEPT },
      description: 'Best at 1200 × 630. Blank = featured image, then the YouTube thumbnail, then the website default.',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from Google',
      type: 'boolean',
      initialValue: false,
      description: 'The blog stays on the website but asks search engines not to list it, and leaves the sitemap.',
    }),
    defineField({ name: 'noFollow', title: 'Tell Google not to follow links in this blog', type: 'boolean', initialValue: false }),
  ],
})
