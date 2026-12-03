import { NextResponse } from 'next/server'

/** Shared abuse protection for public form endpoints: same-origin check, rate limit, Turnstile. */

export const fail = (status = 400) => NextResponse.json({ ok: false }, { status })

export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return false
  try {
    const o = new URL(origin)
    const allowed = process.env.NEXT_PUBLIC_SITE_URL
    if (allowed && o.origin === new URL(allowed).origin) return true
    return o.host === req.headers.get('host')
  } catch {
    return false
  }
}

export const clientIp = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'

/** Best-effort per-instance limiter. Use a shared store (e.g. Upstash) or Vercel WAF for strict limits. */
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>()
  return (key: string): boolean => {
    const now = Date.now()
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    recent.push(now)
    hits.set(key, recent)
    if (hits.size > 5000) hits.clear()
    return recent.length > max
  }
}

/** Verifies a Cloudflare Turnstile token and that it was issued for this site's hostname. */
export async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return false
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  })
    .then((r) => r.json() as Promise<{ success: boolean; hostname?: string }>)
    .catch(() => null)
  if (!verify?.success) return false

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const expectedHost = siteUrl ? new URL(siteUrl).hostname : null
  const isTestHost = verify.hostname === 'example.com' // Cloudflare test keys
  return !(
    process.env.NODE_ENV === 'production' &&
    expectedHost &&
    verify.hostname !== expectedHost &&
    !isTestHost
  )
}

export const stripBreaks = (s: string) => s.replace(/[\r\n]+/g, ' ')
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
