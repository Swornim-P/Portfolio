export const SECTION_OPTIONS = [
  { value: 'hero', title: 'Hero (top banner)' },
  { value: 'about', title: 'About me' },
  { value: 'services', title: 'Services' },
  { value: 'work', title: 'Work / Projects' },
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
  const all = [...list, ...defaultSections.filter((d) => !seen.has(d.section))]
  const unique = all.filter((s, i) => all.findIndex((x) => x.section === s.section) === i)
  return unique.filter((s) => s.visible !== false).map((s) => s.section)
}
