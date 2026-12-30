'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FormActions, Notice } from '@/components/record'

export function AcceptanceForm({ termsVersion, privacyVersion, minimumAge }: { termsVersion: string; privacyVersion: string; minimumAge: number }) {
  const [state, setState] = useState<'loading' | 'signed_out' | 'needed' | 'accepted'>('loading')
  const [error, setError] = useState('')
  const [justAccepted, setJustAccepted] = useState(false)
  const confirmation = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/legal/acceptance').then(async (r) => {
      if (r.status === 401) return setState('signed_out')
      const p = await r.json().catch(() => ({}))
      setState(p.accepted ? 'accepted' : 'needed')
    }).catch(() => setState('needed'))
  }, [])

  // The form is replaced on success, so move focus to the confirmation.
  useEffect(() => {
    if (justAccepted) confirmation.current?.focus()
  }, [justAccepted])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const res = await fetch('/api/legal/acceptance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ termsVersion, privacyVersion, ageConfirmed: f.get('age') === 'on' && f.get('terms') === 'on' }),
    })
    if (res.ok) {
      setState('accepted')
      setJustAccepted(true)
    } else setError((await res.json().catch(() => ({})))?.error || 'Could not record acceptance.')
  }

  if (state === 'loading') return <p className="gl-help">Checking your acceptance status…</p>
  if (state === 'signed_out') return <Notice tone="info" title="Sign in required"><Link className="gl-link" href="/auth/login">Sign in</Link> to accept the terms.</Notice>
  if (state === 'accepted') return <div ref={confirmation} tabIndex={-1}><Notice tone="info" title="Accepted">You have accepted the current versions. A dated record is kept with your account.</Notice></div>
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <label className="flex items-start gap-3 text-sm"><input name="age" type="checkbox" className="mt-1" required /> <span>I am at least {minimumAge} years old, or the minimum legal age for cannabis where I live if higher.</span></label>
      <label className="flex items-start gap-3 text-sm"><input name="terms" type="checkbox" className="mt-1" required /> <span>I agree to the <Link className="gl-link" href="/legal/terms">Terms of Service</Link>, <Link className="gl-link" href="/legal/acceptable-use">Acceptable Use Policy</Link>, and <Link className="gl-link" href="/legal/community-standards">Community Standards</Link>, and I have read the <Link className="gl-link" href="/legal/privacy">Privacy Policy</Link>.</span></label>
      {error ? <p role="alert" className="gl-limitations">{error}</p> : null}
      <FormActions><Button type="submit">Accept and continue</Button></FormActions>
    </form>
  )
}
