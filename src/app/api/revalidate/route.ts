import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'

export const runtime = 'nodejs'

function validSecret(given: string | null): boolean {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Sanity webhook: POST with header `x-revalidate-secret`. */
export async function POST(req: Request) {
  if (!validSecret(req.headers.get('x-revalidate-secret'))) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  revalidateTag('sanity', { expire: 0 })
  revalidatePath('/', 'layout')
  return NextResponse.json({ ok: true })
}
