import { NextResponse, type NextRequest } from 'next/server'

/**
 * Optional second lock on the private Studio. When STUDIO_BASIC_AUTH
 * ("user:password") is set, /studio requires HTTP Basic Auth *before*
 * Sanity's own login. Public pages are never touched.
 */
export function proxy(req: NextRequest) {
  const creds = process.env.STUDIO_BASIC_AUTH
  if (!creds) return NextResponse.next()

  const header = req.headers.get('authorization') ?? ''
  const [scheme, encoded] = header.split(' ')
  if (scheme === 'Basic' && encoded) {
    try {
      if (atob(encoded) === creds) return NextResponse.next()
    } catch {
      /* fall through */
    }
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Studio", charset="UTF-8"', 'X-Robots-Tag': 'noindex' },
  })
}

export const config = { matcher: ['/studio/:path*'] }
