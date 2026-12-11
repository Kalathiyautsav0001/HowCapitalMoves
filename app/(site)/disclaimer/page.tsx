import type { Metadata } from 'next'
import { StaticPage } from '@/components/StaticPage'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'How Capital Moves publishes educational analysis of company finances. Nothing here is investment, tax or legal advice.',
  alternates: { canonical: '/disclaimer' } }

export default async function DisclaimerPage() {
  const { email } = await getSettings()
  return (
    <StaticPage eyebrow="Legal" title="Disclaimer" lead="Educational analysis, not investment advice.">
      <p>
        {site.name} publishes analysis of public companies for educational and informational purposes only. Nothing on this website is
        a recommendation to buy, sell or hold any security, and nothing here is personalised financial, investment, tax or legal advice.
      </p>
      <h2>Figures and conversions</h2>
      <p>
        Numbers are taken from public filings and other sources we believe to be reliable, and are usually rounded. Indian rupee figures
        are converted from US dollars at the rate stated in each article, usually the rate when it was written (older articles use ₹84
        per $1). They will differ from figures reported in rupees at other exchange rates. The rate in the top bar is a daily market rate
        from public sources, shown for reference only. Charts, including cash-flow (Sankey) diagrams, simplify the underlying
        statements.
      </p>
      <h2>No guarantee</h2>
      <p>
        We work to keep every figure accurate but cannot guarantee it is complete or current. Companies restate results, and markets move.
        Check primary sources and consult a registered adviser before making financial decisions.
      </p>
      <h2>Corrections</h2>
      <p>
        Found an error? Email <a href={`mailto:${email}`}>{email}</a> and we will review it promptly.
      </p>
    </StaticPage>
  )
}
