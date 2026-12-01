import { safeUrl } from '@/lib/content'
import type { HomeContent } from '@/sanity/types'
import Icon from './Icon'

export type FooterLink = { id: string; label: string }

/** Site footer: who I am, where to go, how to reach me, and where else to find me. */
export default function Footer({
  content,
  items,
  homeHref = '',
}: {
  content: HomeContent
  items: FooterLink[]
  /** '' on the home page, '/' elsewhere so section links go back home. */
  homeHref?: string
}) {
  const { settings, hero } = content
  const L = settings.labels
  const socials = settings.socials.flatMap((s) => {
    const url = safeUrl(s.url)
    return url ? [{ label: s.label, url }] : []
  })
  const company = safeUrl(settings.companyUrl)
  const legacy = safeUrl(settings.legacyUrl)
  const blurb = settings.footerBlurb || hero.pitch || hero.role
  const elsewhere = [
    ...(company
      ? [{ key: 'company', label: settings.companyName || L.footerCompany, url: company }]
      : []),
    ...(legacy ? [{ key: 'legacy', label: L.footerLegacy, url: legacy }] : []),
    ...(settings.cvUrl
      ? [{ key: 'cv', label: L.downloadCv, url: settings.cvUrl, download: true }]
      : []),
    ...socials.map((s) => ({ key: s.url, label: s.label, url: s.url })),
  ]

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row gy-5">
          <div className="col-lg-4">
            <h2 className="footer-brand">{settings.siteName}</h2>
            {blurb && <p className="footer-blurb">{blurb}</p>}
            {settings.location && (
              <p className="footer-meta">
                <Icon name="pin" />
                <span>{settings.location}</span>
              </p>
            )}
          </div>

          {items.length > 0 && (
            <nav className="col-6 col-lg-2" aria-label={L.footerExplore}>
              <h3 className="footer-title">{L.footerExplore}</h3>
              <ul className="footer-list">
                {items.map((i) => (
                  <li key={i.id}>
                    <a href={`${homeHref}#${i.id}`}>{i.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="col-6 col-lg-3">
            <h3 className="footer-title">{L.footerConnect}</h3>
            <ul className="footer-list">
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`}>
                    <Icon name="mail" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}>
                    <Icon name="phone" />
                    <span>{settings.phone}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          {elsewhere.length > 0 && (
            <div className="col-lg-3">
              <h3 className="footer-title">{L.footerElsewhere}</h3>
              <ul className="footer-list">
                {elsewhere.map((e) => (
                  <li key={e.key}>
                    {'download' in e ? (
                      <a href={e.url} download>
                        {e.label} <Icon name="download" />
                      </a>
                    ) : (
                      <a href={e.url} target="_blank" rel="noopener noreferrer">
                        {e.label} <Icon name="arrow-up-right" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} {settings.siteName}. {L.copyright}
          </p>
          <a className="footer-top" href="#main">
            {L.footerBackToTop} <Icon name="arrow-up-right" />
          </a>
        </div>
      </div>
    </footer>
  )
}
