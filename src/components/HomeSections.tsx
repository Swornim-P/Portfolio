import Image from 'next/image'
import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/sanity/client'
import type { HomeContent, SiteSettings } from '@/sanity/types'
import CvRequest from './CvRequest'
import Icon, { type IconName } from './Icon'
import Reveal from './Reveal'
import ServicesAccordion from './ServicesAccordion'

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="section-heading">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2>{title}</h2>
    </div>
  )
}

export function HeroSection({ c }: { c: HomeContent }) {
  const { hero, settings } = c
  const bg = imageUrl(hero.image, 1400)
  const [first, ...rest] = hero.name.split(' ')
  return (
    <section id="home" className="home-section">
      <div className="container">
        <div className="row min-vh-100 align-items-center">
          <div className="col-lg-7 col-xl-7 col-xxl-6">
            <div className="hb-text">
              {hero.status && (
                <p className="hero-status fade-up">
                  <span className="hero-status-dot" aria-hidden="true" />
                  {hero.status}
                </p>
              )}
              <h1 className="fade-up">
                {hero.titleLead}
                <br />
                <b>{first}</b>
                {rest.length > 0 && (
                  <>
                    <br />
                    <span>{rest.join(' ')}</span>
                  </>
                )}
              </h1>
              <p className="lead fade-up">{hero.role}</p>
              {hero.pitch && <p className="fade-up">{hero.pitch}</p>}
              {hero.stats && hero.stats.length > 0 && (
                <dl className="hero-stats fade-up">
                  {hero.stats.map((s) => (
                    <div key={s._key ?? s.number + s.label}>
                      <dt>{s.number}</dt>
                      <dd>{s.label}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="btn-bar fade-up">
                <a href="#contact" className="px-btn">
                  {settings.labels.heroCta}
                  <Icon name="arrow-up-right" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      {bg && (
        <div
          className="hb-me"
          role="img"
          aria-label={hero.image?.alt ?? ''}
          style={{ backgroundImage: `url(${bg})` }}
        />
      )}
    </section>
  )
}

export function AboutSection({ c }: { c: HomeContent }) {
  const { about, settings } = c
  const L = settings.labels
  const photo = imageUrl(about.photo, 900)
  const hasContent =
    about.body?.length || about.text || photo || about.highlights?.length || about.quote
  if (!hasContent) return null
  // Contact details (email, phone, location) live only in the Contact section.
  const facts: { key: string; icon?: IconName; label: string; value: string }[] = [
    ...(about.facts ?? []).map((f, i) => ({
      key: f._key ?? `f${i}`,
      label: f.label,
      value: f.value,
    })),
  ]
  return (
    <section id="about" className="section about-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.aboutEyebrow} title={L.aboutTitle} />
        <div className="row gy-5">
          <div className="col-lg-5">
            <div className="about-left">
              {photo ? (
                <div className="about-photo">
                  <Image
                    src={photo}
                    alt={about.photo?.alt ?? ''}
                    width={900}
                    height={1000}
                    priority
                  />
                </div>
              ) : (
                <div className="about-photo monogram" aria-hidden="true">
                  <span>
                    {(about.heading ?? settings.siteName)
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                </div>
              )}
              <h3>{about.heading ?? settings.siteName}</h3>
              {about.designation && <p className="about-role">{about.designation}</p>}
              <div className="btn-bar about-actions">
                <CvRequest className="px-btn" labels={L}>
                  {L.downloadCv} <Icon name="download" />
                </CvRequest>
                <a className="px-btn dark" href="#contact">
                  {L.heroCta} <Icon name="arrow-up-right" />
                </a>
              </div>
              {facts.length > 0 && (
                <dl className="fact-grid">
                  {facts.map((f) => (
                    <div className="fact" key={f.key}>
                      {f.icon && (
                        <span className="fact-icon">
                          <Icon name={f.icon} />
                        </span>
                      )}
                      <div>
                        <dt>{f.label}</dt>
                        <dd>{f.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <div className="col-lg-7 ps-xl-5">
            <div className="about-bio">
              {about.body?.length ? <PortableText value={about.body} /> : <p>{about.text}</p>}
            </div>
            {about.highlights && about.highlights.length > 0 && (
              <div className="stat-grid">
                {about.highlights.map((h) => (
                  <div className="stat-card" key={h._key ?? h.number + h.label}>
                    <strong>{h.number}</strong>
                    <span className="stat-label">{h.label}</span>
                    {h.text && <p>{h.text}</p>}
                  </div>
                ))}
              </div>
            )}
            {about.quote && (
              <blockquote className="about-quote">
                <Icon name="quote" />
                <p>{about.quote}</p>
              </blockquote>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function StorySection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.about.story?.length) return null
  return (
    <section id="story" className="section story-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.storyEyebrow} title={L.storyTitle} />
        <div className="story-card">
          <div className="story-body">
            <PortableText value={c.about.story} />
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function ExperienceSection({ c }: { c: HomeContent }) {
  const { experience, settings } = c
  const journey = c.about.journey
  const L = settings.labels
  if (!experience.length) return null
  return (
    <section id="experience" className="section experience-section">
      <Reveal className="container">
        <div className="row gy-5">
          <div className="col-lg-5">
            <div className="section-heading">
              <SectionHeading eyebrow={L.experienceEyebrow} title={L.experienceTitle} />
              {L.experienceIntro && <p>{L.experienceIntro}</p>}
              <div className="btn-bar">
                <CvRequest className="px-btn dark" labels={L}>
                  {L.downloadResume} <Icon name="download" />
                </CvRequest>
              </div>
            </div>
            {journey && (journey.title || journey.text || journey.points?.length) ? (
              <div className="journey-card">
                {journey.title && <h4>{journey.title}</h4>}
                {journey.text && <p>{journey.text}</p>}
                {journey.points && journey.points.length > 0 && (
                  <ul className="journey-points">
                    {journey.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
          <div className="col-lg-7 ps-xl-5">
            <ul className="resume-box">
              {experience.map((e) => (
                <li key={e._id}>
                  <div className="r-meta">
                    <span>{e.period}</span>
                    <span>{e.organization}</span>
                  </div>
                  <h5>{e.role}</h5>
                  {e.description && <p className="mt-2 mb-0">{e.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function EducationSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.education.length) return null
  return (
    <section id="education" className="section education-section">
      <Reveal className="container">
        <div className="row gy-5">
          <div className="col-lg-5">
            <SectionHeading eyebrow={L.educationEyebrow} title={L.educationTitle} />
          </div>
          <div className="col-lg-7 ps-xl-5">
            <ul className="resume-box">
              {c.education.map((e) => (
                <li key={e._id}>
                  <div className="r-meta">
                    <span>{e.period}</span>
                    <span>{e.institution}</span>
                  </div>
                  <h5>{e.degree}</h5>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function ServicesSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.services.length) return null
  const items = c.services.map((s) => ({
    id: s._id.replace(/[^a-zA-Z0-9_-]/g, ''),
    title: s.title,
    tagline: s.tagline,
    description: s.description,
    imageSrc: imageUrl(s.image, 600),
    imageAlt: s.image?.alt,
  }))
  return (
    <section id="services" className="section services-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.servicesEyebrow} title={L.servicesTitle} />
        <ServicesAccordion items={items} />
      </Reveal>
    </section>
  )
}

export function WorkSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.projects.length) return null
  return (
    <section id="work" className="section work-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.workEyebrow} title={L.workTitle} />
        <div className="row gy-5">
          {c.projects.map((p, i) => {
            const img = imageUrl(p.image, 700)
            return (
              <div className="col-sm-6 col-xl-4" key={p._id}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="work-card"
                  aria-label={`${L.viewProject}: ${p.title}`}
                >
                  <div className="work-flip">
                    <div className="work-face work-front">
                      {img && <Image src={img} alt="" width={700} height={525} loading="lazy" />}
                      <div className="work-caption">
                        <span className="work-index" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {p.category && <h6>{p.category}</h6>}
                        <h4>{p.title}</h4>
                      </div>
                    </div>
                    <div className="work-face work-back">
                      <h4>{p.title}</h4>
                      <p className="work-summary">{p.summary}</p>
                      {p.stack && p.stack.length > 0 && (
                        <ul className="tags">
                          {p.stack.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                      <span className="work-more">
                        {L.viewProject} <Icon name="arrow-up-right" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}

export function statusLabel(L: HomeContent['settings']['labels'], status?: string): string {
  return status === 'completed'
    ? L.statusCompleted
    : status === 'planned'
      ? L.statusPlanned
      : status === 'ongoing'
        ? L.statusOngoing
        : ''
}

export function ResearchSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.research.length) return null
  return (
    <section id="research" className="section research-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.researchEyebrow} title={L.researchTitle} />
        {L.researchIntro && <p className="research-intro">{L.researchIntro}</p>}
        <div className="row gy-4">
          {c.research.map((r) => {
            const status = statusLabel(L, r.status)
            return (
              <div className="col-lg-6" key={r._id}>
                <article className="research-card">
                  <div className="research-meta">
                    {r.kind && <span>{r.kind}</span>}
                    {status && <span className={`research-status is-${r.status}`}>{status}</span>}
                    {r.period && <span>{r.period}</span>}
                  </div>
                  <h3>
                    <Link href={`/research/${r.slug}`}>{r.title}</Link>
                  </h3>
                  <p>{r.summary}</p>
                  {r.question && <p className="research-question">{r.question}</p>}
                  {r.tags && r.tags.length > 0 && (
                    <ul className="tags">
                      {r.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                  <Link className="research-more" href={`/research/${r.slug}`}>
                    {L.viewResearch}
                    <span className="visually-hidden">: {r.title}</span>{' '}
                    <Icon name="arrow-up-right" />
                  </Link>
                </article>
              </div>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}

export function SkillsSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.skills.length) return null
  return (
    <section id="skills" className="section skills-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.skillsEyebrow} title={L.skillsTitle} />
        <div className="row gy-4 skills-grid">
          {c.skills.map((g, i) => (
            <div className="col-md-6 col-lg-4" key={g._id}>
              <div className="skill-card">
                <span className="skill-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h5>{g.title}</h5>
                <ul>
                  {g.skills?.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
