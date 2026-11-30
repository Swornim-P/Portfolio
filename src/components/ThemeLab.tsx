'use client'

import { useEffect, useState } from 'react'

const TOKENS = ['--color-bg', '--color-surface', '--color-accent', '--color-text'] as const
const PALETTES = ['default', 'midnight', 'ink', 'royal', 'deep-teal'] as const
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
  const [depth, setDepth] = useState(55)
  const [palette, setPalette] = useState<string>('default')

  useEffect(() => {
    const root = document.documentElement
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) ?? 'null')
      if (saved?.palette && saved.palette !== 'default') root.setAttribute('data-palette', saved.palette)
      if (saved?.overrides) {
        for (const [k, v] of Object.entries(saved.overrides)) root.style.setProperty(k, v as string)
      }
      if (saved?.depth != null) root.style.setProperty('--depth', `${saved.depth}%`)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPalette(saved?.palette ?? 'default')
      setDepth(saved?.depth ?? 55)
    } catch {}
    setValues(read())
  }, [])

  function persist(next: { palette?: string; depth?: number; overrides?: Partial<Values> | null }) {
    const prev = JSON.parse(localStorage.getItem(STORAGE) ?? '{}')
    localStorage.setItem(STORAGE, JSON.stringify({ ...prev, ...next }))
  }

  function choosePalette(p: string) {
    const root = document.documentElement
    TOKENS.forEach((t) => root.style.removeProperty(t))
    if (p === 'default') root.removeAttribute('data-palette')
    else root.setAttribute('data-palette', p)
    setPalette(p)
    persist({ palette: p, overrides: null })
    setValues(read())
  }

  function setToken(t: (typeof TOKENS)[number], v: string) {
    document.documentElement.style.setProperty(t, v)
    const next = { ...(values as Values), [t]: v }
    setValues(next)
    const prev = JSON.parse(localStorage.getItem(STORAGE) ?? '{}')
    persist({ overrides: { ...(prev.overrides ?? {}), [t]: v } })
  }

  function changeDepth(v: number) {
    setDepth(v)
    document.documentElement.style.setProperty('--depth', `${v}%`)
    persist({ depth: v })
  }

  function reset() {
    localStorage.removeItem(STORAGE)
    document.documentElement.removeAttribute('style')
    document.documentElement.removeAttribute('data-palette')
    setPalette('default')
    setDepth(55)
    setValues(read())
  }

  const css = values
    ? `:root {\n${TOKENS.map((t) => `  ${t}: ${values[t]};`).join('\n')}\n  --depth: ${depth}%;\n}`
    : ''

  const box: React.CSSProperties = {
    position: 'fixed',
    right: 16,
    bottom: 16,
    zIndex: 1000,
    font: '14px/1.4 system-ui, sans-serif',
  }
  const panel: React.CSSProperties = {
    width: 300,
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
            {PALETTES.map((p) => (
              <button
                key={p}
                style={{ ...btn, background: palette === p ? 'var(--color-accent)' : 'var(--color-bg)' }}
                onClick={() => choosePalette(p)}
              >
                {p}
              </button>
            ))}
          </div>
          {TOKENS.map((t) => (
            <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(values[t]) ? values[t] : '#000000'}
                onChange={(e) => setToken(t, e.target.value)}
              />
              <span style={{ flex: 1 }}>{t.replace('--color-', '')}</span>
              <code>{values[t]}</code>
            </label>
          ))}
          <label style={{ display: 'block', margin: '10px 0' }}>
            Gradient depth: {depth}%
            <input
              type="range"
              min={0}
              max={100}
              value={depth}
              onChange={(e) => changeDepth(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </label>
          <div style={{ fontSize: 12, margin: '8px 0' }}>
            {(
              [
                ['text on bg', values['--color-text'], values['--color-bg']],
                ['text on surface', values['--color-text'], values['--color-surface']],
                ['accent on bg (decor only)', values['--color-accent'], values['--color-bg']],
              ] as const
            ).map(([label, a, b]) =>
              /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b) ? (
                <div key={label}>
                  {label}: {contrast(a, b).toFixed(1)}:1 {contrast(a, b) >= 4.5 ? 'AA pass' : 'below AA'}
                </div>
              ) : null,
            )}
          </div>
          <textarea
            readOnly
            value={css}
            rows={7}
            style={{ width: '100%', font: '12px monospace', background: 'var(--color-bg)', color: 'var(--color-text)' }}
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

