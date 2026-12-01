import type { MetadataRoute } from 'next'
import { getProjectSlugs } from '@/lib/content'
import { getSiteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await getSiteUrl()
  const slugs = await getProjectSlugs()
  return [
    { url: base, changeFrequency: 'monthly', priority: 1 },
    ...slugs.map((s) => ({ url: `${base}/projects/${s}`, changeFrequency: 'monthly' as const })),
  ]
}
