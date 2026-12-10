'use client'

import { useEffect, useState } from 'react'

const TZ = 'Asia/Kolkata'
const labelFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: TZ })
const isoFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: TZ })

/** Today's date (IST). Rendered in the browser because pages are static and would freeze it at build time. */
export function TodayDate({ className = '' }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 60_000) // roll over at midnight on tabs left open
    return () => clearInterval(id)
  }, [])

  return (
    // Fixed minimum width so the strip doesn't shift when the date appears.
    <span className={`inline-block min-w-[225px] whitespace-nowrap ${className}`}>
      {now ? <time dateTime={isoFmt.format(now)}>{labelFmt.format(now)}</time> : '\u00A0'}
    </span>
  )
}
