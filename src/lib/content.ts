import { cache } from 'react'
import { sanityFetch } from '@/sanity/client'
import * as q from '@/sanity/queries'
import type { HomeContent, Project } from '@/sanity/types'
import { fallback, fallbackLabels } from './fallback'
import { demo } from './demo'

/** Drop null/empty-string values so fallbacks fill the gaps. */
function clean<T extends object>(obj: T | null | undefined): Partial<T> {
  if (!obj) return {}
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== ''),
  ) as Partial<T>
}

export const getHomeContent = cache(async (): Promise<HomeContent> => {
  const [settings, hero, about, services, projects, skills, experience, education, testimonials, brands, posts] =
    await Promise.all([
      sanityFetch<HomeContent['settings']>(q.settingsQuery),
      sanityFetch<HomeContent['hero']>(q.heroQuery),
      sanityFetch<HomeContent['about']>(q.aboutQuery),
      sanityFetch<HomeContent['services']>(q.servicesQuery),
      sanityFetch<HomeContent['projects']>(q.projectsQuery),
      sanityFetch<HomeContent['skills']>(q.skillsQuery),
      sanityFetch<HomeContent['experience']>(q.experienceQuery),
      sanityFetch<HomeContent['education']>(q.educationQuery),
      sanityFetch<HomeContent['testimonials']>(q.testimonialsQuery),
      sanityFetch<HomeContent['brands']>(q.brandsQuery),
      sanityFetch<HomeContent['posts']>(q.postsQuery),
    ])
  // Sanity not connected or unreachable: show the template placeholder layout.
  if (!settings && !hero && !about) return demo
  return {
    settings: {
      ...fallback.settings,
      ...clean(settings),
      socials: settings?.socials ?? [],
      labels: { ...fallbackLabels, ...clean(settings?.labels) },
    },
    hero: { ...fallback.hero, ...clean(hero) },
    about: { ...fallback.about, ...clean(about) },
    services: services ?? [],
    projects: projects ?? [],
    skills: skills ?? [],
    experience: experience ?? [],
    education: education ?? [],
    testimonials: testimonials ?? [],
    brands: brands ?? [],
    posts: posts ?? [],
  }
})

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const p = await sanityFetch<Project>(q.projectQuery, { slug })
  if (p) return p
  return !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ? (demo.projects.find((d) => d.slug === slug) ?? null) : null
})

export async function getProjectSlugs(): Promise<string[]> {
  const rows = await sanityFetch<{ slug: string }[]>(q.projectSlugsQuery)
  return (rows ?? []).map((r) => r.slug)
}

/** Allow only http(s), mailto links and site-relative paths from CMS data. */
export function safeUrl(url?: string): string | undefined {
  if (!url) return undefined
  return /^(https?:\/\/|mailto:|\/(?!\/))/i.test(url) ? url : undefined
}

