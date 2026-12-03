import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import Footer from '@/components/Footer'
import Sidebar from '@/components/Sidebar'
import { getHomeContent, getProject, getProjectSlugs, safeUrl } from '@/lib/content'
import JsonLd from '@/components/JsonLd'
import { projectGraph } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'
import { imageUrl } from '@/sanity/client'

export const revalidate = 3600
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) return {}
  return {
    title: p.seoTitle ?? p.title,
    description: p.seoDescription ?? p.summary,
    alternates: { canonical: `/projects/${slug}` },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [p, c, base] = await Promise.all([getProject(slug), getHomeContent(), getSiteUrl()])
  if (!p) notFound()
  const L = c.settings.labels
  const img = imageUrl(p.image, 1200)
  const link = safeUrl(p.link)
  const parts = [
    [L.problemTitle, p.problem],
    [L.builtTitle, p.built],
    [L.testingTitle, p.testing],
    [L.resultTitle, p.result],
  ] as const
  const socials = c.settings.socials.flatMap((s) => {
    const url = safeUrl(s.url)
    return url ? [{ label: s.label, url }] : []
  })
  return (
    <>
      <Sidebar
        brand={c.settings.siteName}
        skipLabel={L.skipLink}
        homeHref="/"
        items={[
          { id: 'home', label: L.navHome },
          { id: 'work', label: L.navWork },
          { id: 'contact', label: L.navContact },
        ]}
        socials={socials}
      />
      <div className="wrapper">
        <main id="main">
          <article className="section project-page">
            <div className="container">
              <p>
                <Link href="/#work">&larr; {L.backHome}</Link>
              </p>
              <div className="section-heading">
                {p.category && <div className="eyebrow">{p.category}</div>}
                <h1 style={{ fontSize: 48, fontWeight: 700, textTransform: 'uppercase' }}>
                  {p.title}
                </h1>
              </div>
              <p className="lead">{p.summary}</p>
              {p.stack && p.stack.length > 0 && (
                <ul className="tags">
                  {p.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {p.role && (
                <p>
                  <strong>{L.roleLabel}:</strong> {p.role}
                </p>
              )}
              {p.outcome && (
                <p>
                  <strong>{L.outcomeLabel}:</strong> {p.outcome}
                </p>
              )}
              {img && (
                <Image
                  src={img}
                  alt={p.image?.alt ?? ''}
                  width={1200}
                  height={675}
                  priority
                  style={{ width: '100%', height: 'auto' }}
                />
              )}
              <div className="project-body">
                {parts.map(([title, body]) =>
                  body?.length ? (
                    <section key={title}>
                      <h2>{title}</h2>
                      <PortableText value={body} />
                    </section>
                  ) : null,
                )}
              </div>
              {link && (
                <p className="mt-4">
                  <a className="px-btn" href={link} target="_blank" rel="noopener noreferrer">
                    {L.visitProject}
                  </a>
                </p>
              )}
            </div>
          </article>
        </main>
        <Footer
          content={c}
          homeHref="/"
          items={[
            { id: 'home', label: L.navHome },
            { id: 'work', label: L.navWork },
            { id: 'contact', label: L.navContact },
          ]}
        />
      </div>
      <JsonLd data={projectGraph(p, c, base)} />
    </>
  )
}
