import type { MetadataRoute } from 'next'
import { getLastUpdated } from '@/lib/content'
import { getSiteUrl } from '@/lib/site'
import { sanityFetch } from '@/sanity/client'
import { projectUpdatesQuery, researchSlugsQuery } from '@/sanity/queries'

// Rebuilt hourly, and immediately by the Sanity webhook (api/revalidate), so new pages appear on their own.
export const revalidate = 3600

type Row = { slug: string; updated?: string }
const date = (d?: string) => (d ? new Date(d) : undefined)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, updated, projects, research] = await Promise.all([
    getSiteUrl(),
    getLastUpdated(),
    sanityFetch<Row[]>(projectUpdatesQuery),
    sanityFetch<Row[]>(researchSlugsQuery),
  ])
  return [
    { url: base, lastModified: date(updated), changeFrequency: 'weekly', priority: 1 },
    ...(research ?? []).map((r) => ({
      url: `${base}/research/${r.slug}`,
      lastModified: date(r.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...(projects ?? []).map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: date(p.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}
