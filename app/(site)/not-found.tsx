import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container-site flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow text-loss-ink">404</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold text-ink">This breakdown doesn’t exist.</h1>
      <p className="mt-2 text-muted">The link may be outdated, or the article was moved.</p>
      <Link href="/" className="mt-6 rounded-full border border-line bg-card px-4 py-2 text-sm text-ink hover:border-gain">
        Back to all breakdowns
      </Link>
    </div>
  )
}
