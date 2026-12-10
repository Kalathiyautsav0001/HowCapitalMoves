import Link from 'next/link'
import { site } from '@/lib/site'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`} aria-label={`${site.name} — home`}>
      <span className="relative inline-flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full rounded-full bg-gain opacity-30 group-hover:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-gain" />
      </span>
      <span className="whitespace-nowrap font-serif text-[18px] font-bold leading-none tracking-[-0.015em] text-ink sm:text-[19px]">
        {site.name}
      </span>
    </Link>
  )
}
