import Link from 'next/link'
import { site } from '@/lib/site'
import { LogoMark } from './LogoMark'

/** Mark plus "HOW CAPITAL MOVES" wordmark, matching the X banner. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`} aria-label={`${site.name} — home`}>
      <LogoMark size={28} className="shrink-0 transition-transform duration-300 group-hover:-rotate-12" />
      <span className="whitespace-nowrap text-[15px] font-extrabold uppercase leading-none tracking-[0.02em] text-ink [font-feature-settings:normal] sm:text-[16px]">
        How <span className="text-gain-ink">Capital</span> Moves
      </span>
    </Link>
  )
}
