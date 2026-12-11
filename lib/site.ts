export const site = {
  name: 'How Capital Moves',
  handle: '@HowCapitalMoves',
  homeTitle: 'How Capital Moves — Cash-flow breakdowns in $ and ₹',
  /** Same words as the X banner and bio. */
  headline: 'Follow the money. Understand the system.',
  tagline: 'Tracing the money behind the world’s biggest companies. Business models, margins, and cash flow, explained visually.',
  description:
    'How Capital Moves traces the money behind the world’s biggest companies: business models, margins, and cash flow, explained visually, with every figure in US dollars and Indian rupees.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://howcapitalmoves.vercel.app').replace(/\/$/, ''),
  email: 'howcapitalmoves@gmail.com',
  socials: [
    { label: 'YouTube', href: 'https://youtube.com/@HowCapitalMoves' },
    { label: 'X', href: 'https://x.com/HowCapitalMoves' },
    { label: 'Instagram', href: 'https://instagram.com/howcapitalmoves' },
    { label: 'Reddit', href: 'https://reddit.com/user/HowCapitalMoves' },
  ],
} as const
