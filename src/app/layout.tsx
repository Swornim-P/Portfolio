import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import '@/styles/palettes.css'
import '@/styles/main.scss'
import ThemeLab from '@/components/ThemeLab'
import { getHomeContent } from '@/lib/content'
import { getSiteUrl } from '@/lib/site'
import { imageUrl } from '@/sanity/client'

const font = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

export const viewport: Viewport = { themeColor: '#ffffff' }

export async function generateMetadata(): Promise<Metadata> {
  const c = await getHomeContent()
  const { settings } = c
  const base = await getSiteUrl()
  const share = imageUrl(settings.shareImage, 1200)
  const ogImages = share
    ? [share]
    : [{ url: '/og', width: 1200, height: 630, alt: settings.siteName }]
  return {
    metadataBase: new URL(base),
    title: {
      default: settings.seoTitle ?? settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.seoDescription,
    applicationName: settings.siteName,
    authors: [{ name: settings.siteName, url: base }],
    creator: settings.siteName,
    publisher: settings.siteName,
    keywords: c.skills.flatMap((g) => g.skills ?? []).slice(0, 15),
    alternates: {
      canonical: '/',
      // Machine-readable copy of the whole site for AI agents
      types: { 'text/plain': [{ url: '/llms-full.txt', title: 'Full site text for AI agents' }] },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
    },
    openGraph: {
      title: settings.seoTitle ?? settings.siteName,
      description: settings.seoDescription,
      type: 'website',
      siteName: settings.siteName,
      url: base,
      locale: 'en_US',
      // Falls back to the generated opengraph-image when no share image is set
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seoTitle ?? settings.siteName,
      description: settings.seoDescription,
      images: ogImages,
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body className="fixed-header">
        {children}
        {process.env.NODE_ENV === 'development' && <ThemeLab />}
      </body>
    </html>
  )
}
