/** The "C" mark: a green ring around three rising bars. Same drawing as app/icon.svg and the X profile picture. */
export function LogoMark({ size = 26, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <path d="M50.4 16.6A24 24 0 1 0 50.4 47.4" fill="none" stroke="#00C805" strokeWidth="7.5" strokeLinecap="round" />
      <rect x="21" y="33" width="5.5" height="10" rx="1.4" className="fill-ink/35" />
      <rect x="29.25" y="27" width="5.5" height="16" rx="1.4" className="fill-ink/60" />
      <rect x="37.5" y="21" width="5.5" height="22" rx="1.4" fill="#00C805" />
    </svg>
  )
}
