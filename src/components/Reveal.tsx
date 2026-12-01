'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Fades content in once when it scrolls into view. Skipped for reduced-motion users. */
export default function Reveal({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle')

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
    // Hide only content that is below the fold, then reveal on scroll.
    setState('hidden')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState('shown')
          io.disconnect()
        }
      },
      { threshold: 0.08 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const cls = [
    className,
    'reveal',
    state === 'hidden' && 'is-hidden',
    state === 'shown' && 'is-shown',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div ref={ref} className={cls}>
      {children}
    </div>
  )
}
