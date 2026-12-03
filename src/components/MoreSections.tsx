import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import { imageUrl } from '@/sanity/client'
import { safeUrl } from '@/lib/content'
import type { HomeContent } from '@/sanity/types'
import Icon from './Icon'
import Reveal from './Reveal'
import BlogGrid, { type BlogItem } from './BlogGrid'
import { SectionHeading } from './HomeSections'

/**
 * Endless right-to-left logo strip. Logos are rendered as CSS masks filled with the theme text colour,
 * so whatever colours are uploaded, they show as a silhouette that follows the active palette.
 */
function BrandMarquee({ brands }: { brands: HomeContent['brands'] }) {
  const logos = brands.flatMap((b) => {
    const src = imageUrl(b.logo, 400)
    return src ? [{ id: b._id, name: b.logo?.alt ?? b.name, src }] : []
  })
  if (!logos.length) return null
  // Each half of the track must be wider than the viewport, or the loop shows a gap.
  const group = Array.from({ length: Math.ceil(10 / logos.length) }, () => logos).flat()
  return (
    <div className="testimonials-brand">
      <div className="brand-marquee">
        <ul className="brand-track">
          {[0, 1].map((copy) =>
            group.map((l, i) => (
              <li
                key={`${copy}-${i}`}
                aria-hidden={copy === 1 || (i >= logos.length ? true : undefined)}
              >
                <span
                  className="brand-logo"
                  role="img"
                  aria-label={l.name}
                  title={l.name}
                  style={{ '--logo': `url("${l.src}")` } as React.CSSProperties}
                />
              </li>
            )),
          )}
        </ul>
      </div>
    </div>
  )
}

/**
 * Bento layout on a 6-column grid. Rows cycle wide+narrow, narrow+wide, three equal, and the last row
 * is stretched to full width, so every row is filled for any number of testimonials (no holes).
 */
function bentoSpans(count: number): number[] {
  const rows = [
    [4, 2],
    [2, 4],
    [2, 2, 2],
  ]
  const spans: number[] = []
  for (let r = 0; spans.length < count; r++) {
    const row = rows[r % rows.length]
    const left = count - spans.length
    if (left >= row.length) spans.push(...row)
    else spans.push(...(left === 1 ? [6] : [3, 3]))
  }
  return spans
}

export function TestimonialsSection({ c }: { c: HomeContent }) {
  const L = c.settings.labels
  if (!c.testimonials.length && !c.brands.length) return null
  return (
    <section id="testimonials" className="section testimonials-section">
      <Reveal className="container">
        {c.testimonials.length > 0 && (
          <>
            <SectionHeading eyebrow={L.testimonialEyebrow} title={L.testimonialTitle} />
            <div className="testimonials">
              <div className="bento" role="list" aria-label={L.testimonialTitle}>
                {c.testimonials.map((t, i) => {
                  const photo = imageUrl(t.photo, 400)
                  const span = bentoSpans(c.testimonials.length)[i]
                  return (
                    <figure
                      className={`testimonials-box bento-item${span >= 4 ? ' wide' : ''}`}
                      role="listitem"
                      key={t._id}
                      style={{ '--span': span } as React.CSSProperties}
                    >
                      <Icon name="quote" />
                      <blockquote>{t.quote}</blockquote>
                      <figcaption className="t-lead">
                        {photo && (
                          <Image
                            src={photo}
                            alt={t.photo?.alt ?? ''}
                            width={96}
                            height={96}
                            loading="lazy"
                          />
                        )}
                        <span>
                          <h6>{t.name}</h6>
                          <span>{t.designation}</span>
                        </span>
                      </figcaption>
                    </figure>
                  )
                })}
              </div>
            </div>
          </>
        )}
        {c.brands.length > 0 && <BrandMarquee brands={c.brands} />}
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
    <section id="blog" className="section blog-section">
      <Reveal className="container">
        <SectionHeading eyebrow={L.blogEyebrow} title={L.blogTitle} />
        <BlogGrid items={items} closeLabel={L.closeLabel} />
      </Reveal>
    </section>
  )
}
