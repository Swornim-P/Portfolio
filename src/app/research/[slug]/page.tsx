import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import { statusLabel } from '@/components/HomeSections'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import Sidebar from '@/components/Sidebar'
import { getHomeContent, getResearch, safeUrl } from '@/lib/content'
import { researchGraph } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'
import { imageUrl, sanityFetch } from '@/sanity/client'
import { researchSlugsQuery } from '@/sanity/queries'

export const revalidate = 3600
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const rows = await sanityFetch<{ slug: string }[]>(researchSlugsQuery)
  return (rows ?? []).map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const r = await getResearch(slug)
  if (!r) return {}
  const title = r.seoTitle ?? r.title
  const description = r.seoDescription ?? r.summary
  return {
    title,
    description,
    alternates: { canonical: `/research/${slug}` },
    openGraph: { type: 'article', title, description, url: `/research/${slug}` },
  }
}

export default async function ResearchPage({ params }: Props) {
  const { slug } = await params
  const [r, c, base] = await Promise.all([getResearch(slug), getHomeContent(), getSiteUrl()])
  if (!r) notFound()
  const L = c.settings.labels
  const img = imageUrl(r.image, 1200)
  const link = safeUrl(r.link)
  const repo = safeUrl(r.repo)
  const status = statusLabel(L, r.status)
  const parts = [
    [L.researchApproachTitle, r.approach],
    [L.researchFindingsTitle, r.findings],
  ] as const
  const socials = c.settings.socials.flatMap((s) => {
    const url = safeUrl(s.url)
    return url ? [{ label: s.label, url }] : []
  })
  const nav = [
    { id: 'home', label: L.navHome },
    { id: 'research', label: L.navResearch },
    { id: 'contact', label: L.navContact },
  ]
  return (
    <>
      <Sidebar
        brand={c.settings.siteName}
        skipLabel={L.skipLink}
        homeHref="/"
        items={nav}
        socials={socials}
      />
      <div className="wrapper">
        <main id="main">
          <article className="section project-page">
            <div className="container">
              <p>
                <Link href="/#research">&larr; {L.backHome}</Link>
              </p>
              <div className="section-heading">
                <div className="eyebrow">{r.kind ?? L.researchEyebrow}</div>
                <h1 style={{ fontSize: 48, fontWeight: 700, textTransform: 'uppercase' }}>
                  {r.title}
                </h1>
              </div>
              <div className="research-meta">
                {status && <span className={`research-status is-${r.status}`}>{status}</span>}
                {r.period && <span>{r.period}</span>}
              </div>
              <p className="lead">{r.summary}</p>
              {r.question && (
                <section>
                  <h2>{L.researchQuestionTitle}</h2>
                  <p>{r.question}</p>
                </section>
              )}
              {r.tags && r.tags.length > 0 && (
                <ul className="tags">
                  {r.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {img && (
                <Image
                  src={img}
                  alt={r.image?.alt ?? ''}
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
              {(link || repo) && (
                <p className="mt-4 btn-bar">
                  {link && (
                    <a className="px-btn" href={link} target="_blank" rel="noopener noreferrer">
                      {L.researchLinkLabel}
                    </a>
                  )}
                  {repo && (
                    <a
                      className="px-btn dark"
                      href={repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {L.researchRepoLabel}
                    </a>
                  )}
                </p>
              )}
            </div>
          </article>
        </main>
        <Footer content={c} homeHref="/" items={nav} />
      </div>
      <JsonLd data={researchGraph(r, c, base)} />
    </>
  )
}
