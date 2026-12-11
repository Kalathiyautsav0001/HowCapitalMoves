import type { Metadata } from 'next'
import Link from 'next/link'
import { StaticPage } from '@/components/StaticPage'
import { PILLARS, sectionHref } from '@/lib/pillars'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'About',
    description: 'Who is behind How Capital Moves, how every figure is sourced from annual reports and filings, and what each section covers.',
    alternates: { canonical: '/about' },
  }
}

export default async function AboutPage() {
  const settings = await getSettings()
  return (
    <StaticPage eyebrow="About" title="About How Capital Moves" lead={settings.description}>
      <p>
        Every breakdown on {site.name} starts from primary sources: annual reports, 10-K and 20-F filings, investor presentations and
        regulatory disclosures. We trace how cash enters a business, where it leaks out, and what is left for shareholders, and we put
        every important figure in both <strong>US dollars</strong> and <strong>Indian rupees</strong>.
      </p>

      <h2>What we cover</h2>
      <ul>
        {PILLARS.map((p) => (
          <li key={p}>
            <Link href={sectionHref(p)}>{p}</Link>
          </li>
        ))}
      </ul>

      <h2>The 5 Data Pillars</h2>
      <p>Each article closes with the same five-part summary, so you can compare any two companies side by side:</p>
      <ol>
        <li>Unit economics</li>
        <li>Five-year revenue vs. profit</li>
        <li>Cash burn vs. profit engine</li>
        <li>Competitor margin comparison</li>
        <li>Financial takeaway</li>
      </ol>

      <h2>Contact</h2>
      <p>
        Corrections, tips and business enquiries: <a href={`mailto:${settings.email}`}>{settings.email}</a>.
      </p>

      <h2>Follow along</h2>
      <ul>
        {settings.socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          </li>
        ))}
      </ul>
    </StaticPage>
  )
}
