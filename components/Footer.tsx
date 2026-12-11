import Link from 'next/link'
import { Logo } from './Logo'
import { SocialIcon, SocialLinks } from './ui/SocialIcon'
import { site } from '@/lib/site'
import type { SiteSettings } from '@/lib/types'
import { PILLARS, sectionHref } from '@/lib/pillars'

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow font-sans text-subtle">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-[14px]">{children}</ul>
    </div>
  )
}

const linkCls = 'text-muted transition-colors hover:text-ink'

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-24 border-t border-line bg-card/60 dark:bg-[#08102A]">
      {/* Masthead strip */}
      <div className="container-site flex flex-col gap-6 border-b border-line py-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <Logo />
          <p className="mt-3 font-serif text-lg leading-snug text-muted">{settings.tagline}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <SocialLinks items={settings.socials} size={17} className="-ml-2 md:-mr-2 md:ml-0" />
          <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 text-sm text-ink underline decoration-line underline-offset-4 hover:decoration-gain">
            <SocialIcon name="Email" size={15} />
            {settings.email}
          </a>
        </div>
      </div>

      {/* Link columns */}
      <div className="container-site grid grid-cols-2 gap-x-6 gap-y-10 py-10 md:grid-cols-4">
        <Column title="Sections">
          <li><Link href="/" className={linkCls}>Latest</Link></li>
          {PILLARS.map((p) => (
            <li key={p}>
              <Link href={sectionHref(p)} className={linkCls}>{p}</Link>
            </li>
          ))}
        </Column>
        <Column title="Publication">
          <li><Link href="/about" className={linkCls}>About</Link></li>
          <li><a href={`mailto:${settings.email}`} className={linkCls}>Contact</a></li>
          <li>
            <a href="/feed.xml" className={`${linkCls} inline-flex items-center gap-1.5`}>
              <SocialIcon name="RSS" size={13} /> RSS feed
            </a>
          </li>
          <li><a href="/sitemap.xml" className={linkCls}>Sitemap</a></li>
        </Column>
        <Column title="Follow">
          {settings.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
                <SocialIcon name={s.label} size={14} /> {s.label}
              </a>
            </li>
          ))}
        </Column>
        <Column title="Legal">
          <li><Link href="/disclaimer" className={linkCls}>Disclaimer</Link></li>
          <li><Link href="/privacy" className={linkCls}>Privacy policy</Link></li>
        </Column>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-2 py-5 text-xs leading-relaxed text-subtle md:flex-row md:items-center md:justify-between md:gap-6">
          <p className="shrink-0">© {year} {site.name}. All rights reserved.</p>
          <p className="md:text-right">
            Educational analysis, not investment advice. Figures rounded from public filings; ₹ amounts use the exchange rate stated in each article.
          </p>
        </div>
      </div>
    </footer>
  )
}
