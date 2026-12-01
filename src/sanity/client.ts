import { createClient } from 'next-sanity'
import imageUrlBuilder from '@sanity/image-url'
import { apiVersion, dataset, hasSanity, projectId } from './env'

const client = hasSanity
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: process.env.NODE_ENV === 'production',
      perspective: 'published',
    })
  : null

/** Fetch published content. Returns null on any failure so the UI can use fallbacks. */
export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = ['sanity'],
): Promise<T | null> {
  if (!client) return null
  try {
    return await client.fetch<T>(query, params, {
      next: { tags, revalidate: process.env.NODE_ENV === 'production' ? 3600 : 0 },
    })
  } catch (error) {
    console.error('Sanity fetch failed', error)
    return null
  }
}

const builder = client ? imageUrlBuilder(client) : null

export function imageUrl(source: unknown, width = 1200): string | null {
  if (source && typeof source === 'object' && 'url' in source && typeof source.url === 'string') {
    return source.url
  }
  if (!builder || !source) return null
  return builder
    .image(source as Parameters<typeof builder.image>[0])
    .width(width)
    .auto('format')
    .url()
}
