type Name = 'YouTube' | 'X' | 'LinkedIn' | 'Instagram' | 'Reddit' | 'Email' | 'RSS'

export function SocialIcon({ name, size = 16 }: { name: Name | string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true } as const
  switch (name) {
    case 'YouTube':
      return (
        <svg {...common} fill="currentColor">
          <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9l5.8 3.1-5.8 3.1Z" />
        </svg>
      )
    case 'X':
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.8 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.6-5.9 6.6H1.4l7.7-8.8L1 2.5h6.8l4.7 6.1 5.3-6.1Zm-1.2 17.1h1.8L7.1 4.3H5.2l11.4 15.3Z" />
        </svg>
      )
    case 'LinkedIn':
      return (
        <svg {...common} fill="currentColor">
          <path d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2ZM8 19H5V9.5h3V19ZM6.5 8.2a1.7 1.7 0 1 1 0-3.5 1.7 1.7 0 0 1 0 3.5ZM19 19h-3v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V19h-3V9.5h2.9v1.3a3.2 3.2 0 0 1 2.8-1.6c3 0 3.6 2 3.6 4.6V19Z" />
        </svg>
      )
    case 'Instagram':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" />
        </svg>
      )
    case 'Reddit':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="14.2" rx="8" ry="6" />
          <path d="M12 8.2 13.2 3.6l4 .9" />
          <circle cx="18.7" cy="4.8" r="1.5" />
          <path d="M5.6 10.2a2.2 2.2 0 1 0-2 3.6M18.4 10.2a2.2 2.2 0 1 1 2 3.6" />
          <circle cx="9.1" cy="13.2" r="0.8" fill="currentColor" />
          <circle cx="14.9" cy="13.2" r="0.8" fill="currentColor" />
          <path d="M9.2 16.6c1.6 1.1 4 1.1 5.6 0" />
        </svg>
      )
    case 'Email':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="m3 6.5 9 6.5 9-6.5" />
        </svg>
      )
    case 'RSS':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" />
          <circle cx="5" cy="19" r="1" fill="currentColor" />
        </svg>
      )
    default:
      return null
  }
}

export function SocialLinks({ items, size = 15, className = '' }: { items: ReadonlyArray<{ label: string; href: string }>; size?: number; className?: string }) {
  return (
    <ul className={`flex items-center gap-1 ${className}`}>
      {items.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} — How Capital Moves`}
            title={s.label}
            className="grid h-8 w-8 place-items-center rounded-full text-subtle transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <SocialIcon name={s.label} size={size} />
          </a>
        </li>
      ))}
    </ul>
  )
}
