export type ExternalMeta = {
  title?: string
  description?: string
  image?: string
  date?: string
}

/** Hostnames we are allowed to fetch from / show images from (env: EXTERNAL_BLOG_HOSTS=a.com,b.com). */
export function allowedHosts(): string[] {
  return (process.env.EXTERNAL_BLOG_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
}

function isAllowed(u: URL, hosts: string[]) {
  return (
    u.protocol === 'https:' &&
    !u.username &&
    !u.password &&
    hosts.includes(u.hostname.toLowerCase())
  )
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()

function metaContent(html: string, keys: string[]): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase()
    if (!key || !keys.includes(key)) continue
    const v = /content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i.exec(tag)
    const val = v?.[1] ?? v?.[2]
    if (val) return decode(val)
  }
}

function toDate(v?: string): string | undefined {
  if (!v) return undefined
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10)
}

/**
 * Read Open Graph metadata from an allow-listed https page.
 * Only hosts in EXTERNAL_BLOG_HOSTS are fetched (prevents SSRF); redirects stay on allow-listed hosts.
 */
export async function fetchExternalMeta(rawUrl: string): Promise<ExternalMeta | null> {
  const hosts = allowedHosts()
  try {
    let url = new URL(rawUrl)
    if (!isAllowed(url, hosts)) return null
    let res: Response | null = null
    for (let hop = 0; hop < 4; hop++) {
      res = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(5000),
        headers: { 'user-agent': 'PortfolioBot/1.0 (+link preview)', accept: 'text/html' },
        next: { revalidate: 86400 },
      })
      const loc = res.headers.get('location')
      if (res.status >= 300 && res.status < 400 && loc) {
        url = new URL(loc, url)
        if (!isAllowed(url, hosts)) return null
        continue
      }
      break
    }
    if (!res || !res.ok) return null
    if (!(res.headers.get('content-type') ?? '').includes('text/html')) return null
    const html = (await res.text()).slice(0, 400_000)

    let image = metaContent(html, ['og:image', 'twitter:image'])
    if (image) {
      try {
        const img = new URL(image, url)
        image = isAllowed(img, hosts) ? img.toString() : undefined
      } catch {
        image = undefined
      }
    }
    return {
      title:
        metaContent(html, ['og:title', 'twitter:title']) ??
        decode(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ?? '') ??
        undefined,
      description: metaContent(html, ['og:description', 'description', 'twitter:description']),
      image,
      date: toDate(
        metaContent(html, [
          'article:published_time',
          'og:article:published_time',
          'date',
          'datepublished',
        ]),
      ),
    }
  } catch {
    return null
  }
}
