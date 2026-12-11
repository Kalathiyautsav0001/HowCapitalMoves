import type { Metadata } from 'next'
import { StaticPage } from '@/components/StaticPage'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Capital Moves does not ask for personal data and does not track you. Read what little the site and its hosting record.',
  alternates: { canonical: '/privacy' } }

export default async function PrivacyPage() {
  const { email } = await getSettings()
  return (
    <StaticPage eyebrow="Legal" title="Privacy policy" lead="Short version: we don’t ask you for anything, and we don’t track you.">
      <h2>What we collect</h2>
      <p>
        {site.name} has no accounts, sign-ups, comments or newsletter forms, so we do not ask for or store your name, email or any other
        personal details.
      </p>
      <h2>Your browser</h2>
      <p>
        If you switch between light and dark mode, that preference is saved in your own browser’s local storage so the site remembers it.
        It never leaves your device.
      </p>
      <h2>Embedded videos</h2>
      <p>
        Some articles include a companion YouTube video. The player is not loaded until you click it, and it uses YouTube’s
        privacy-enhanced (youtube-nocookie.com) domain. Once you press play, YouTube’s own privacy policy applies.
      </p>
      <h2>Hosting</h2>
      <p>
        Like any website, our hosting provider may keep standard server logs (such as IP address and pages requested) for security and
        reliability.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about privacy: <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </StaticPage>
  )
}
