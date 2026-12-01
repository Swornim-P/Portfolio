'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import PalettePicker from './PalettePicker'

export type NavItem = { id: string; label: string }
export type SocialItem = { label: string; url: string }

export default function Sidebar({
  brand,
  skipLabel,
  items,
  socials,
  homeHref = '',
}: {
  brand: string
  skipLabel: string
  items: NavItem[]
  socials: SocialItem[]
  /** '' on the home page, '/' on other pages so links go back home. */
  homeHref?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    if (homeHref) return
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items, homeHref])

  useEffect(() => {
    const bar = document.getElementById('scroll-progress')
    if (!bar) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <header>
      <div id="scroll-progress" className="scroll-progress" aria-hidden="true" />
      <a className="skip-link" href="#main">
        {skipLabel}
      </a>
      <div className="mob-header">
        <div className="mob-h-left">
          <Link className="navbar-brand brand-text" href="/">
            {brand}
          </Link>
        </div>
        <div className="mob-h-right">
          <button
            className="toggler-menu"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
          </button>
        </div>
      </div>
      <div id="site-nav" className={`header-left-fixed one-page-nav ${open ? 'menu-open' : ''}`}>
        <div className="logo">
          <Link className="navbar-brand brand-text" href="/">
            {brand}
          </Link>
        </div>
        <nav aria-label="Primary" style={{ flex: 1, display: 'flex' }}>
          <ul className="main-menu" style={{ width: '100%' }}>
            {items.map((i) => (
              <li key={i.id}>
                <a
                  href={`${homeHref}#${i.id}`}
                  className={active === i.id ? 'active' : ''}
                  aria-current={active === i.id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <PalettePicker />
        {socials.length > 0 && (
          <ul className="nav social-link">
            {socials.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                >
                  {s.label.slice(0, 2)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  )
}
