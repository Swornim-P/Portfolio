'use client'

import { useEffect } from 'react'
import { insert, type ArrayOfObjectsInputProps } from 'sanity'
import { SECTION_OPTIONS } from '@/lib/sections'

type Item = { _key: string; section?: string }

/**
 * Default array input, plus: any section that exists in the code but is missing from the saved
 * list is added (visible) at its default position, so new sections can always be dragged around.
 */
export function SectionsInput(props: ArrayOfObjectsInputProps) {
  const { value, onChange, readOnly } = props

  useEffect(() => {
    if (readOnly || !Array.isArray(value)) return
    const items = value as Item[]
    const have = new Set(items.map((i) => i.section))
    const idx = SECTION_OPTIONS.findIndex((o) => !have.has(o.value))
    if (idx < 0) return
    const missing = SECTION_OPTIONS[idx]
    let after = -1
    for (let j = idx - 1; j >= 0 && after < 0; j--) {
      after = items.findIndex((i) => i.section === SECTION_OPTIONS[j].value)
    }
    const item = {
      _key: `s-${missing.value}`,
      _type: 'sectionItem',
      section: missing.value,
      visible: true,
    }
    onChange(after < 0 ? insert([item], 'before', [0]) : insert([item], 'after', [after]))
  }, [value, readOnly, onChange])

  return props.renderDefault(props)
}
