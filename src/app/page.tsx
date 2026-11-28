import ContactSection from '@/components/ContactSection'
import {
  AboutSection,
  EducationSection,
  ExperienceSection,
  Footer,
  HeroSection,
  ServicesSection,
  SkillsSection,
  WorkSection,
} from '@/components/HomeSections'
import { BlogSection, TestimonialsSection } from '@/components/MoreSections'
import Sidebar, { type NavItem } from '@/components/Sidebar'
import { getHomeContent, safeUrl } from '@/lib/content'

export const revalidate = 3600

export default async function Home() {
  const c = await getHomeContent()
  const L = c.settings.labels
  const hasAbout = !!(c.about.body?.length || c.about.text || c.about.photo || c.about.quote)
  const nav: (NavItem | false)[] = [
    { id: 'home', label: L.navHome },
    hasAbout && { id: 'about', label: L.navAbout },
    c.services.length > 0 && { id: 'services', label: L.navServices },
    c.projects.length > 0 && { id: 'work', label: L.navWork },
    c.skills.length > 0 && { id: 'skills', label: L.navSkills },
    c.experience.length > 0 && { id: 'experience', label: L.navExperience },
    c.education.length > 0 && { id: 'education', label: L.navEducation },
    c.posts.length > 0 && { id: 'blog', label: L.navBlog },
    { id: 'contact', label: L.navContact },
  ]
  const socials = c.settings.socials.flatMap((s) => {
    const url = safeUrl(s.url)
    return url ? [{ label: s.label, url }] : []
  })
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.settings.siteName,
    jobTitle: c.hero.role,
    sameAs: socials.map((s) => s.url),
  }
  return (
    <>
      <Sidebar
        brand={c.settings.siteName}
        skipLabel={L.skipLink}
        items={nav.filter((n): n is NavItem => !!n)}
        socials={socials}
      />
      <main id="main" className="wrapper">
        <HeroSection c={c} />
        <AboutSection c={c} />
        <ServicesSection c={c} />
        <WorkSection c={c} />
        <SkillsSection c={c} />
        <ExperienceSection c={c} />
        <EducationSection c={c} />
        <TestimonialsSection c={c} />
        <BlogSection c={c} />
        <ContactSection c={c} />
        <Footer settings={c.settings} />
      </main>
      <script
        type="application/ld+json"
        // JSON-LD built from our own data; "<" escaped to prevent script breakout
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
    </>
  )
}


