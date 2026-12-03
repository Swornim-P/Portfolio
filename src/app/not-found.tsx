import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
  // A 404 must not claim the home page as its canonical
  alternates: { canonical: null },
}

export default function NotFound() {
  return (
    <main
      id="main"
      className="section"
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}
    >
      <div className="container" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 800 }}>404</h1>
        <p>This page does not exist or has moved.</p>
        <p>
          <Link className="px-btn" href="/">
            Back to home
          </Link>
        </p>
      </div>
    </main>
  )
}
