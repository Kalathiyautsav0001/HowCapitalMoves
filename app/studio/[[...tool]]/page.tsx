import { isSanityConfigured } from '@/sanity/env'
import { Studio } from './Studio'

// The Studio is a client-side app; ship it as a static shell.
export const dynamic = 'force-static'
export { metadata, viewport } from 'next-sanity/studio'

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 560, margin: '15vh auto', padding: '0 24px', lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 22 }}>Studio not connected</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and <code>NEXT_PUBLIC_SANITY_DATASET</code> in <code>.env.local</code>, then
          restart the dev server. See README → “Connect Sanity”.
        </p>
      </main>
    )
  }
  return <Studio />
}
