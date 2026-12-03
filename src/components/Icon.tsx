import { brandPaths, detectBrand } from '@/lib/socialIcons'

const paths = {
  'arrow-up-right': 'M7 17L17 7M8 7h9v9',
  download: 'M12 4v12m0 0l-4-4m4 4l4-4M5 20h14',
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  pin: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  quote: 'M10 7H6v5h3c0 3-1 4-3 5M20 7h-4v5h3c0 3-1 4-3 5',
} as const

export type IconName = keyof typeof paths

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  )
}

/** Official brand glyph for a social link; falls back to a generic link icon for unknown sites. */
export function SocialIcon({ url, label }: { url: string; label: string }) {
  const brand = detectBrand(url, label)
  if (!brand) {
    return (
      <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </svg>
    )
  }
  return (
    <svg className="social-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={brandPaths[brand]} />
    </svg>
  )
}
