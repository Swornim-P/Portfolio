'use client'

import { useEffect, useState } from 'react'
import { DEFAULT_PALETTE, PALETTES, applyPalette, savedPalette } from '@/lib/palettes'

const TOKENS = [
  '--color-bg',
  '--color-bg-alt',
  '--color-surface',
  '--color-border',
  '--color-primary',
  '--color-secondary',
  '--color-accent',
  '--color-on-primary',
  '--color-text',
  '--color-text-secondary',
] as const
const STORAGE = 'theme-lab'

type Values = Record<(typeof TOKENS)[number], string>

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function read(): Values {
  const cs = getComputedStyle(document.documentElement)
  return Object.fromEntries(TOKENS.map((t) => [t, cs.getPropertyValue(t).trim()])) as Values
}

/** Development-only colour playground. Never rendered in production (see layout.tsx). */
export default function ThemeLab() {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Values | null>(null)
  const [palette, setPalette] = useState<string>(DEFAULT_PALETTE)

  useEffect(() => {
    const root = document.documentElement
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) ?? 'null')
      if (saved?.overrides) {
        for (const [k, v] of Object.entries(saved.overrides)) root.style.setProperty(k, v as string)
      }
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPalette(savedPalette())
    setValues(read())
  }, [])

  function persist(next: { overrides?: Partial<Values> | null }) {
    const prev = JSON.parse(localStorage.getItem(STORAGE) ?? '{}')
    localStorage.setItem(STORAGE, JSON.stringify({ ...prev, ...next }))
  }

  function choosePalette(p: string) {
    const root = document.documentElement
    TOKENS.forEach((t) => root.style.removeProperty(t))
    applyPalette(p as Parameters<typeof applyPalette>[0])
    setPalette(p)
    persist({ overrides: null })
    setValues(read())
  }

  function setToken(t: (typeof TOKENS)[number], v: string) {
    document.documentElement.style.setProperty(t, v)
    const next = { ...(values as Values), [t]: v }
    setValues(next)
    const prev = JSON.parse(localStorage.getItem(STORAGE) ?? '{}')
    persist({ overrides: { ...(prev.overrides ?? {}), [t]: v } })
  }

  function reset() {
    localStorage.removeItem(STORAGE)
    document.documentElement.removeAttribute('style')
    applyPalette(DEFAULT_PALETTE)
    setPalette(DEFAULT_PALETTE)
    setValues(read())
  }

  const css = values ? `:root {\n${TOKENS.map((t) => `  ${t}: ${values[t]};`).join('\n')}\n}` : ''

  const box: React.CSSProperties = {
    position: 'fixed',
    right: 16,
    bottom: 16,
    zIndex: 1000,
    font: '14px/1.4 system-ui, sans-serif',
  }
  const panel: React.CSSProperties = {
    width: 320,
    maxHeight: '80vh',
    overflowY: 'auto',
    padding: 16,
    marginBottom: 8,
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    border: '2px solid var(--color-text)',
  }
  const btn: React.CSSProperties = {
    font: 'inherit',
    cursor: 'pointer',
    padding: '6px 10px',
    color: 'var(--color-text)',
    background: 'var(--color-bg)',
    border: '1px solid var(--color-text)',
  }

  return (
    <div style={box}>
      {open && values && (
        <div style={panel} role="dialog" aria-label="Colour lab">
          <strong>Colour lab (dev only)</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '10px 0' }}>
            {PALETTES.map(({ id: p }) => (
              <button
                key={p}
                style={{
                  ...btn,
                  background: palette === p ? 'var(--color-accent)' : 'var(--color-bg)',
                }}
                onClick={() => choosePalette(p)}
              >
                {p}
              </button>
            ))}
          </div>
          {TOKENS.map((t) => (
            <label
              key={t}
              style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}
            >
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(values[t]) ? values[t] : '#000000'}
                onChange={(e) => setToken(t, e.target.value)}
              />
              <span style={{ flex: 1 }}>{t.replace('--color-', '')}</span>
              <code>{values[t]}</code>
            </label>
          ))}
          <div style={{ fontSize: 12, margin: '8px 0' }}>
            {(
              [
                ['text on bg', values['--color-text'], values['--color-bg']],
                ['text on bg-alt', values['--color-text'], values['--color-bg-alt']],
                ['text on surface', values['--color-text'], values['--color-surface']],
                [
                  'secondary text on surface',
                  values['--color-text-secondary'],
                  values['--color-surface'],
                ],
                ['secondary text on bg', values['--color-text-secondary'], values['--color-bg']],
                [
                  'secondary text on bg-alt',
                  values['--color-text-secondary'],
                  values['--color-bg-alt'],
                ],
                ['on-primary on primary', values['--color-on-primary'], values['--color-primary']],
                ['accent on surface', values['--color-accent'], values['--color-surface']],
              ] as const
            ).map(([label, a, b]) =>
              /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b) ? (
                <div key={label}>
                  {label}: {contrast(a, b).toFixed(1)}:1{' '}
                  {contrast(a, b) >= 4.5 ? 'AA pass' : 'below AA'}
                </div>
              ) : null,
            )}
          </div>
          <textarea
            readOnly
            value={css}
            rows={11}
            style={{
              width: '100%',
              font: '12px monospace',
              background: 'var(--color-bg)',
              color: 'var(--color-text)',
            }}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="CSS to paste into globals.css"
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            <button style={btn} onClick={() => navigator.clipboard.writeText(css)}>
              Copy CSS
            </button>
            <button style={btn} onClick={reset}>
              Reset
            </button>
          </div>
          <p style={{ fontSize: 12, margin: '8px 0 0' }}>
            Paste into the :root block of src/app/globals.css to keep it.
          </p>
        </div>
      )}
      <button style={btn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        Colors
      </button>
    </div>
  )
}
