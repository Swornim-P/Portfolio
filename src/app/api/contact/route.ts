import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Resend } from 'resend'
import {
  clientIp,
  createLimiter,
  escapeHtml,
  fail,
  sameOrigin,
  stripBreaks,
  verifyTurnstile,
} from '@/lib/guard'

export const runtime = 'nodejs'

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional().default(''), // honeypot
  token: z.string().min(1).max(4096),
})

const limited = createLimiter(5, 10 * 60 * 1000)

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403)
  const ip = clientIp(req)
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

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!process.env.TURNSTILE_SECRET_KEY || !apiKey || !to || !from) return fail(500)

  if (!(await verifyTurnstile(token, ip))) return fail()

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
