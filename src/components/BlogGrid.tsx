'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export type BlogItem = {
  id: string
  title: string
  date?: string
  imageSrc?: string | null
  body: ReactNode
  href?: string
  excerpt?: string
}

export default function BlogGrid({ items, closeLabel }: { items: BlogItem[]; closeLabel: string }) {
  const [open, setOpen] = useState<BlogItem | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [open])

  return (
    <>
      <div className="row gy-4">
        {items.map((p) => (
          <div className="col-lg-3 col-sm-6" key={p.id}>
            <div className="blog-post">
              {(() => {
                const inner = (
                  <>
                    {p.imageSrc && (
                      <div className="blog-post-img">
                        <Image src={p.imageSrc} alt="" width={500} height={400} loading="lazy" />
                      </div>
                    )}
                    <div className="blog-post-info">
                      {p.date && <h6>{p.date}</h6>}
                      <h2>{p.title}</h2>
                      {p.excerpt && <p className="blog-excerpt">{p.excerpt}</p>}
                    </div>
                  </>
                )
                return p.href ? (
                  <a className="blog-open" href={p.href} target="_blank" rel="noopener noreferrer">
                    {inner}
                  </a>
                ) : (
                  <button className="blog-open" type="button" onClick={() => setOpen(p)}>
                    {inner}
                  </button>
                )
              })()}
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div className="modal-backdrop-px" onClick={() => setOpen(null)}>
          <div
            className="px-modal"
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeBtn}
              className="modal-close"
              type="button"
              aria-label={closeLabel}
              onClick={() => setOpen(null)}
            >
              &times;
            </button>
            <div className="single-blog-box">
              {open.imageSrc && (
                <Image
                  src={open.imageSrc}
                  alt=""
                  width={1000}
                  height={560}
                  style={{ width: '100%', height: 'auto' }}
                />
              )}
              <div className="single-blog-content">
                {open.date && <h6>{open.date}</h6>}
                <h2>{open.title}</h2>
                {open.body}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
