'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ALL, PILLARS, paramToPillar, pillarToParam, type PillarFilter } from '@/lib/pillars'

const OPTIONS: PillarFilter[] = [ALL, ...PILLARS]

export function useActivePillar(): PillarFilter | null {
  const pathname = usePathname()
  const params = useSearchParams()
  return pathname === '/' ? paramToPillar(params.get('pillar')) : null
}

export const hrefFor = (opt: PillarFilter) => {
  const param = pillarToParam(opt)
  return param ? `/?pillar=${param}` : '/'
}

/** Desktop section nav — text links with an emerald rule under the active section. */
export function CategoryNav() {
  const active = useActivePillar()
  return (
    <nav aria-label="Sections" className="h-full">
      {/* Tabular figures widen the spaces between words, so they are off here. */}
      <ul className="flex h-full items-stretch tracking-[-0.01em] [font-feature-settings:normal] [font-variant-numeric:normal]">
        {OPTIONS.map((opt) => {
          const isActive = active === opt
          return (
            <li key={opt} className="flex">
              <Link
                href={hrefFor(opt)}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center whitespace-nowrap px-[7px] text-[14px] font-medium transition-colors after:absolute after:inset-x-[7px] after:-bottom-px after:h-[2px] after:rounded-full after:transition-colors ${
                  isActive ? 'text-ink after:bg-gain' : 'text-muted after:bg-transparent hover:text-ink hover:after:bg-line'
                }`}
              >
                {opt === ALL ? 'Latest' : opt}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { OPTIONS as NAV_OPTIONS }
