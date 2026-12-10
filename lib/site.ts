export const site = {
  name: 'How Capital Moves',
  handle: '@HowCapitalMoves',
  homeTitle: 'How Capital Moves — Cash-flow breakdowns in $ and ₹',
  tagline: 'Cash-flow breakdowns of the world’s money machines — in $ USD and ₹ INR.',
  description:
    'How Capital Moves is an independent editorial publication decoding financial statements, payment mechanics, corporate strategy and B2B empires — with every figure in both US dollars and Indian rupees.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://howcapitalmoves.com').replace(/\/$/, ''),
  email: 'howcapitalmoves@gmail.com',
  socials: [
    { label: 'YouTube', href: 'https://youtube.com/@HowCapitalMoves' },
    { label: 'X', href: 'https://x.com/HowCapitalMoves' },
    { label: 'Instagram', href: 'https://instagram.com/howcapitalmoves' },
    { label: 'Reddit', href: 'https://reddit.com/user/HowCapitalMoves' },
  ],
} as const
