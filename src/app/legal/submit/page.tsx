import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { PageIntro } from '@/components/PageIntro'
import { RecordList, RecordRow } from '@/components/record'
import { LegalIntakeForm } from '@/components/legal/LegalIntakeForm'
import { FORM_SPECS } from '@/lib/legal/forms'
import { LEGAL } from '@/lib/legal/config'
import { CASE_TYPES } from '@/lib/legal/intake'

export const metadata = { title: 'Legal and safety requests - The Green List', robots: { index: false } }

const DESK_EMAIL: Record<string, string> = {
  copyright: LEGAL.emails.copyright, privacy: LEGAL.emails.privacy, security: LEGAL.emails.security,
  accessibility: LEGAL.emails.accessibility,
}

export default async function LegalSubmitPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams
  const spec = type && Object.prototype.hasOwnProperty.call(FORM_SPECS, type) ? FORM_SPECS[type as keyof typeof FORM_SPECS] : null
  if (!spec) {
    return (
      <PageShell width="reading">
        <PageIntro eyebrow="Legal" title="Legal and safety requests" lede="Choose the request type. Every request is stored privately and receives a case reference." />
        <RecordList ariaLabel="Request types">
          {Object.entries(FORM_SPECS).map(([key, s]) => (
            <RecordRow key={key} href={`/legal/submit?type=${key}`} title={s.title} body={s.intro} />
          ))}
        </RecordList>
      </PageShell>
    )
  }
  const desk = CASE_TYPES[type as keyof typeof CASE_TYPES].desk
  return (
    <PageShell width="reading">
      <PageIntro eyebrow="Legal" title={spec.title} lede={spec.intro} meta={<Link className="gl-link" href="/legal/submit">All request types</Link>} />
      <LegalIntakeForm type={type!} fields={spec.fields} fallbackEmail={DESK_EMAIL[desk] ?? LEGAL.emails.legal} />
    </PageShell>
  )
}
