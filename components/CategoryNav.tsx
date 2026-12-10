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
      <ul className="flex h-full items-stretch gap-1">
        {OPTIONS.map((opt) => {
          const isActive = active === opt
          return (
            <li key={opt} className="flex">
              <Link
                href={hrefFor(opt)}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center whitespace-nowrap px-2.5 text-[14px] xl:px-3.5 font-medium transition-colors after:absolute after:inset-x-2.5 xl:after:inset-x-3.5 after:bottom-0 after:h-[2px] after:rounded-full after:transition-colors ${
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
