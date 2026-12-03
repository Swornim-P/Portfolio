export const SECTION_OPTIONS = [
  { value: 'hero', title: 'Hero (top banner)' },
  { value: 'about', title: 'About me' },
  { value: 'story', title: 'A little more about me (story)' },
  { value: 'services', title: 'Services' },
  { value: 'work', title: 'Work / Projects' },
  { value: 'research', title: 'Research and studies' },
  { value: 'skills', title: 'Skills' },
  { value: 'experience', title: 'Experience' },
  { value: 'education', title: 'Education' },
  { value: 'testimonials', title: 'Testimonials and logos' },
  { value: 'blog', title: 'Blog' },
  { value: 'contact', title: 'Contact' },
] as const

export type SectionKey = (typeof SECTION_OPTIONS)[number]['value']
export type SectionSetting = { _key?: string; section: SectionKey; visible?: boolean }

export const defaultSections: SectionSetting[] = SECTION_OPTIONS.map((o) => ({
  section: o.value,
  visible: true,
}))

/**
 * Editor-controlled order and visibility. Sections missing from the saved list are appended
 * (visible) so a newly added section never silently disappears.
 */
export function resolveSections(saved?: SectionSetting[] | null): SectionKey[] {
  const valid = new Set<string>(SECTION_OPTIONS.map((o) => o.value))
  const list = (saved ?? []).filter((s) => s?.section && valid.has(s.section))
  const seen = new Set(list.map((s) => s.section))
  const all = [...list]
  // A section missing from the saved list is inserted after its default predecessor.
  defaultSections.forEach((d, i) => {
    if (seen.has(d.section)) return
    const prev = defaultSections
      .slice(0, i)
      .reverse()
      .map((p) => all.findIndex((x) => x.section === p.section))
      .find((idx) => idx >= 0)
    all.splice(prev === undefined ? 0 : prev + 1, 0, d)
  })
  const unique = all.filter((s, i) => all.findIndex((x) => x.section === s.section) === i)
  return unique.filter((s) => s.visible !== false).map((s) => s.section)
}
