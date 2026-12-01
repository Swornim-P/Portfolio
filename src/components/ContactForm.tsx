'use client'

import { useRef, useState } from 'react'
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import type { Labels } from '@/sanity/types'

type Status = { kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string }
type Errors = Partial<Record<'name' | 'email' | 'message', string>>

export default function ContactForm({ labels: L }: { labels: Labels }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const widget = useRef<TurnstileInstance>(null)
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [errors, setErrors] = useState<Errors>({})

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    const next: Errors = {}
    if (!name) next.name = L.errName
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = L.errEmail
    if (message.length < 10) next.message = L.errMessage
    setErrors(next)
    if (Object.keys(next).length) return
    if (siteKey && !token) {
      setStatus({ kind: 'error', message: L.formVerify })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          message,
          website: String(data.get('website') ?? ''),
          token,
        }),
      })
      if (!res.ok) throw new Error('failed')
      form.reset()
      setStatus({ kind: 'ok', message: L.formSuccess })
    } catch {
      setStatus({ kind: 'error', message: L.formError })
    } finally {
      widget.current?.reset()
      setToken('')
    }
  }

  const field = (id: 'name' | 'email' | 'message', label: string, el: React.ReactNode) => (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      {el}
      {errors[id] && (
        <span id={`err-${id}`} className="field-error">
          {errors[id]}
        </span>
      )}
    </div>
  )
  const aria = (id: 'name' | 'email' | 'message') => ({
    'aria-invalid': !!errors[id],
    'aria-describedby': errors[id] ? `err-${id}` : undefined,
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="row gx-3 gy-4">
        <div className="col-md-6">
          {field(
            'name',
            L.formName,
            <input
              id="name"
              name="name"
              className="form-control"
              autoComplete="name"
              maxLength={100}
              required
              {...aria('name')}
            />,
          )}
        </div>
        <div className="col-md-6">
          {field(
            'email',
            L.formEmail,
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              autoComplete="email"
              maxLength={200}
              required
              {...aria('email')}
            />,
          )}
        </div>
        <div className="col-12">
          {field(
            'message',
            L.formMessage,
            <textarea
              id="message"
              name="message"
              rows={6}
              className="form-control"
              maxLength={3000}
              required
              {...aria('message')}
            />,
          )}
        </div>
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {siteKey && (
          <div className="col-12">
            <Turnstile
              ref={widget}
              siteKey={siteKey}
              options={{ theme: 'dark' }}
              onSuccess={setToken}
              onExpire={() => setToken('')}
              onError={() => setToken('')}
            />
          </div>
        )}
        <div className="col-12">
          <button className="px-btn dark w-100" type="submit" disabled={status.kind === 'sending'}>
            {status.kind === 'sending' ? L.formSending : L.formSend}
          </button>
        </div>
      </div>
      <div role="status" aria-live="polite">
        {status.message && <p className="form-status">{status.message}</p>}
      </div>
    </form>
  )
}
