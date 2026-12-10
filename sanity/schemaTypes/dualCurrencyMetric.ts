import { defineField, defineType } from 'sanity'

export const dualCurrencyMetric = defineType({
  name: 'dualCurrencyMetric',
  title: 'Dual-Currency Metric',
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Label', type: 'string', validation: (r) => r.required(), description: 'e.g. "FY2024 Net Revenue"' }),
    defineField({ name: 'usd', title: '$ USD figure', type: 'string', validation: (r) => r.required(), description: 'e.g. "$35.9B"' }),
    defineField({ name: 'inr', title: '₹ INR figure', type: 'string', validation: (r) => r.required(), description: 'e.g. "₹3,01,560 Cr"' }),
    defineField({ name: 'context', title: 'Context line', type: 'string', description: 'e.g. "+10% YoY · converted at ₹84/$"' }),
    defineField({
      name: 'trend',
      title: 'Trend',
      type: 'string',
      options: { list: ['up', 'down', 'neutral'], layout: 'radio', direction: 'horizontal' },
      initialValue: 'neutral',
    }),
  ],
  preview: {
    select: { label: 'label', usd: 'usd', inr: 'inr' },
    prepare: ({ label, usd, inr }) => ({ title: `💱 ${label ?? 'Metric'}`, subtitle: `${usd ?? ''} / ${inr ?? ''}` }),
  },
})
