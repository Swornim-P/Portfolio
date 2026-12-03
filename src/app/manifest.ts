import type { MetadataRoute } from 'next'
import { getHomeContent } from '@/lib/content'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getHomeContent()
  return {
    name: settings.seoTitle ?? settings.siteName,
    short_name: settings.siteName,
    description: settings.seoDescription,
    start_url: '/',
    display: 'browser',
    background_color: 'white',
    theme_color: 'white',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
