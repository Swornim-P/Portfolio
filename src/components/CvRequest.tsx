'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import type { Labels } from '@/sanity/types'

type Status = { kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string }

/**
 * "Download CV" button. The CV has no public URL: the visitor enters an email in a modal and the
 * file is sent to that address by /api/cv.
 */
export default function CvRequest({
  labels: L,
  className,
  children,
}: {
  labels: Labels
  className?: string
  children: ReactNode
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const widget = useRef<TurnstileInstance>(null)
  const emailInput = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(false)
    setStatus({ kind: 'idle' })
    setError('')
    setToken('')
  }

  useEffect(() => {
    if (!open) return
    emailInput.current?.focus()
    const button = trigger.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setStatus({ kind: 'idle' })
        setError('')
        setToken('')
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      button?.focus()
    }
  }, [open])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(L.errEmail)
      return
    }
    setError('')
    if (siteKey && !token) {
      setStatus({ kind: 'error', message: L.formVerify })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website: String(data.get('website') ?? ''), token }),
      })
      if (!res.ok) throw new Error('failed')
      setStatus({ kind: 'ok', message: L.cvSuccess })
    } catch {
      setStatus({ kind: 'error', message: L.formError })
    } finally {
      widget.current?.reset()
      setToken('')
    }
  }

  return (
    <>
      <button ref={trigger} type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open &&
        createPortal(
          <div className="modal-backdrop-px" onClick={close}>
            <div
              className="px-modal narrow"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cv-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                type="button"
                aria-label={L.closeLabel}
                onClick={close}
              >
                &times;
              </button>
              <h2 id="cv-modal-title" className="cv-modal-title">
                {L.cvModalTitle}
              </h2>
              {status.kind === 'ok' ? (
                <p className="form-status" role="status">
                  {status.message}
                </p>
              ) : (
                <form onSubmit={onSubmit} noValidate>
                  <p>{L.cvModalText}</p>
                  <div className="form-group">
                    <label className="form-label" htmlFor="cv-email">
                      {L.cvEmail}
                    </label>
                    <input
                      ref={emailInput}
                      id="cv-email"
                      name="email"
                      type="email"
                      className="form-control"
                      autoComplete="email"
                      maxLength={200}
                      required
                      aria-invalid={!!error}
                      aria-describedby={error ? 'cv-email-err' : undefined}
                    />
                    {error && (
                      <span id="cv-email-err" className="field-error">
                        {error}
                      </span>
                    )}
                  </div>
                  <div className="hp" aria-hidden="true">
                    <label>
                      Website
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>
                  {siteKey && (
                    <div className="mt-3">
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
                  <button
                    className="px-btn dark w-100 mt-3"
                    type="submit"
                    disabled={status.kind === 'sending'}
                  >
                    {status.kind === 'sending' ? L.formSending : L.cvSend}
                  </button>
                  <div role="status" aria-live="polite">
                    {status.message && <p className="form-status">{status.message}</p>}
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
