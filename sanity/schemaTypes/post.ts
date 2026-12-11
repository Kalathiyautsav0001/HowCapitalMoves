import { defineArrayMember, defineField, defineType } from 'sanity'
import { PILLARS } from '../../lib/pillars'
import { PastePlugin } from '../paste/PastePlugin'
import { IMAGE_ACCEPT, checkImage, checkImageFile } from './imageRules'

export const post = defineType({
  name: 'post',
  title: 'Blog',
  type: 'document',
  groups: [
    { name: 'essentials', title: 'Essentials', default: true },
    { name: 'card', title: 'Homepage card' },
    { name: 'body', title: 'Article' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({ name: 'title', type: 'string', group: 'essentials', validation: (r) => r.required().max(120) }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'essentials',
      options: { source: 'title', maxLength: 96 },
      description: 'The web address: /blog/your-slug. Do not change it after the blog is live, or old links will break.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      group: 'essentials',
      initialValue: () => new Date().toISOString(),
      description: 'To schedule, pick a future date and time, then press Schedule. The blog goes live by itself, usually within a few minutes.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'pillar',
      title: 'Section',
      type: 'string',
      group: 'essentials',
      options: { list: PILLARS.map((p) => ({ title: p, value: p })), layout: 'radio' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      group: 'essentials',
      options: { layout: 'tags' },
      description: 'Companies and topics, e.g. Visa, UPI, 10-K. Press Enter after each one. Readers can search by them.',
      validation: (r) => r.unique().max(10),
    }),
    defineField({
      name: 'author',
      type: 'reference',
      to: [{ type: 'author' }],
      group: 'essentials',
      description: 'Blank = How Capital Moves.',
    }),
    defineField({
      // Set by the Archive / Restore buttons, never by hand.
      name: 'archived',
      type: 'boolean',
      group: 'essentials',
      hidden: true,
    }),
    defineField({
      name: 'featuredImage',
      title: 'Featured image',
      type: 'image',
      group: 'card',
      options: { hotspot: true, accept: IMAGE_ACCEPT },
      description: 'Optional. Shown at the top of the blog, on large cards and when shared. JPG, PNG or WebP under 10 MB.',
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the image in a few words.' }),
        defineField({ name: 'caption', type: 'string' }),
      ],
      validation: (r) => r.custom(checkImage),
    }),
    defineField({
      name: 'featured',
      title: 'Feature on homepage lead',
      type: 'boolean',
      group: 'card',
      initialValue: false,
      description: 'The newest featured post becomes the large lead story.',
    }),
    defineField({ name: 'keyMetricBadge', title: 'Key metric badge', type: 'string', group: 'card', description: 'e.g. "$10B / ₹84,000 Cr"' }),
    defineField({ name: 'readTime', title: 'Read time', type: 'string', group: 'card', description: 'Leave blank to calculate it from the article, or type e.g. "8 min read".' }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      group: 'card',
      validation: (r) => r.required().max(240),
    }),
    defineField({
      name: 'youtubeId',
      title: 'YouTube video ID (optional)',
      type: 'string',
      group: 'card',
      description: 'Just the ID — e.g. "dQw4w9WgXcQ". A full YouTube URL also works.',
    }),
    defineField({
      name: 'quickAnswer',
      title: 'Quick answer (optional)',
      type: 'text',
      rows: 3,
      group: 'body',
      description:
        'Answer the article’s main question in 2–3 plain sentences. Shown in a box at the top of the article. Google and AI tools often quote this kind of short answer.',
      // Warnings only: a reminder, never a reason the blog cannot be published.
      validation: (r) => [
        r.custom((v?: string) => (v?.trim() ? true : 'Add a 2–3 sentence quick answer. It shows at the top of the article and helps Google and AI tools.')).warning(),
        r.max(450).warning('Keep it short: 2–3 sentences.'),
      ],
    }),
    defineField({
      name: 'body',
      type: 'array',
      group: 'body',
      components: { portableText: { plugins: PastePlugin } },
      of: [
        defineArrayMember({
          type: 'block',
          // No H1 here on purpose: the blog title is the page's only H1, which is what Google expects.
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading', value: 'h2' },
            { title: 'Subheading', value: 'h3' },
            { title: 'Quote', value: 'blockquote' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
              { title: 'Code', value: 'code' },
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [{ name: 'href', type: 'url', validation: (r) => r.uri({ scheme: ['http', 'https', 'mailto'] }) }],
              },
            ],
          },
        }),
        defineArrayMember({
          type: 'image',
          options: { hotspot: true, accept: IMAGE_ACCEPT },
          fields: [
            defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
            defineField({ name: 'caption', type: 'string' }),
          ],
          validation: (r) => [r.custom(checkImage), r.custom(checkImageFile).warning()],
        }),
        defineArrayMember({ type: 'dualCurrencyMetric' }),
        defineArrayMember({ type: 'dataPillars' }),
        defineArrayMember({ type: 'cashFlowBreakdown' }),
        defineArrayMember({ type: 'table' }),
        defineArrayMember({ type: 'code', title: 'Code block', options: { withFilename: true } }),
        defineArrayMember({ type: 'divider' }),
      ],
      validation: (r) => r.required().min(1).error('Write the article before publishing.'),
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  orderings: [{ title: 'Newest first', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', pillar: 'pillar', featured: 'featured', archived: 'archived', media: 'featuredImage' },
    prepare: ({ title, pillar, featured, archived, media }) => ({
      title,
      media,
      subtitle: `${archived ? 'Archived · ' : ''}${featured ? '★ ' : ''}${pillar ?? ''}`,
    }),
  },
})
