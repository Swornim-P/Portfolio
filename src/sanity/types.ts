import type { PortableTextBlock } from '@portabletext/react'
import type { SectionSetting } from '@/lib/sections'

export type SanityImage = { asset?: { _ref: string }; alt?: string; url?: string }
export type Link = { label: string; url: string }

/** Every piece of UI text that is not a document field. Editable in Sanity (siteSettings.labels). */
export type Labels = {
  skipLink: string
  navHome: string
  navAbout: string
  navStory: string
  navServices: string
  navWork: string
  navSkills: string
  navExperience: string
  navEducation: string
  educationEyebrow: string
  navBlog: string
  navContact: string
  testimonialEyebrow: string
  testimonialTitle: string
  blogEyebrow: string
  blogTitle: string
  closeLabel: string
  heroCta: string
  aboutEyebrow: string
  aboutTitle: string
  storyEyebrow: string
  storyTitle: string
  downloadCv: string
  cvModalTitle: string
  cvModalText: string
  cvEmail: string
  cvSend: string
  cvSuccess: string
  factLocation: string
  factEmail: string
  factPhone: string
  servicesEyebrow: string
  servicesTitle: string
  experienceEyebrow: string
  experienceTitle: string
  experienceIntro: string
  educationTitle: string
  downloadResume: string
  workEyebrow: string
  workTitle: string
  viewProject: string
  visitProject: string
  roleLabel: string
  outcomeLabel: string
  skillsEyebrow: string
  skillsTitle: string
  contactEyebrow: string
  contactTitle: string
  contactFormTitle: string
  contactFormText: string
  formName: string
  formEmail: string
  formMessage: string
  formSend: string
  formSending: string
  formSuccess: string
  formError: string
  formVerify: string
  errName: string
  errEmail: string
  errMessage: string
  emailFallback: string
  copyright: string
  problemTitle: string
  builtTitle: string
  testingTitle: string
  resultTitle: string
  backHome: string
  footerExplore: string
  footerConnect: string
  footerElsewhere: string
  footerCompany: string
  footerLegacy: string
  footerBackToTop: string
  navResearch: string
  researchEyebrow: string
  researchTitle: string
  researchIntro: string
  viewResearch: string
  statusOngoing: string
  statusCompleted: string
  statusPlanned: string
  researchQuestionTitle: string
  researchApproachTitle: string
  researchFindingsTitle: string
  researchLinkLabel: string
  researchRepoLabel: string
}

export type SiteSettings = {
  siteName: string
  email: string
  phone?: string
  location?: string
  siteUrl?: string
  socials: Link[]
  seoTitle?: string
  seoDescription?: string
  shareImage?: SanityImage
  footerBlurb?: string
  companyName?: string
  companyUrl?: string
  legacyUrl?: string
  labels: Labels
  sections?: SectionSetting[]
}
export type Hero = {
  titleLead: string
  name: string
  role: string
  pitch: string
  status?: string
  stats?: { _key?: string; number: string; label: string }[]
  image?: SanityImage
}
export type Highlight = { _key?: string; number: string; label: string; text: string }
export type About = {
  facts?: { _key?: string; label: string; value: string }[]
  heading?: string
  designation?: string
  body?: PortableTextBlock[]
  text?: string
  quote?: string
  story?: PortableTextBlock[]
  journey?: { title?: string; text?: string; points?: string[] }
  highlights?: Highlight[]
  photo?: SanityImage
}
export type Service = {
  _id: string
  title: string
  tagline?: string
  description: string
  image?: SanityImage
}
export type Project = {
  _id: string
  _updatedAt?: string
  title: string
  slug: string
  category?: string
  summary: string
  role?: string
  stack?: string[]
  outcome?: string
  link?: string
  image?: SanityImage
  problem?: PortableTextBlock[]
  built?: PortableTextBlock[]
  testing?: PortableTextBlock[]
  result?: PortableTextBlock[]
  seoTitle?: string
  seoDescription?: string
}
export type SkillGroup = { _id: string; title: string; skills: string[] }
export type Experience = {
  _id: string
  role: string
  organization: string
  period: string
  description?: string
}
export type Education = { _id: string; degree: string; institution: string; period: string }

export type Testimonial = {
  _id: string
  name: string
  designation?: string
  quote: string
  photo?: SanityImage
}
export type ResearchStatus = 'ongoing' | 'completed' | 'planned'
export type Research = {
  _id: string
  _updatedAt?: string
  title: string
  slug: string
  kind?: string
  status?: ResearchStatus
  period?: string
  summary: string
  question?: string
  tags?: string[]
  link?: string
  repo?: string
  image?: SanityImage
  approach?: PortableTextBlock[]
  findings?: PortableTextBlock[]
  seoTitle?: string
  seoDescription?: string
}
export type Brand = { _id: string; name: string; logo?: SanityImage }
export type Post = {
  _id: string
  title: string
  date?: string
  image?: SanityImage
  body?: PortableTextBlock[]
  text?: string[]
  source?: 'own' | 'external'
  externalUrl?: string
  excerpt?: string
  externalImage?: string
}

export type HomeContent = {
  settings: SiteSettings
  hero: Hero
  about: About
  services: Service[]
  projects: Project[]
  research: Research[]
  skills: SkillGroup[]
  experience: Experience[]
  education: Education[]
  testimonials: Testimonial[]
  brands: Brand[]
  posts: Post[]
}
