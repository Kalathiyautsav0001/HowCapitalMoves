export const PILLARS = [
  'Financial Statements',
  'Payment Mechanics',
  'Corporate Strategy',
  'B2B Empires',
] as const

export type Pillar = (typeof PILLARS)[number]

export const ALL = 'All' as const
export type PillarFilter = Pillar | typeof ALL

export function pillarToParam(p: PillarFilter): string | null {
  return p === ALL ? null : p.toLowerCase().replace(/\s+/g, '-')
}

/** Each section has its own page, so search engines can index it. */
export const sectionHref = (p: PillarFilter) => {
  const slug = pillarToParam(p)
  return slug ? `/section/${slug}` : '/'
}

export const pillarFromSlug = (slug: string | null | undefined): Pillar | undefined => PILLARS.find((p) => pillarToParam(p) === slug)

/** Google titles for section pages: under 60 characters, with the words people search for. */
export const SECTION_TITLES: Record<Pillar, string> = {
  'Financial Statements': 'Financial Statements Explained: Company Earnings Breakdowns',
  'Payment Mechanics': 'Payment Mechanics: How UPI, Visa and Payments Make Money',
  'Corporate Strategy': 'Corporate Strategy: Where Big Companies Spend Their Cash',
  'B2B Empires': 'B2B Empires: How Cloud, IT and Software Giants Make Money',
}

export function paramToPillar(param: string | null | undefined): PillarFilter {
  if (!param) return ALL
  return PILLARS.find((p) => pillarToParam(p) === param) ?? ALL
}

export const PILLAR_DESCRIPTIONS: Record<Pillar, string> = {
  'Financial Statements': 'Income statements, balance sheets and cash-flow statements read line by line, so you can see what the headline numbers leave out.',
  'Payment Mechanics': 'How money physically moves: card networks, UPI, interchange, settlement, and who takes a cut at every hop.',
  'Corporate Strategy': 'The capital-allocation decisions behind the world’s biggest companies: what they fund, what they cut, and why.',
  'B2B Empires': 'The quiet giants that sell to other businesses: IT services, cloud, infrastructure software and the contracts that compound.',
}
