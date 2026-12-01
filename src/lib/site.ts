import { cache } from 'react'
import { getHomeContent } from '@/lib/content'

/**
 * The one place the public site URL is decided, so canonical tags, Open Graph, the sitemap and
 * robots.txt can never disagree. Order: env var, Sanity "Site URL", Vercel production domain, localhost (dev only).
 */
export const getSiteUrl = cache(async (): Promise<string> => {
  const { settings } = await getHomeContent()
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    (vercel ? `https://${vercel}` : '') ||
    'http://localhost:3000'
  try {
    return new URL(candidate).origin
  } catch {
    return 'http://localhost:3000'
  }
})
