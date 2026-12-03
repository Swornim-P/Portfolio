import type { HomeContent } from '@/sanity/types'
import { fallback } from './fallback'

const img = (name: string, alt = '') => ({ url: `/images/${name}`, alt })
const para =
  'Placeholder text from the template layout. Replace it in the Sanity Studio once your project is connected.'

/**
 * Template placeholder content. Used ONLY while Sanity is not connected (no project ID) or unreachable,
 * so the full template layout is visible during development. Once Sanity responds, this is never shown.
 */
export const demo: HomeContent = {
  settings: {
    ...fallback.settings,
    email: 'you@example.com',
    phone: '+977 000 000 000',
    location: 'Nepal',
  },
  hero: {
    titleLead: 'Hi, I am',
    name: 'Swornim Pangeni',
    role: 'Builder at Alpineroot',
    pitch: '',
    image: img('home-banner.png'),
  },
  about: {
    heading: 'Swornim Pangeni',
    designation: 'Builder based in Nepal',
    text: para,
    quote: 'Placeholder quote. Edit it in Sanity.',
    highlights: [
      { number: '00+', label: 'Highlight number', text: para },
      { number: '00+', label: 'Another highlight', text: para },
    ],
    photo: img('about-banner.png'),
  },
  services: [
    ['Web Design', 'services-1.jpg'],
    ['Apps', 'services-2.jpg'],
    ['AI-assisted builds', 'services-3.jpg'],
    ['Data', 'services-4.jpg'],
  ].map(([title, image], i) => ({
    _id: `demo-service-${i}`,
    title,
    tagline: 'Short line about this service',
    description: para,
    image: img(image),
  })),
  projects: [1, 2, 3, 4].map((n) => ({
    _id: `demo-project-${n}`,
    title: `Project ${n}`,
    slug: `demo-project-${n}`,
    category: 'Case study',
    summary: para,
    stack: ['Next.js', 'Sanity'],
    image: img(`services-${n}.jpg`),
  })),
  research: [],
  skills: [
    { _id: 'demo-skill-1', title: 'Web', skills: ['React', 'Next.js', 'TypeScript'] },
    { _id: 'demo-skill-2', title: 'AI', skills: ['Agents', 'LLM tooling'] },
    { _id: 'demo-skill-3', title: 'Data', skills: ['Python', 'SQL'] },
  ],
  experience: [
    { _id: 'demo-exp-1', role: 'Role title', organization: 'Alpineroot', period: '2024 - Present' },
    { _id: 'demo-exp-2', role: 'Role title', organization: 'Company', period: '2022 - 2024' },
  ],
  education: [
    { _id: 'demo-edu-1', degree: 'Degree', institution: 'University', period: '2021 - 2025' },
  ],
  testimonials: [1, 2].map((n) => ({
    _id: `demo-t-${n}`,
    name: 'Person name',
    designation: 'Position, Company',
    quote: "Placeholder testimonial. Only publish real quotes with the speaker's permission.",
    photo: img(`avatar-${n}.jpg`),
  })),
  brands: [1, 2, 3, 4, 1].map((n, i) => ({
    _id: `demo-b-${i}`,
    name: `Brand ${n}`,
    logo: img(`brand-${n}.png`),
  })),
  posts: [1, 2, 3, 4].map((n) => ({
    _id: `demo-post-${n}`,
    title: `Blog post ${n}`,
    date: '2026-11-28',
    image: img(`blog-${n}.jpg`),
    text: [para, para],
  })),
}
