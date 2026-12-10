import { defineField, defineType } from 'sanity'
import { site } from '../../lib/site'
import { IMAGE_ACCEPT } from './imageRules'

const defaultHref = (label: string) => site.socials.find((s) => s.label === label)?.href

/** Single document (id "siteSettings"). Public pages fall back to lib/site.ts until it is published. */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Website settings',
  type: 'document',
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'seo', title: 'Homepage SEO' },
    { name: 'social', title: 'Profiles' },
  ],
  fields: [
    defineField({ name: 'tagline', type: 'text', rows: 2, group: 'general', initialValue: site.tagline, validation: (r) => r.required() }),
    defineField({ name: 'email', title: 'Business email', type: 'email', group: 'general', initialValue: site.email, validation: (r) => r.required() }),
    defineField({
      name: 'homeTitle',
      title: 'Homepage title in Google',
      type: 'string',
      group: 'seo',
      initialValue: site.homeTitle,
      validation: (r) => r.max(65).warning('Google usually cuts titles after about 60 characters.'),
    }),
    defineField({
      name: 'description',
      title: 'Website description',
      type: 'text',
      rows: 4,
      group: 'seo',
      initialValue: site.description,
      description: 'Used by Google, the RSS feed and the About page.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'shareImage',
      title: 'Default share image',
      type: 'image',
      group: 'seo',
      options: { accept: IMAGE_ACCEPT },
      description: 'Best at 1200 × 630. Used when a page has no image of its own.',
    }),
    ...['YouTube', 'X', 'Instagram', 'Reddit', 'LinkedIn'].map((label) =>
      defineField({
        name: label.toLowerCase(),
        title: label,
        type: 'url',
        group: 'social',
        initialValue: defaultHref(label),
        description: 'Blank hides it from the website.',
        validation: (r) => r.uri({ scheme: ['https'] }),
      }),
    ),
  ],
  preview: { prepare: () => ({ title: 'Website settings' }) },
})
