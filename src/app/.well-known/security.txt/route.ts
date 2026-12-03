import { getHomeContent } from '@/lib/content'
import { getSiteUrl } from '@/lib/site'

export const revalidate = 86400

/** RFC 9116 security contact. Expires rolls forward a year at a time, so it never lapses. */
export async function GET() {
  const [{ settings }, base] = await Promise.all([getHomeContent(), getSiteUrl()])
  if (!settings.email) return new Response('Not found', { status: 404 })
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()
  const body = [
    `Contact: mailto:${settings.email}`,
    `Expires: ${expires}`,
    'Preferred-Languages: en',
    `Canonical: ${base}/.well-known/security.txt`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
