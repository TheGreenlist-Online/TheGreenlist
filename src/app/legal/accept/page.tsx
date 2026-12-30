import { PageShell } from '@/components/PageShell'
import { PageIntro } from '@/components/PageIntro'
import { AcceptanceForm } from './acceptance-form'
import { LEGAL, POLICY_VERSIONS } from '@/lib/legal/config'

export const metadata = { title: 'Accept terms - The Green List', robots: { index: false } }

export default function AcceptPage() {
  return (
    <PageShell width="reading">
      <PageIntro eyebrow="Legal" title="Accept the current terms" lede={`Account holders must accept the current Terms of Service (version ${POLICY_VERSIONS.terms}) and Privacy Policy (version ${POLICY_VERSIONS.privacy}) and confirm they are at least ${LEGAL.minimumAge} before submitting reports, documents, or discussion.`} />
      <AcceptanceForm termsVersion={POLICY_VERSIONS.terms} privacyVersion={POLICY_VERSIONS.privacy} minimumAge={LEGAL.minimumAge} />
    </PageShell>
  )
}
