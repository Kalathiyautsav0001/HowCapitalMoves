/**
 * Fallback sample articles. These render whenever no Sanity project is
 * connected (NEXT_PUBLIC_SANITY_PROJECT_ID empty), so the site works the
 * moment you clone it. Body content uses the exact same Portable Text shape
 * that Sanity returns, so the renderer is identical in both modes.
 *
 * Figures are rounded from public annual reports (FY2024) and converted at
 * ₹84 / $1 unless stated otherwise. Verify before republishing.
 */
import type { Post } from './types'

let n = 0
const key = () => `k${(n++).toString(36)}`

type Span = string | { text: string; marks?: string[] }
const spans = (parts: Span[]) =>
  parts.map((p) =>
    typeof p === 'string'
      ? { _type: 'span', _key: key(), text: p, marks: [] }
      : { _type: 'span', _key: key(), text: p.text, marks: p.marks ?? [] },
  )
const block = (style: string, ...parts: Span[]) => ({
  _type: 'block',
  _key: key(),
  style,
  markDefs: [],
  children: spans(parts),
})
const p = (...parts: Span[]) => block('normal', ...parts)
const h2 = (text: string) => block('h2', text)
const quote = (text: string) => block('blockquote', text)
const b = (text: string): Span => ({ text, marks: ['strong'] })

const metric = (label: string, usd: string, inr: string, context?: string, trend: 'up' | 'down' | 'neutral' = 'neutral') => ({
  _type: 'dualCurrencyMetric',
  _key: key(),
  label,
  usd,
  inr,
  context,
  trend,
})

const line = (label: string, usd: string, inr: string, value: number) => ({ _key: key(), label, usd, inr, value })

