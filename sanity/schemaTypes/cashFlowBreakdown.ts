import { defineArrayMember, defineField, defineType } from 'sanity'

const flowLine = defineArrayMember({
  type: 'object',
  name: 'flowLine',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'usd', title: '$ USD', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'inr', title: '₹ INR', type: 'string' }),
    defineField({
      name: 'value',
      title: 'Bar size (number)',
      type: 'number',
      description: 'Any consistent unit (e.g. USD billions). Only used to size the bar.',
      validation: (r) => r.min(0),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'usd' } },
})

export const cashFlowBreakdown = defineType({
  name: 'cashFlowBreakdown',
  title: 'Cash-Flow / Sankey Breakdown',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', initialValue: 'Where the money goes' }),
    defineField({ name: 'period', type: 'string', description: 'e.g. "FY2024"' }),
    defineField({ name: 'inflows', title: 'Inflows (emerald)', type: 'array', of: [flowLine] }),
    defineField({ name: 'outflows', title: 'Outflows (crimson)', type: 'array', of: [flowLine] }),
    defineField({ name: 'netLabel', title: 'Net line label', type: 'string', initialValue: 'Net income' }),
    defineField({ name: 'netUsd', title: 'Net $ USD', type: 'string' }),
    defineField({ name: 'netInr', title: 'Net ₹ INR', type: 'string' }),
    defineField({
      name: 'chart',
      title: 'Sankey chart image (optional)',
      type: 'image',
      options: { hotspot: false },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
    defineField({ name: 'source', type: 'string', description: 'e.g. "Company 10-K, FY2024"' }),
  ],
  preview: {
    select: { title: 'title', period: 'period' },
    prepare: ({ title, period }) => ({ title: `🌊 ${title ?? 'Cash-flow breakdown'}`, subtitle: period }),
  },
})
