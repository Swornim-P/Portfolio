import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Resend } from 'resend'

export const runtime = 'nodejs'

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional().default(''), // honeypot
  token: z.string().min(1).max(4096),
})

// Best-effort per-instance limiter. Use a shared store (e.g. Upstash) or Vercel WAF for strict limits.
const hits = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_HITS = 5

function limited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > MAX_HITS
}

const fail = (status = 400) => NextResponse.json({ ok: false }, { status })
const stripBreaks = (s: string) => s.replace(/[\r\n]+/g, ' ')
const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

function sameOrigin(req: Request): boolean {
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

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (limited(ip)) return fail(429)

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail()
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return fail()
  const { name, email, message, token } = parsed.data

  const secret = process.env.TURNSTILE_SECRET_KEY
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!secret || !apiKey || !to || !from) return fail(500)

  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  })
    .then((r) => r.json() as Promise<{ success: boolean; hostname?: string }>)
    .catch(() => null)
  if (!verify?.success) return fail()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const expectedHost = siteUrl ? new URL(siteUrl).hostname : null
  const isTestHost = verify.hostname === 'example.com' // Cloudflare test keys
  if (
    process.env.NODE_ENV === 'production' &&
    expectedHost &&
    verify.hostname !== expectedHost &&
    !isTestHost
  ) {
    return fail()
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: stripBreaks(email),
    subject: `Portfolio message from ${stripBreaks(name)}`,
    html: `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    text: `${name} (${email})\n\n${message}`,
  })
  if (error) return fail(502)
  return NextResponse.json({ ok: true })
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: 'POST' } })
}
