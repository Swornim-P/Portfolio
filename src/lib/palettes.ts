/** Palettes users can choose from. Values live in src/styles/palettes.css; the default lives in :root (globals.css). */
export const DEFAULT_PALETTE = 'white-black'
export const PALETTE_STORAGE = 'palette'

export const PALETTES = [
  { id: 'white-black', label: 'White & black' },
  { id: 'black-white', label: 'Black & white' },
  { id: 'peach', label: 'Peach' },
  { id: 'mint', label: 'Mint' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'sky', label: 'Sky' },
  { id: 'butter', label: 'Butter' },
  { id: 'rose', label: 'Rose' },
  { id: 'paper', label: 'Paper' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'ink', label: 'Ink' },
  { id: 'royal', label: 'Royal' },
  { id: 'deep-teal', label: 'Deep teal' },
  { id: 'forest', label: 'Forest' },
  { id: 'plum', label: 'Plum' },
] as const

export type PaletteId = (typeof PALETTES)[number]['id']

export function isPalette(id: unknown): id is PaletteId {
  return PALETTES.some((p) => p.id === id)
}

/** Reads the saved palette (falls back to the default). Browser only. */
export function savedPalette(): PaletteId {
  try {
    const v = localStorage.getItem(PALETTE_STORAGE)
    return isPalette(v) ? v : DEFAULT_PALETTE
  } catch {
    return DEFAULT_PALETTE
  }
}

/** Applies a palette to the page and remembers it. Browser only. */
export function applyPalette(id: PaletteId) {
  const root = document.documentElement
  if (id === DEFAULT_PALETTE) root.removeAttribute('data-palette')
  else root.setAttribute('data-palette', id)
  try {
    if (id === DEFAULT_PALETTE) localStorage.removeItem(PALETTE_STORAGE)
    else localStorage.setItem(PALETTE_STORAGE, id)
  } catch {}
}
