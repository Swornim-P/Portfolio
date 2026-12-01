'use client'

import { useEffect, useId, useState } from 'react'
import {
  DEFAULT_PALETTE,
  PALETTES,
  applyPalette,
  isPalette,
  savedPalette,
  type PaletteId,
} from '@/lib/palettes'

/** Dropdown that lets visitors pick any palette. The choice is remembered in this browser. */
export default function PalettePicker({ label = 'Theme' }: { label?: string }) {
  const id = useId()
  const [value, setValue] = useState<PaletteId>(DEFAULT_PALETTE)

  useEffect(() => {
    const saved = savedPalette()
    applyPalette(saved)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(saved)
  }, [])

  return (
    <div className="palette-picker">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          if (!isPalette(e.target.value)) return
          setValue(e.target.value)
          applyPalette(e.target.value)
        }}
      >
        {PALETTES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  )
}
