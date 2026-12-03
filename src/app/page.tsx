import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import ContactSection from '@/components/ContactSection'
import {
  AboutSection,
  EducationSection,
  ExperienceSection,
  HeroSection,
  ResearchSection,
  ServicesSection,
  SkillsSection,
  StorySection,
  WorkSection,
} from '@/components/HomeSections'
import Footer from '@/components/Footer'
import { BlogSection, TestimonialsSection } from '@/components/MoreSections'
import Sidebar, { type NavItem } from '@/components/Sidebar'
import JsonLd from '@/components/JsonLd'
import { getHomeContent, getLastUpdated, safeUrl } from '@/lib/content'
import { homeGraph } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'
import { resolveSections, type SectionKey } from '@/lib/sections'

export const revalidate = 3600

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function Home() {
  const c = await getHomeContent()
  const L = c.settings.labels
  const hasAbout = !!(
    c.about.body?.length ||
    c.about.text ||
    c.about.photo ||
    c.about.quote ||
    c.about.highlights?.length
  )

  // [has content, nav id, nav label, element] per section key
  const registry: Record<SectionKey, { show: boolean; nav?: NavItem; node: ReactNode }> = {
    hero: { show: true, nav: { id: 'home', label: L.navHome }, node: <HeroSection c={c} /> },
    about: {
      show: hasAbout,
      nav: { id: 'about', label: L.navAbout },
      node: <AboutSection c={c} />,
    },
    story: {
      show: !!c.about.story?.length,
      nav: { id: 'story', label: L.navStory },
      node: <StorySection c={c} />,
    },
    services: {
      show: c.services.length > 0,
      nav: { id: 'services', label: L.navServices },
      node: <ServicesSection c={c} />,
    },
    work: {
      show: c.projects.length > 0,
      nav: { id: 'work', label: L.navWork },
      node: <WorkSection c={c} />,
    },
    research: {
      show: c.research.length > 0,
      nav: { id: 'research', label: L.navResearch },
      node: <ResearchSection c={c} />,
    },
    skills: {
      show: c.skills.length > 0,
      nav: { id: 'skills', label: L.navSkills },
      node: <SkillsSection c={c} />,
    },
    experience: {
      show: c.experience.length > 0,
      nav: { id: 'experience', label: L.navExperience },
      node: <ExperienceSection c={c} />,
    },
    education: {
      show: c.education.length > 0,
      nav: { id: 'education', label: L.navEducation },
      node: <EducationSection c={c} />,
    },
    testimonials: {
      show: c.testimonials.length + c.brands.length > 0,
      node: <TestimonialsSection c={c} />,
    },
    blog: {
      show: c.posts.length > 0,
      nav: { id: 'blog', label: L.navBlog },
      node: <BlogSection c={c} />,
    },
    contact: {
      show: true,
      nav: { id: 'contact', label: L.navContact },
      node: <ContactSection c={c} />,
    },
  }

  const order = resolveSections(c.settings.sections).filter((k) => registry[k].show)
  const nav = order.flatMap((k) => (registry[k].nav ? [registry[k].nav as NavItem] : []))

  const socials = c.settings.socials.flatMap((s) => {
    const url = safeUrl(s.url)
    return url ? [{ label: s.label, url }] : []
  })
  const [base, updated] = await Promise.all([getSiteUrl(), getLastUpdated()])
  return (
    <>
      <Sidebar brand={c.settings.siteName} skipLabel={L.skipLink} items={nav} socials={socials} />
      <div className="wrapper">
        <main id="main">
          {order.map((k) => (
            <div key={k}>{registry[k].node}</div>
          ))}
        </main>
        <Footer content={c} items={nav} />
      </div>
      <JsonLd data={homeGraph(c, base, updated)} />
    </>
  )
}
