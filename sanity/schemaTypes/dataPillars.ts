import { defineField, defineType } from 'sanity'

const pillar = (name: string, title: string, description: string) =>
  defineField({ name, title, type: 'text', rows: 3, description, validation: (r) => r.required() })

export const dataPillars = defineType({
  name: 'dataPillars',
  title: 'The 5 Data Pillars',
  type: 'object',
  fields: [
    pillar('unitEconomics', '1 · Unit Economics', 'What one unit (transaction, user, contract) earns and costs.'),
    pillar('revenueVsProfit', '2 · 5-Year Revenue vs. Profit', 'How the top line and bottom line moved over five years.'),
    pillar('cashBurnVsProfitEngine', '3 · Cash Burn vs. Profit Engine', 'Which units burn cash and which ones fund the company.'),
    pillar('competitorMargins', '4 · Competitor Margin Comparison', 'Margins against the closest peers.'),
    pillar('financialTakeaway', '5 · Financial Takeaway', 'The one-paragraph conclusion.'),
  ],
  preview: { prepare: () => ({ title: '🏛️ The 5 Data Pillars' }) },
})
