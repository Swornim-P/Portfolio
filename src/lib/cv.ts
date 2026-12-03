import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { sanityFetch } from '@/sanity/client'
import { cvFileQuery } from '@/sanity/queries'

export type CvFile = { filename: string; content: Buffer }

const MAX_BYTES = 8 * 1024 * 1024

/**
 * The CV is never served from a public URL. It is read on the server only, to attach to an email:
 * 1. the "CV (PDF)" file uploaded in Sanity Studio (siteSettings), then
 * 2. private/swornim-pangeni-cv.pdf (git-ignored, for local development).
 */
export async function loadCv(): Promise<CvFile | null> {
  const asset = await sanityFetch<{ url?: string; originalFilename?: string }>(cvFileQuery)
  if (asset?.url) {
    try {
      const url = new URL(asset.url)
      if (url.protocol === 'https:' && url.hostname === 'cdn.sanity.io') {
        const res = await fetch(url, { next: { revalidate: 3600 } })
        const buf = Buffer.from(await res.arrayBuffer())
        if (res.ok && buf.length > 0 && buf.length <= MAX_BYTES) {
          return { filename: asset.originalFilename || 'cv.pdf', content: buf }
        }
      }
    } catch (error) {
      console.error('CV fetch from Sanity failed', error)
    }
  }
  try {
    const file = 'swornim-pangeni-cv.pdf'
    return { filename: file, content: await readFile(path.join(process.cwd(), 'private', file)) }
  } catch {
    return null
  }
}
