import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Resend } from 'resend'
import { loadCv } from '@/lib/cv'
import {
  clientIp,
  createLimiter,
  escapeHtml,
  fail,
  sameOrigin,
  stripBreaks,
  verifyTurnstile,
} from '@/lib/guard'
import { getHomeContent } from '@/lib/content'

export const runtime = 'nodejs'

const schema = z.object({
  email: z.string().trim().email().max(200),
  website: z.string().max(0).optional().default(''), // honeypot
  token: z.string().min(1).max(4096),
})

// Sending mail to an arbitrary address is spam-relay territory, so limits are tight:
// per IP, and per recipient so one inbox cannot be flooded from many IPs.
const ipLimited = createLimiter(3, 10 * 60 * 1000)
const emailLimited = createLimiter(2, 60 * 60 * 1000)

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403)
  const ip = clientIp(req)
  if (ipLimited(ip)) return fail(429)

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail()
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return fail()
  const { email, token } = parsed.data
  if (emailLimited(email.toLowerCase())) return fail(429)

  const apiKey = process.env.RESEND_API_KEY
  const notify = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!process.env.TURNSTILE_SECRET_KEY || !apiKey || !notify || !from) return fail(500)

  if (!(await verifyTurnstile(token, ip))) return fail()

  const [cv, content] = await Promise.all([loadCv(), getHomeContent()])
  if (!cv) {
    console.error('CV request failed: no CV found. Upload one in Studio: Site settings > CV (PDF).')
    return fail(500)
  }
  const name = content.settings.siteName

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: `${stripBreaks(name)} <${from}>`,
    to: email,
    replyTo: notify,
    subject: `${stripBreaks(name)} - CV`,
    text: `Hello,\n\nThanks for your interest. My CV is attached.\n\nIf you would like to talk, just reply to this email.\n\n${name}`,
    html: `<p>Hello,</p><p>Thanks for your interest. My CV is attached.</p><p>If you would like to talk, just reply to this email.</p><p>${escapeHtml(name)}</p>`,
    attachments: [{ filename: cv.filename, content: cv.content }],
  })
  if (error) return fail(502)

  // Tell the owner who asked. Best effort: a failure here must not fail the visitor's request.
  await resend.emails
    .send({
      from,
      to: notify,
      subject: 'CV requested from the portfolio',
      text: `CV sent to: ${stripBreaks(email)}`,
    })
    .catch(() => null)

  return NextResponse.json({ ok: true })
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: 'POST' } })
}
