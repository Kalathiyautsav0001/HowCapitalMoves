const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : dateFmt.format(d)
}

/** Accepts a bare ID or any common YouTube URL and returns the 11-char ID. */
export function parseYouTubeId(input?: string | null): string | null {
  if (!input) return null
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/)
  return m ? m[1] : null
}

/** ~200 words a minute at ~6 characters a word. */
export function formatReadTime(characters: number): string {
  return `${Math.max(1, Math.ceil(characters / 1200))} min read`
}
