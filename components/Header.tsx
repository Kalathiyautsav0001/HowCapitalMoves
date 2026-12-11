import { Logo } from './Logo'
import { CategoryNav } from './CategoryNav'
import { MobileMenu } from './MobileMenu'
import { SearchModal } from './SearchModal'
import { ThemeToggle } from './ThemeToggle'
import { TodayDate } from './TodayDate'
import { SocialLinks } from './ui/SocialIcon'
import type { SiteSettings } from '@/lib/types'
import { getUsdInr } from '@/lib/fx'

/** Thin edition strip above the masthead (scrolls away; only the main bar is sticky). */
export async function TopBar({ settings }: { settings: SiteSettings }) {
  const fx = await getUsdInr()
  return (
    <div className="hidden border-b border-line bg-card/50 md:block dark:bg-[#08102A]">
      <div className="container-site flex h-10 items-center justify-between text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
        <ul className="flex items-center divide-x divide-line">
          <li className="pr-4">
            <TodayDate className="text-ink/80" />
          </li>
          <li className="px-4">Global &amp; India Edition</li>
          <li className="hidden items-center gap-2 pl-4 lg:flex" title={fx.live ? `Daily USD/INR market rate${fx.date ? `, ${fx.date}` : ''}. Updated automatically.` : 'Approximate rate'}>
            <span className={`h-1.5 w-1.5 rounded-full ${fx.live ? 'animate-pulse bg-gain' : 'bg-subtle'}`} aria-hidden />
            <span>
              {fx.live ? 'Today' : 'Approx.'} <span className="tabular-nums text-ink/80">$1 = ₹{fx.rate.toFixed(2)}</span>
            </span>
          </li>
        </ul>
        <div className="flex items-center gap-3">
          <span className="hidden lg:inline">Follow</span>
          <SocialLinks items={settings.socials} size={13} className="-mr-2" />
        </div>
      </div>
    </div>
  )
}

export function Header({ settings }: { settings: SiteSettings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/80">
      <div className="container-site flex h-16 items-stretch gap-4">
        <div className="flex items-center">
          <Logo />
        </div>

        <div className="hidden flex-1 items-stretch gap-2 lg:flex">
          <span className="h-5 w-px self-center bg-line" aria-hidden />
          <CategoryNav />
        </div>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <SearchModal />
          <ThemeToggle />
          <div className="lg:hidden">
              <MobileMenu email={settings.email} socials={settings.socials} />
          </div>
        </div>
      </div>
    </header>
  )
}
