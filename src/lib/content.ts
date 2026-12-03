import { cache } from 'react'
import { sanityFetch } from '@/sanity/client'
import * as q from '@/sanity/queries'
import type { HomeContent, Project, Research } from '@/sanity/types'
import { fallback, fallbackLabels } from './fallback'
import { demo } from './demo'
import { fetchExternalMeta } from './external'

/** Drop null/empty-string values so fallbacks fill the gaps. */
function clean<T extends object>(obj: T | null | undefined): Partial<T> {
  if (!obj) return {}
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== ''),
  ) as Partial<T>
}

/** Fill linked posts from the target page; values typed in Sanity win. */
async function enrichPosts(posts: HomeContent['posts']): Promise<HomeContent['posts']> {
  const out = await Promise.all(
    posts.map(async (p) => {
      if (p.source !== 'external' || !p.externalUrl) return p
      const m = await fetchExternalMeta(p.externalUrl)
      return {
        ...p,
        title: p.title || m?.title || p.externalUrl,
        date: p.date || m?.date,
        excerpt: p.excerpt || m?.description,
        externalImage: m?.image,
      }
    }),
  )
  return out.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
}

export const getHomeContent = cache(async (): Promise<HomeContent> => {
  const [
    settings,
    hero,
    about,
    story,
    services,
    projects,
    research,
    skills,
    experience,
    education,
    testimonials,
    brands,
    posts,
  ] = await Promise.all([
    sanityFetch<HomeContent['settings']>(q.settingsQuery),
    sanityFetch<HomeContent['hero']>(q.heroQuery),
    sanityFetch<HomeContent['about']>(q.aboutQuery),
    sanityFetch<HomeContent['about']['story']>(q.storyQuery),
    sanityFetch<HomeContent['services']>(q.servicesQuery),
    sanityFetch<HomeContent['projects']>(q.projectsQuery),
    sanityFetch<HomeContent['research']>(q.researchQuery),
    sanityFetch<HomeContent['skills']>(q.skillsQuery),
    sanityFetch<HomeContent['experience']>(q.experienceQuery),
    sanityFetch<HomeContent['education']>(q.educationQuery),
    sanityFetch<HomeContent['testimonials']>(q.testimonialsQuery),
    sanityFetch<HomeContent['brands']>(q.brandsQuery),
    sanityFetch<HomeContent['posts']>(q.postsQuery),
  ])
  // Sanity not connected or unreachable: show the template placeholder layout.
  if (!settings && !hero && !about) return demo
  const heroMerged = { ...fallback.hero, ...clean(hero) }
  const siteName = settings?.siteName || fallback.settings.siteName
  const place = settings?.location || fallback.settings.location
  return {
    settings: {
      ...fallback.settings,
      // Search snippets: unless set in Studio, built from the name, role and place so they stay specific
      seoTitle: `${siteName} | ${heroMerged.role}`,
      seoDescription:
        heroMerged.pitch || `${siteName}: ${heroMerged.role}${place ? `, based in ${place}` : ''}.`,
      ...clean(settings),
      socials: settings?.socials ?? [],
      sections: settings?.sections ?? undefined,
      labels: { ...fallbackLabels, ...clean(settings?.labels) },
    },
    hero: heroMerged,
    about: { ...fallback.about, ...clean(about), story: story ?? undefined },
    services: services ?? [],
    projects: projects ?? [],
    research: (research ?? []).filter((r) => r.slug),
    skills: skills ?? [],
    experience: experience ?? [],
    education: education ?? [],
    testimonials: testimonials ?? [],
    brands: brands ?? [],
    posts: await enrichPosts(posts ?? []),
  }
})

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const p = await sanityFetch<Project>(q.projectQuery, { slug })
  if (p) return p
  return !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
    ? (demo.projects.find((d) => d.slug === slug) ?? null)
    : null
})

export const getResearch = cache(async (slug: string): Promise<Research | null> =>
  sanityFetch<Research>(q.researchOneQuery, { slug }),
)

export const getLastUpdated = cache(
  async (): Promise<string | undefined> =>
    (await sanityFetch<string>(q.lastUpdatedQuery)) ?? undefined,
)

export async function getProjectSlugs(): Promise<string[]> {
  const rows = await sanityFetch<{ slug: string }[]>(q.projectSlugsQuery)
  return (rows ?? []).map((r) => r.slug)
}

/** Allow only http(s), mailto links and site-relative paths from CMS data. */
export function safeUrl(url?: string): string | undefined {
  if (!url) return undefined
  return /^(https?:\/\/|mailto:|\/(?!\/))/i.test(url) ? url : undefined
}
