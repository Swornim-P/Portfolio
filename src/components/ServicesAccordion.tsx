'use client'

import Image from 'next/image'
import { useState } from 'react'

export type AccordionItem = {
  id: string
  title: string
  tagline?: string
  description: string
  imageSrc?: string | null
  imageAlt?: string
}

export default function ServicesAccordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="accordion accordion-flush">
      {items.map((s, i) => {
        const isOpen = open === i
        return (
          <div className="accordion-item" key={s.id}>
            <h3 className="accordion-header" style={{ fontSize: 'inherit', margin: 0 }}>
              <button
                className={`accordion-button ${isOpen ? '' : 'collapsed'}`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`svc-${s.id}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="services-title">{s.title}</span>
                <span className="services-small-desc">{s.tagline}</span>
                <span className="accordion-icon" aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`svc-${s.id}`}
              className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}
            >
              <div className="accordion-body">
                <div className="row gy-4">
                  {s.imageSrc && (
                    <div className="col-sm-6 col-md-4">
                      <div className="s-img">
                        <Image
                          src={s.imageSrc}
                          alt={s.imageAlt ?? ''}
                          width={600}
                          height={450}
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}
                  <div className={s.imageSrc ? 'col-sm-6 col-md-8' : 'col-12'}>
                    <div className="s-text">{s.description}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
