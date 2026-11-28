import type { MetadataRoute } from 'next'
import { getProjectSlugs } from '@/lib/content'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const slugs = await getProjectSlugs()
  return [
    { url: base, changeFrequency: 'monthly', priority: 1 },
    ...slugs.map((s) => ({ url: `${base}/projects/${s}`, changeFrequency: 'monthly' as const })),
  ]
}
