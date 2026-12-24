'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Field, FormActions, Input, Notice, Select, Textarea } from '@/components/record'
import type { FieldSpec } from '@/lib/legal/forms'

export function LegalIntakeForm({ type, fields, fallbackEmail }: { type: string; fields: FieldSpec[]; fallbackEmail: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [caseRef, setCaseRef] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const body: Record<string, unknown> = { type, company_website: form.get('company_website') || '' }
    for (const f of fields) {
      if (f.kind === 'check') body[f.name] = form.get(f.name) === 'on'
      else if (f.kind === 'multi') body[f.name] = form.getAll(f.name)
      else if (f.kind === 'urls') body[f.name] = String(form.get(f.name) || '').split(/\s+/).filter(Boolean)
      else body[f.name] = String(form.get(f.name) || '')
    }
    setBusy(true)
    try {
      const res = await fetch('/api/legal-intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const payload = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(payload?.error || 'The request could not be submitted.')
      setCaseRef(payload.caseRef)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The request could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  if (caseRef) {
    return (
      <Notice tone="info" title={`Received. Case reference ${caseRef}`}>
        Your request is stored privately. Keep this reference for any follow-up. We will contact you at the email you gave.
      </Notice>
    )
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate={false}>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px' }}>
        <label htmlFor="company_website">Leave blank</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      {fields.map((f) => {
        const id = `f-${f.name}`
        if (f.kind === 'check')
          return (
            <label key={f.name} htmlFor={id} className="flex items-start gap-3 text-sm">
              <input id={id} name={f.name} type="checkbox" className="mt-1" required={f.required} />
              <span>{f.label}{f.required ? ' *' : ''}</span>
            </label>
          )
        if (f.kind === 'multi')
          return (
            <fieldset key={f.name} className="gl-field">
              <legend className="gl-label">{f.label}{f.required ? ' *' : ''}</legend>
              {f.options.map(([v, l]) => (
                <label key={v} className="flex items-center gap-3 text-sm">
                  <input type="checkbox" name={f.name} value={v} /> {l}
                </label>
              ))}
            </fieldset>
          )
        return (
          <Field key={f.name} label={f.label} htmlFor={id} required={f.required} help={'help' in f ? f.help : undefined}>
            {f.kind === 'select' ? (
              <Select id={id} name={f.name} required={f.required} defaultValue="">
                <option value="" disabled>Choose one</option>
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            ) : f.kind === 'textarea' || f.kind === 'urls' ? (
              <Textarea id={id} name={f.name} required={f.required} rows={f.kind === 'urls' ? 3 : 6} />
            ) : (
              <Input id={id} name={f.name} type={f.kind} required={f.required} />
            )}
          </Field>
        )
      })}
      <p className="gl-help">
        Submissions are handled under the <Link className="gl-link" href="/legal/privacy">Privacy Policy</Link>. If this form fails, email {fallbackEmail}.
      </p>
      {error ? <p role="alert" className="gl-limitations">{error} You can also email {fallbackEmail}.</p> : null}
      <FormActions>
        <Button type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit'}</Button>
      </FormActions>
    </form>
  )
}
