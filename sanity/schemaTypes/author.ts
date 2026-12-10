import { defineField, defineType } from 'sanity'

export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'string', description: 'e.g. "Founder & editor"' }),
    defineField({ name: 'bio', type: 'text', rows: 3, description: 'Shown at the end of the blog.' }),
    defineField({ name: 'url', title: 'Profile link', type: 'url', description: 'A public profile, e.g. X or a personal website.' }),
  ],
  preview: { select: { title: 'name', subtitle: 'role' } },
})
