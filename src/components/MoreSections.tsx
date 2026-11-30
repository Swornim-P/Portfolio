import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/sanity/client'
import { safeUrl } from '@/lib/content'
import type { HomeContent } from '@/sanity/types'
import Reveal from './Reveal'
import BlogGrid, { type BlogItem } from './BlogGrid'
import { SectionHeading } from './HomeSections'

export function TestimonialsSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.testimonials.length && !c.brands.length) return null
  return (
    <section id="testimonials" className="section testimonials-section bg-surface">
      <Reveal className="container">
        {c.testimonials.length > 0 && (
          <>
            <SectionHeading eyebrow={L.testimonialEyebrow} title={L.testimonialTitle} />
            <div className="testimonials">
              <div className="snap-row" tabIndex={0} role="region" aria-label={L.testimonialTitle}>
                {c.testimonials.map((t) => {
                  const photo = imageUrl(t.photo, 400)
                  return (
                    <div className="testimonials-box mb-3" key={t._id}>
                      <div className="row gy-4">
                        <div className="col-sm-7 col-lg-8">
                          <div className="t-text">
                            <p>&ldquo;{t.quote}&rdquo;</p>
                            <div className="t-lead">
                              <h6>- {t.name}</h6>
                              <span>{t.designation}</span>
                            </div>
                          </div>
                        </div>
                        {photo && (
                          <div className="col-sm-5 col-lg-4">
                            <div className="t-avatar">
                              <Image src={photo} alt={t.photo?.alt ?? ''} width={400} height={400} loading="lazy" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
        {c.brands.length > 0 && (
          <div className="testimonials-brand">
            <div className="snap-row brands">
              {c.brands.map((b) => {
                const logo = imageUrl(b.logo, 300)
                return logo ? (
                  <div className="brand-box" key={b._id}>
                    <Image src={logo} alt={b.logo?.alt ?? b.name} width={300} height={120} loading="lazy" />
                  </div>
                ) : null
              })}
            </div>
          </div>
        )}
      </Reveal>
    </section>
  )
}

export function BlogSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.posts.length) return null
  const items: BlogItem[] = c.posts.map((p) => ({
    id: p._id,
    title: p.title,
    date: p.date,
    imageSrc: imageUrl(p.image, 700) ?? p.externalImage ?? null,
    href: p.source === 'external' ? safeUrl(p.externalUrl) : undefined,
    excerpt: p.excerpt,
    body: p.body?.length ? (
      <PortableText value={p.body} />
    ) : (
      <>
        {p.text?.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </>
    ),
  }))
  return (
    <section id="blog" className="section blog-section bg-surface">
      <Reveal className="container">
        <SectionHeading eyebrow={L.blogEyebrow} title={L.blogTitle} />
        <BlogGrid items={items} closeLabel={L.closeLabel} />
      </Reveal>
    </section>
  )
}


