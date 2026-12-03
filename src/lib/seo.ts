import type { PortableTextBlock } from '@portabletext/react'
import { imageUrl } from '@/sanity/client'
import type { HomeContent, Project, Research } from '@/sanity/types'
import { safeUrl } from './content'

type Json = Record<string, unknown>

/** Plain text from Portable Text blocks, paragraphs separated by blank lines. */
export function blocksToText(blocks?: PortableTextBlock[] | null): string {
  return (blocks ?? [])
    .map((b) => {
      const children = (b as { children?: { text?: string }[] }).children
      const text = (children ?? []).map((c) => c.text ?? '').join('')
      return (b as { listItem?: string }).listItem ? `- ${text}` : text
    })
    .filter(Boolean)
    .join('\n\n')
}

export function joinBlocks(...parts: (PortableTextBlock[] | undefined)[]): string | undefined {
  return (
    parts
      .map((b) => blocksToText(b))
      .filter(Boolean)
      .join('\n\n') || undefined
  )
}

/** Drops empty values so the JSON-LD stays clean. */
function compact<T extends Json>(o: T): T {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => {
      if (v === undefined || v === null || v === '') return false
      return !(Array.isArray(v) && v.length === 0)
    }),
  ) as T
}

export const ids = (base: string) => ({
  person: `${base}/#person`,
  site: `${base}/#website`,
  page: `${base}/#webpage`,
})

function absolute(base: string, src: string | null): string | undefined {
  if (!src) return undefined
  return src.startsWith('http') ? src : `${base}${src}`
}

/** Home page: WebSite + ProfilePage + Person, linked by @id so crawlers and AI agents get one entity graph. */
export function homeGraph(c: HomeContent, base: string, updated?: string): Json {
  const { settings: s, hero, about } = c
  const id = ids(base)
  const socials = s.socials.flatMap((x) => {
    const u = safeUrl(x.url)
    return u && /^https?:/.test(u) ? [u] : []
  })
  const sameAs = [...socials, safeUrl(s.legacyUrl), safeUrl(s.companyUrl)].filter(
    (u): u is string => !!u,
  )
  const description = hero.pitch || s.seoDescription || hero.role
  const person = compact({
    '@type': 'Person',
    '@id': id.person,
    name: s.siteName,
    url: base,
    image: absolute(base, imageUrl(about.photo ?? hero.image, 800)),
    jobTitle: hero.role,
    description,
    email: s.email ? `mailto:${s.email}` : undefined,
    telephone: s.phone,
    homeLocation: s.location ? { '@type': 'Place', name: s.location } : undefined,
    sameAs,
    knowsAbout: c.skills.flatMap((g) => g.skills ?? []),
    alumniOf: c.education.map((e) => ({
      '@type': 'EducationalOrganization',
      name: e.institution,
    })),
    worksFor: c.experience
      .filter((e) => /present|onwards/i.test(e.period))
      .map((e) => ({ '@type': 'Organization', name: e.organization })),
    mainEntityOfPage: { '@id': id.page },
  })
  return {
    '@context': 'https://schema.org',
    '@graph': [
      compact({
        '@type': 'WebSite',
        '@id': id.site,
        url: base,
        name: s.siteName,
        description: s.seoDescription,
        inLanguage: 'en',
        publisher: { '@id': id.person },
      }),
      compact({
        '@type': 'ProfilePage',
        '@id': id.page,
        url: base,
        name: s.seoTitle ?? s.siteName,
        description: s.seoDescription,
        inLanguage: 'en',
        isPartOf: { '@id': id.site },
        about: { '@id': id.person },
        mainEntity: { '@id': id.person },
        dateModified: updated,
      }),
      person,
    ],
  }
}

function breadcrumbs(base: string, trail: { name: string; path: string }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${base}${t.path}`,
    })),
  }
}

/** Project case study page. */
export function projectGraph(p: Project, c: HomeContent, base: string): Json {
  const url = `${base}/projects/${p.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      compact({
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        url,
        name: p.title,
        headline: p.title,
        description: p.seoDescription ?? p.summary,
        image: absolute(base, imageUrl(p.image, 1200)),
        keywords: p.stack?.join(', '),
        genre: p.category,
        inLanguage: 'en',
        author: { '@id': ids(base).person },
        isPartOf: { '@id': ids(base).site },
        dateModified: p._updatedAt,
        text: joinBlocks(p.problem, p.built, p.testing, p.result),
      }),
      breadcrumbs(base, [
        { name: c.settings.labels.navHome, path: '/' },
        { name: c.settings.labels.navWork, path: '/#work' },
        { name: p.title, path: `/projects/${p.slug}` },
      ]),
    ],
  }
}

/** Research / study page. */
export function researchGraph(r: Research, c: HomeContent, base: string): Json {
  const url = `${base}/research/${r.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      compact({
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        url,
        name: r.title,
        headline: r.title,
        description: r.seoDescription ?? r.summary,
        abstract: r.summary,
        about: r.question,
        image: absolute(base, imageUrl(r.image, 1200)),
        keywords: r.tags?.join(', '),
        genre: r.kind,
        inLanguage: 'en',
        creativeWorkStatus: r.status,
        author: { '@id': ids(base).person },
        isPartOf: { '@id': ids(base).site },
        sameAs: [safeUrl(r.link), safeUrl(r.repo)].filter(Boolean),
        dateModified: r._updatedAt,
        text: joinBlocks(r.approach, r.findings),
      }),
      breadcrumbs(base, [
        { name: c.settings.labels.navHome, path: '/' },
        { name: c.settings.labels.navResearch, path: '/#research' },
        { name: r.title, path: `/research/${r.slug}` },
      ]),
    ],
  }
}
