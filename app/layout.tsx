import type { Metadata, Viewport } from 'next'
import { Inter, Lora } from 'next/font/google'
import { ThemeProvider } from '@/components/ThemeProvider'
import { toShareImage } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const lora = Lora({ subsets: ['latin'], variable: '--font-lora', display: 'swap', weight: ['500', '600', '700'] })

export async function generateMetadata(): Promise<Metadata> {
  const { homeTitle, description, shareImage } = await getSettings()
  const images = { images: [shareImage ? { url: toShareImage(shareImage), width: 1200, height: 630, alt: site.name } : { url: '/og.png', width: 1200, height: 630, alt: site.name }] }
  return {
    metadataBase: new URL(site.url),
    title: { default: homeTitle, template: `%s · ${site.name}` },
    description,
    applicationName: site.name,
    alternates: { canonical: '/', types: { 'application/rss+xml': '/feed.xml' } },
    openGraph: { type: 'website', siteName: site.name, title: site.name, description, url: site.url, locale: 'en_US', ...images },
    twitter: { card: 'summary_large_image', site: site.handle, creator: site.handle, ...images },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    // Google Search Console ownership check. Keep it, or the site loses its verified status.
    verification: { google: 'RJbcVq9ZDd-Hfc-Mg0dVTc2nkryroqNJyE6xX58hohc' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F5F0' },
    { media: '(prefers-color-scheme: dark)', color: '#0B132B' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
