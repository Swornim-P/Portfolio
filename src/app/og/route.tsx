import { ImageResponse } from 'next/og'
import { getHomeContent } from '@/lib/content'

const size = { width: 1200, height: 630 }
export const revalidate = 3600

/** Social share card, generated from the CMS. Used when no share image is set in Site settings. */
export async function GET() {
  const { settings, hero } = await getHomeContent()
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
        background: 'white',
        color: 'black',
      }}
    >
      <div style={{ fontSize: 28, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.6 }}>
        Portfolio
      </div>
      <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, marginTop: 16 }}>
        {settings.siteName}
      </div>
      <div style={{ fontSize: 40, marginTop: 28, opacity: 0.8 }}>{hero.role}</div>
    </div>,
    size,
  )
}