export const mockPosts: Post[] = [
  // ─────────────────────────────────────────────────────────── 1 · Visa
  {
    title: 'How Visa Turns Every Swipe Into a 55% Net Margin',
    slug: 'how-visa-turns-every-swipe-into-a-55-percent-net-margin',
    publishedAt: '2026-12-08T06:30:00.000Z',
    pillar: 'Payment Mechanics',
    featured: true,
    keyMetricBadge: '$35.9B / ₹3,01,560 Cr',
    readTime: '9 min read',
    excerpt:
      'Visa never lends a rupee or a dollar. It rents out a network — and keeps more than half of every revenue dollar as profit. Here is the toll-road maths, line by line.',
    body: [
      p(
        'When you tap a card at a café in Mumbai or Manhattan, four parties touch the money: your bank, the merchant’s bank, the merchant, and the network in the middle. Visa is only the network. It carries no credit risk, holds no deposits, and still earned ',
        b('$19.7B of net income on $35.9B of net revenue'),
        ' in fiscal 2024.',
      ),
      metric('FY2024 Net Revenue', '$35.9B', '₹3,01,560 Cr', '+10% YoY · ₹84/$', 'up'),
      h2('The toll road, not the truck'),
      p(
        'Visa charges tiny fees on three things: the dollar volume that crosses its rails (service revenue), the number of messages it authorises and settles (data processing), and every transaction that crosses a border (international). None of these need Visa to fund the purchase — the issuing bank does that.',
      ),
      p(
        'Because the marginal cost of one more authorisation on an existing network is close to zero, almost every incremental dollar of volume falls straight to operating profit.',
      ),
      {
        _type: 'cashFlowBreakdown',
        _key: key(),
        title: 'Where Visa’s gross revenue goes',
        period: 'FY2024 (year to Sep 2024)',
        inflows: [
          line('Data processing', '$17.7B', '₹1,48,680 Cr', 17.7),
          line('Service revenue', '$16.1B', '₹1,35,240 Cr', 16.1),
          line('International transactions', '$12.7B', '₹1,06,680 Cr', 12.7),
          line('Other revenue', '$2.5B', '₹21,000 Cr', 2.5),
        ],
        outflows: [
          line('Client incentives paid to banks', '$13.0B', '₹1,09,200 Cr', 13.0),
          line('Operating expenses', '$12.3B', '₹1,03,320 Cr', 12.3),
          line('Income tax & other (net)', '$3.9B', '₹32,760 Cr', 3.9),
        ],
        netLabel: 'Net income',
        netUsd: '$19.7B',
        netInr: '₹1,65,480 Cr',
        source: 'Visa Inc. Form 10-K, FY2024 · rounded',
      },
      h2('The incentive line is the real moat'),
      p(
        'The single largest “cost” is not servers or salaries — it is the ',
        b('$13B Visa pays back to banks'),
        ' to keep issuing Visa cards instead of a rival’s. Visa is effectively buying distribution from the banks that own the customer relationship, and it can afford to because its own cost base is so light.',
      ),
      quote('A network business does not sell a product. It sells the fact that everyone else is already on it.'),
      h2('Why UPI matters to this story'),
      p(
        'In India, UPI handles the everyday small-ticket payment at zero merchant fee, which caps how much of the domestic swipe economy a card network can tax. Visa’s India upside therefore sits in credit cards, cross-border travel and commercial payments — exactly the high-yield international line in the chart above.',
      ),
      {
        _type: 'dataPillars',
        _key: key(),
        unitEconomics:
          'Roughly 234 billion processed transactions in FY2024 against $35.9B of net revenue — about 15 cents of net revenue per transaction, with near-zero marginal cost to process one more.',
        revenueVsProfit:
          'Net revenue grew from about $23B (FY2019) to $35.9B (FY2024) while net income rose from about $12B to $19.7B. Profit has compounded in step with — and slightly faster than — revenue.',
        cashBurnVsProfitEngine:
          'There is no cash-burning segment. Cross-border volume is the profit engine; client incentives are the main deliberate “spend” to defend share.',
        competitorMargins:
          'Net margin ≈ 55% for Visa versus ≈ 46% for Mastercard and ≈ 13% for PayPal, which carries more of the transaction cost and risk itself.',
        financialTakeaway:
          'Visa is a toll road with pricing power. The risk is not cost — it is regulation and real-time rails like UPI that route volume around the toll booth.',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────── 2 · Amazon
  {
    title: 'AWS Is Amazon’s Bank: How Cloud Profits Fund the Retail Empire',
    slug: 'aws-is-amazons-bank-how-cloud-profits-fund-the-retail-empire',
    publishedAt: '2026-12-05T06:30:00.000Z',
    pillar: 'Corporate Strategy',
    featured: false,
    keyMetricBadge: '$39.8B / ₹3,34,320 Cr',
    readTime: '8 min read',
    excerpt:
      'AWS brought in 17% of Amazon’s sales but 58% of its operating profit. That cash is what lets Amazon pour $77.7B a year into warehouses, chips and data centres.',
    body: [
      p(
        'Amazon reports three segments. Two of them sell things to shoppers. The third rents computers to companies — and that third segment, AWS, generated ',
        b('$39.8B of the group’s $68.6B operating income'),
        ' in 2024.',
      ),
      metric('AWS Operating Income, 2024', '$39.8B', '₹3,34,320 Cr', '37% operating margin', 'up'),
      h2('Two businesses wearing one logo'),
      p(
        'North America retail earned $25.0B on $387.5B of sales — a margin of about 6.5%. International earned just $3.8B on $142.9B. AWS earned $39.8B on only $107.6B. Measured by profit, Amazon is a cloud company with a very large shop attached.',
      ),
      {
        _type: 'cashFlowBreakdown',
        _key: key(),
        title: 'From operating profit to free cash flow',
        period: 'Calendar 2024',
        inflows: [
          line('Operating income — AWS', '$39.8B', '₹3,34,320 Cr', 39.8),
          line('Operating income — North America', '$25.0B', '₹2,10,000 Cr', 25.0),
          line('Operating income — International', '$3.8B', '₹31,920 Cr', 3.8),
          line('D&A, SBC, working capital & taxes (net)', '$47.3B', '₹3,97,320 Cr', 47.3),
        ],
        outflows: [line('Capex, net of proceeds & incentives', '$77.7B', '₹6,52,680 Cr', 77.7)],
        netLabel: 'Free cash flow',
        netUsd: '$38.2B',
        netInr: '₹3,20,880 Cr',
        source: 'Amazon.com Inc. Form 10-K, 2024 · rounded',
      },
      h2('The capex treadmill'),
      p(
        'Operating cash flow of $115.9B sounds enormous until you see the capital bill. Most of the $77.7B went into AWS data centres and custom silicon for AI workloads, plus fulfilment capacity. AWS, in other words, funds its own expansion and still has cash left over for retail.',
      ),
      quote('Retail gives Amazon scale. AWS gives Amazon the cash to keep buying scale.'),
      h2('The India angle'),
      p(
        'Amazon has committed multi-billion-dollar AWS investments in Indian data-centre regions. For Indian enterprises moving to the cloud, that spend is the supply side of the same flywheel: local capacity → lower latency → more workloads → more AWS profit.',
      ),
      {
        _type: 'dataPillars',
        _key: key(),
        unitEconomics:
          'Each dollar of AWS revenue produced about 37 cents of operating profit in 2024, versus about 6.5 cents per dollar of North American retail sales.',
        revenueVsProfit:
          'Group net sales went from $280.5B (2019) to $638.0B (2024); net income from $11.6B to $59.2B. AWS operating income more than quadrupled over the same five years.',
        cashBurnVsProfitEngine:
          'International retail is the thinnest-margin segment. AWS and advertising ($56.2B of 2024 revenue) are the profit engines that subsidise retail pricing and logistics.',
        competitorMargins:
          'Cloud operating margins: AWS ≈ 37%, Microsoft Intelligent Cloud ≈ 43%, Google Cloud ≈ 14% in their latest full years.',
        financialTakeaway:
          'Value Amazon as a sum of parts. If AI capex fails to earn AWS-level returns, free cash flow — not revenue — is where the pain will show first.',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────── 3 · Apple
  {
    title: 'Reading Apple’s 10-K: The $96B Services Business Hiding Behind the iPhone',
    slug: 'reading-apples-10-k-the-96b-services-business-behind-the-iphone',
    publishedAt: '2026-12-02T06:30:00.000Z',
    pillar: 'Financial Statements',
    featured: false,
    keyMetricBadge: '$96.2B / ₹8,08,080 Cr',
    readTime: '10 min read',
    excerpt:
      'Services were a quarter of Apple’s revenue but nearly 40% of its gross profit. A walk through the income statement shows why the App Store matters more than the next iPhone.',
    body: [
      p(
        'Apple’s fiscal 2024 income statement opens with $391.0B of revenue. Most headlines stop at the iPhone’s $201.2B. The more important number is two lines down: ',
        b('Services gross margin of 73.9%'),
        ', against 37.2% for hardware.',
      ),
      metric('FY2024 Services Revenue', '$96.2B', '₹8,08,080 Cr', '+13% YoY', 'up'),
      metric('FY2024 Net Income', '$93.7B', '₹7,87,080 Cr', 'incl. one-time EU tax charge', 'neutral'),
      h2('Start at the top line'),
      p(
        'Products (iPhone, Mac, iPad, Wearables) brought in $294.9B and Services $96.2B. But gross profit — what is left after the cost of making the thing — was about $109.6B from products and $71.1B from services. A quarter of the revenue delivers nearly 40% of the gross profit.',
      ),
      {
        _type: 'cashFlowBreakdown',
        _key: key(),
        title: 'Apple’s income statement as a flow',
        period: 'FY2024 (year to Sep 2024)',
        inflows: [
          line('iPhone', '$201.2B', '₹16,90,080 Cr', 201.2),
          line('Services', '$96.2B', '₹8,08,080 Cr', 96.2),
          line('Wearables, Home & Accessories', '$37.0B', '₹3,10,800 Cr', 37.0),
          line('Mac', '$30.0B', '₹2,52,000 Cr', 30.0),
          line('iPad', '$26.7B', '₹2,24,280 Cr', 26.7),
        ],
        outflows: [
          line('Cost of sales', '$210.3B', '₹17,66,520 Cr', 210.3),
          line('Research & development', '$31.4B', '₹2,63,760 Cr', 31.4),
          line('Selling, general & admin', '$26.1B', '₹2,19,240 Cr', 26.1),
          line('Income tax (net of other income)', '$29.4B', '₹2,46,960 Cr', 29.4),
        ],
        netLabel: 'Net income',
        netUsd: '$93.7B',
        netInr: '₹7,87,080 Cr',
        source: 'Apple Inc. Form 10-K, FY2024 · rounded',
      },
      h2('What the operating line tells you'),
      p(
        'After $57.5B of operating expenses, Apple’s operating income was $123.2B — a 31.5% operating margin on a business that is still, by revenue, mostly hardware. The services mix is what keeps that margin rising even in years when unit sales are flat.',
      ),
      quote('The iPhone is the distribution. Services are the annuity.'),
      h2('Why India shows up in the filing'),
      p(
        'India is now one of Apple’s fastest-growing markets and a growing share of iPhone assembly. Every new iPhone owner in India is also a future App Store, iCloud and Apple Music subscriber — which is how a hardware sale becomes high-margin recurring revenue.',
      ),
      {
        _type: 'dataPillars',
        _key: key(),
        unitEconomics:
          'Every $1 of Services revenue kept about 74 cents of gross profit in FY2024; every $1 of product revenue kept about 37 cents.',
        revenueVsProfit:
          'Revenue rose from $260.2B (FY2019) to $391.0B (FY2024); net income from $55.3B to $93.7B — profit grew faster than revenue as the mix shifted to services.',
        cashBurnVsProfitEngine:
          'No segment burns cash. Hardware is the volume engine and customer-acquisition channel; Services is the margin engine.',
        competitorMargins:
          'Net margin: Apple ≈ 24%, Alphabet ≈ 29%, Microsoft ≈ 36% — Apple’s hardware cost base keeps it below pure-software peers.',
        financialTakeaway:
          'Watch the Services share of gross profit, not iPhone units. Regulatory pressure on App Store fees is the single biggest risk to that line.',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────── 4 · TCS
  {
    title: 'Inside TCS: How India’s B2B Empire Converts Talent Into Cash',
    slug: 'inside-tcs-how-indias-b2b-empire-converts-talent-into-cash',
    publishedAt: '2026-11-28T06:30:00.000Z',
    pillar: 'B2B Empires',
    featured: false,
    keyMetricBadge: '$29.1B / ₹2,40,893 Cr',
    readTime: '8 min read',
    excerpt:
      'Six lakh employees, no factories, almost no debt and a 24.6% operating margin. TCS is what a pure people-business looks like when it runs at global scale.',
    body: [
      p(
        'Tata Consultancy Services earned ',
        b('₹2,40,893 Cr of revenue in FY2024'),
        ' — about $29.1B — while carrying almost no debt and few physical assets. Its raw material is people: just over six lakh of them.',
      ),
      metric('FY2024 Revenue', '$29.1B', '₹2,40,893 Cr', 'USD as reported', 'up'),
      metric('FY2024 Net Profit', '$5.5B', '₹45,908 Cr', '19.1% net margin', 'up'),
      h2('Rupee costs, dollar revenue'),
      p(
        'Roughly half of TCS’s revenue is billed in North America and another third in the UK and Europe, while most of its cost base is salaries paid in India. That currency spread is the structural reason Indian IT services margins sit well above many Western consulting peers.',
      ),
      {
        _type: 'cashFlowBreakdown',
        _key: key(),
        title: 'From client billings to profit',
        period: 'FY2024 (year to Mar 2024) · geography split approximate',
        inflows: [
          line('North America', '$14.6B', '₹1,21,400 Cr', 121.4),
          line('United Kingdom', '$4.8B', '₹40,200 Cr', 40.2),
          line('Continental Europe', '$4.4B', '₹36,900 Cr', 36.9),
          line('Rest of world', '$3.3B', '₹27,700 Cr', 27.7),
          line('India', '$1.8B', '₹14,700 Cr', 14.7),
        ],
        outflows: [
          line('Employee costs', '$16.9B', '₹1,40,100 Cr', 140.1),
          line('Other costs & D&A (net of other income)', '$4.7B', '₹39,000 Cr', 39.0),
          line('Income tax', '$1.9B', '₹15,900 Cr', 15.9),
        ],
        netLabel: 'Net profit',
        netUsd: '$5.5B',
        netInr: '₹45,908 Cr',
        source: 'TCS Annual Report FY2024 · rounded',
      },
      h2('The utilisation dial'),
      p(
        'In a people business, margin is decided by one ratio: how many of your employees are billing a client right now. A few points of utilisation move operating margin more than any pricing change. That is why hiring freezes appear in TCS results long before revenue slows.',
      ),
      quote('A B2B empire is built on contracts that renew quietly every year.'),
      {
        _type: 'dataPillars',
        _key: key(),
        unitEconomics:
          'Revenue per employee is about ₹40 lakh (~$48K) a year, and employee costs absorb roughly 58% of revenue.',
        revenueVsProfit:
          'Revenue grew from ₹1,46,463 Cr (FY2019) to ₹2,40,893 Cr (FY2024); net profit from ₹31,472 Cr to ₹45,908 Cr — steady compounding with margin held in a tight band.',
        cashBurnVsProfitEngine:
          'There is no cash-burn unit. Large multi-year deals from banks and insurers (BFSI) are the profit engine; new AI and cloud practices are the investment area.',
        competitorMargins:
          'Operating margin: TCS ≈ 24.6%, Infosys ≈ 20.7%, Accenture ≈ 15% (FY2024).',
        financialTakeaway:
          'TCS returns most of its free cash flow via dividends and buybacks. The risk to watch is pricing pressure as generative AI shrinks the hours clients are willing to pay for.',
      },
    ],
  },
]
