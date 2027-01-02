'use client'

import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { getSupabaseUrl } from '@/lib/supabase/env'

type PendingFactor = { id: string; secret: string }

export default function OwnerMfa({ ownerId }: { ownerId: string }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const [factorId, setFactorId] = useState<string | null>(null)
  const [pending, setPending] = useState<PendingFactor | null>(null)
  const [code, setCode] = useState('')
  const inFlight = useRef(false)
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function assertOwner() {
    if (getSupabaseUrl() !== 'https://otmaxtjstvbfckpgbwdi.supabase.co') {
      throw new Error('Wrong environment')
    }
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || user?.id !== ownerId) throw new Error('Session changed')
    const { data, error } = await supabase.rpc('is_platform_owner')
    if (error || data !== true) throw new Error('Owner validation failed')
    return user
  }

  async function prepare() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    setNotice('')
    setVerified(false)
    try {
      await assertOwner()
      const { data, error } = await supabase.auth.mfa.listFactors()
      if (error || !data) throw new Error('Unable to list factors')
      const existing = data.totp.find((f) => f.status === 'verified')
      if (existing) {
        setFactorId(existing.id)
        setNotice('Enter the code from your enrolled authenticator.')
        return
      }
      // Avoid silently replacing or removing an existing factor.
      if (data.all.length > 0) {
        setError('An existing or unfinished security factor needs review. No new factor was created.')
        return
      }
      const enrolled = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Green List staging owner' })
      if (enrolled.error || !enrolled.data) throw new Error('Unable to enroll factor')
      setPending({ id: enrolled.data.id, secret: enrolled.data.totp.secret })
      setFactorId(enrolled.data.id)
    } catch {
      setError('Unable to prepare verification. Confirm your staging owner session and try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!factorId || !/^\d{6}$/.test(code)) return
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await assertOwner()
      const challenge = await supabase.auth.mfa.challenge({ factorId })
      if (challenge.error || !challenge.data) throw new Error('Challenge failed')
      const result = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code,
      })
      if (result.error) throw new Error('Verification failed')
      setPending(null)
      const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (assurance.error || assurance.data?.currentLevel !== 'aal2') throw new Error('AAL2 not confirmed')
      setFactorId(null)
      setVerified(true)
    } catch {
      setError('Verification was not confirmed. Check your authenticator code and try again.')
    } finally {
      setCode('')
      inFlight.current = false
      setBusy(false)
    }
  }

  async function cancelPending() {
    if (!pending) return
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      // getUser reads Auth directly, including changes from another tab.
      const user = await assertOwner()
      const factor = user.factors?.find((item) => item.id === pending.id)
      if (factor?.factor_type !== 'totp' || factor.status !== 'unverified') {
        setPending(null)
        setFactorId(null)
        setCode('')
        throw new Error('Factor changed')
      }
      const result = await supabase.auth.mfa.unenroll({ factorId: pending.id })
      if (result.error) throw new Error('Unable to cancel')
      setPending(null)
      setFactorId(null)
      setCode('')
      setNotice('Unfinished enrollment cancelled.')
    } catch {
      setError('Unable to cancel the unfinished enrollment. Do not discard your setup key until it has been reviewed.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <main className="auth-stage min-h-screen px-4 py-16">
      <section className="gl-panel mx-auto max-w-md p-8">
        <p className="greenlist-eyebrow">Staging · owner security</p>
        <h1 className="greenlist-page-title mt-3">Authenticator setup</h1>
        <p className="mt-3 text-sm leading-6">
          Set up or test your second factor on the staging owner account. This does not change production access or activate a new authority.
        </p>
        {error && <div className="gl-notice gl-notice--alert mt-4" role="alert">{error}</div>}
        {notice && <div className="gl-notice mt-4" role="status">{notice}</div>}
        {verified ? (
          <div className="gl-notice gl-notice--confirmed mt-6" role="status">
            Authenticator verified. This staging session has AAL2. Root authorization enforcement has not been enabled.
          </div>
        ) : factorId === null ? (
          <Button className="mt-6 w-full" onClick={prepare} disabled={busy}>
            {busy ? 'Checking…' : 'Set up or verify authenticator'}
          </Button>
        ) : (
          <form onSubmit={verify} className="mt-6 grid gap-4">
            {pending && (
              <div className="gl-field">
                <p className="text-sm">In your authenticator app, choose manual setup, select time-based codes, and enter this key.</p>
                <p className="break-all font-mono text-sm" data-private="true">{pending.secret}</p>
                <p className="text-sm">Keep this key private. Do not send it in chat, save it in a screenshot, or share it.</p>
              </div>
            )}
            <label className="gl-label" htmlFor="owner-otp">Six-digit authenticator code</label>
            <Input id="owner-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required data-private="true" />
            <Button type="submit" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : 'Verify code'}</Button>
            {pending && <Button type="button" variant="outline" onClick={cancelPending} disabled={busy}>Cancel unfinished setup</Button>}
          </form>
        )}
      </section>
    </main>
  )
}
