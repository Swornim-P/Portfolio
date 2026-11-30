import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import '@/styles/palettes.css'
import '@/styles/main.scss'
import ThemeLab from '@/components/ThemeLab'
import { getHomeContent } from '@/lib/content'
import { imageUrl } from '@/sanity/client'

const font = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

export const viewport: Viewport = { themeColor: '#010736' }

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getHomeContent()
  const base = process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl || 'http://localhost:3000'
  const share = imageUrl(settings.shareImage, 1200)
  return {
    metadataBase: new URL(base),
    title: { default: settings.seoTitle ?? settings.siteName, template: `%s | ${settings.siteName}` },
    description: settings.seoDescription,
    alternates: { canonical: '/' },
    openGraph: {
      title: settings.seoTitle ?? settings.siteName,
      description: settings.seoDescription,
      type: 'website',
      images: share ? [share] : undefined,
    },
    twitter: { card: 'summary_large_image' },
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

