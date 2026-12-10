import { draftMode } from 'next/headers'
import { VisualEditing } from 'next-sanity/visual-editing'
import { Header, TopBar } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getSettings } from '@/lib/settings'

// Refresh otherwise-static pages daily so the footer's copyright year stays current.
export const revalidate = 86400

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, { isEnabled: isPreview }] = await Promise.all([getSettings(), draftMode()])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-card focus:px-3 focus:py-2 focus:text-sm">
        Skip to content
      </a>
      <TopBar settings={settings} />
      <Header settings={settings} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      {isPreview && (
        <>
          <p className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-[#0B132B] px-5 py-2.5 text-sm text-white shadow-2xl">
            Preview: includes unpublished changes
            {/* Plain link on purpose: next/link would prefetch it and exit preview. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/draft-mode/disable" className="font-medium text-[#00C805] underline underline-offset-4">Exit</a>
          </p>
          <VisualEditing />
        </>
      )}
    </>
  )
}
