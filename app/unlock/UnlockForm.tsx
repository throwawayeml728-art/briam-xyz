'use client'

import { FormEvent, useState } from 'react'
import { safeNextPath } from '@/lib/site-auth'

export default function UnlockForm({ next }: { next: string }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        window.location.assign(safeNextPath(next))
        return
      }
      const data = await res.json().catch(() => null)
      setError((data && typeof data.error === 'string' && data.error) || 'Incorrect password.')
      setPassword('')
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="unlock-form" onSubmit={onSubmit} noValidate>
      <label className="sr-only" htmlFor="unlock-password">Password</label>
      <input
        id="unlock-password"
        className="unlock-input"
        type="password"
        name="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'unlock-error' : undefined}
      />
      <button className="shell-btn shell-btn--solid unlock-btn" type="submit" disabled={busy}>
        Enter
      </button>
      <p id="unlock-error" className="unlock-error" role="alert" aria-live="polite">
        {error ?? ''}
      </p>
    </form>
  )
}
