import { defineField, defineType } from 'sanity'

export const divider = defineType({
  name: 'divider',
  title: 'Separator line',
  type: 'object',
  fields: [defineField({ name: 'style', type: 'string', initialValue: 'line', hidden: true })],
  preview: { prepare: () => ({ title: '────────  Separator  ────────' }) },
})
