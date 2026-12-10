'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ALL } from '@/lib/pillars'
import type { SiteSettings } from '@/lib/types'
import { NAV_OPTIONS, hrefFor, useActivePillar } from './CategoryNav'
import { SocialLinks } from './ui/SocialIcon'

export function MobileMenu({ email, socials }: Pick<SiteSettings, 'email' | 'socials'>) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const params = useSearchParams()
  const active = useActivePillar()

  // Close whenever the route or filter changes.
  useEffect(() => setOpen(false), [pathname, params])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
        </svg>
      </button>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-paper">
          <div className="container-site py-6">
            <p className="eyebrow mb-2 text-subtle">Sections</p>
            <ul className="divide-y divide-line border-y border-line">
              {NAV_OPTIONS.map((opt) => {
                const isActive = active === opt
                return (
                  <li key={opt}>
                    <Link
                      href={hrefFor(opt)}
                      scroll={false}
                      aria-current={isActive ? 'page' : undefined}
                      className="flex items-center justify-between py-3.5 font-serif text-xl font-semibold text-ink"
                    >
                      {opt === ALL ? 'Latest' : opt}
                      {isActive ? (
                        <span className="h-2 w-2 rounded-full bg-gain" aria-hidden />
                      ) : (
                        <span className="text-subtle" aria-hidden>→</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <ul className="mt-6 grid grid-cols-2 gap-y-2 text-sm">
              <li><Link href="/about" className="text-muted hover:text-ink">About</Link></li>
              <li><a href={`mailto:${email}`} className="text-muted hover:text-ink">Contact</a></li>
              <li><Link href="/disclaimer" className="text-muted hover:text-ink">Disclaimer</Link></li>
              <li><Link href="/privacy" className="text-muted hover:text-ink">Privacy</Link></li>
            </ul>

            <div className="mt-6 border-t border-line pt-4">
              <SocialLinks items={socials} size={17} className="-ml-2" />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
