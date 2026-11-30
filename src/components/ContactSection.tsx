import type { HomeContent } from '@/sanity/types'
import ContactForm from './ContactForm'
import Icon, { type IconName } from './Icon'
import Reveal from './Reveal'
import { SectionHeading } from './HomeSections'

export default function ContactSection({ c }: { c: HomeContent }) {
  const { settings } = c
  const L = settings.labels
  const rows: [IconName, string, string | undefined, string | undefined][] = [
    ['mail', L.navContact, settings.email, settings.email ? `mailto:${settings.email}` : undefined],
    ['phone', '', settings.phone, undefined],
    ['pin', '', settings.location, undefined],
  ]
  return (
    <section id="contact" className="section contact-section">
      <Reveal className="container">
        <div className="row gy-5">
          <div className="col-lg-5">
            <SectionHeading eyebrow={L.contactEyebrow} title={L.contactTitle} />
            <div className="contact-info">
              <ul>
                {rows.map(([icon, , value, href]) =>
                  value ? (
                    <li key={icon}>
                      <div className="icon">
                        <Icon name={icon} />
                      </div>
                      <div className="text">
                        <p style={{ opacity: 1, fontSize: 18 }}>
                          {href ? (
                            <a href={href} style={{ textDecoration: 'underline' }}>
                              {value}
                            </a>
                          ) : (
                            value
                          )}
                        </p>
                      </div>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          </div>
          <div className="col-lg-7 ps-xl-5">
            <div className="contact-form">
              <div className="contact-head">
                <h4>{L.contactFormTitle}</h4>
                <p>{L.contactFormText}</p>
              </div>
              <ContactForm labels={L} />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
