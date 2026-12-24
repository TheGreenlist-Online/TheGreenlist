import { PageShell } from '@/components/PageShell'
import { PageIntro } from '@/components/PageIntro'
import { Ledger, Notice, RecordList, RecordRow } from '@/components/record'
import { LEGAL } from '@/lib/legal/config'

export const metadata = {
  title: 'Legal and compliance - The Green List',
  description: 'Terms, privacy, disclosures, and copyright policy for The Green List.',
}

const DOCUMENTS = [
  { title: 'Terms of Service', href: '/legal/terms', body: 'Eligibility, accounts, submissions licence, enforcement, disclaimers, liability, and governing law.' },
  { title: 'Privacy Policy', href: '/legal/privacy', body: 'What is collected, which providers receive it, retention periods, and how to exercise privacy rights.' },
  { title: 'Acceptable Use Policy', href: '/legal/acceptable-use', body: 'Prohibited commerce, content, and technical conduct.' },
  { title: 'Community and Moderation Standards', href: '/legal/community-standards', body: 'Review states, the enforcement ladder, notice, and appeals.' },
  { title: 'Copyright (DMCA) Policy', href: '/legal/dmca', body: 'Designated agent, takedown and counter-notice requirements, and repeat-infringer policy.' },
  { title: 'Medical and Informational Disclaimer', href: '/legal/disclaimer', body: 'Not medical or legal advice; no safety certification.' },
  { title: 'AI Processing Disclosure', href: '/legal/ai', body: 'Where AI is used, what it sees, and what it never decides.' },
  { title: 'Cookie and Tracking Disclosure', href: '/legal/cookies', body: 'Only necessary storage; no advertising trackers.' },
  { title: 'Business Right of Reply and Corrections', href: '/legal/right-of-reply', body: 'How named businesses reply, dispute, and attest ownership.' },
  { title: 'Responsible Disclosure Policy', href: '/legal/security', body: 'How to report a vulnerability, with good-faith safe harbour.' },
  { title: 'Accessibility Statement', href: '/legal/accessibility', body: 'WCAG 2.1 AA commitment, known limitations, and feedback.' },
  { title: 'Paid relationships disclosure', href: '/legal/ftc', body: 'Where any compensated placement would be disclosed, and the standard that applies.' },
  { title: 'Funding and Independence', href: '/about/funding', body: 'Who pays for the work and what money cannot buy.' },
  { title: 'Legal and safety request forms', href: '/legal/submit', body: 'Copyright, privacy, abuse, appeals, corrections, security, accessibility, and business attestation.' },
]

export default function LegalHub() {
  return (
    <PageShell width="reading">
      <PageIntro
        eyebrow="Legal"
        title="Legal and compliance"
        lede="The documents that govern the platform, and the standing notices that apply to every page."
        meta={
          <span>
            <strong>Contact</strong> {LEGAL.emails.legal}
          </span>
        }
      />

      <Notice tone="info" className="mt-2" title="The Green List is not a marketplace, dispensary, or e-commerce platform.">
        It does not sell, distribute, ship, arrange delivery of, order, or facilitate the sale of cannabis products in any form. The
        platform publishes business records, reviewed report outcomes, source-linked Learn resources, aggregated outlet coverage, and
        the discussion attached to those records.
      </Notice>

      <section className="mt-8" aria-label="Documents">
        <RecordList ariaLabel="Legal documents">
          {DOCUMENTS.map((doc) => (
            <RecordRow key={doc.href} href={doc.href} title={doc.title} body={doc.body} />
          ))}
        </RecordList>
      </section>

      <div className="mt-8">
        <Ledger
          title="Standing notices"
          rows={[
            {
              label: 'Age',
              value: `Use of the site is limited to people at least ${LEGAL.minimumAge} years of age or the minimum legal age in their jurisdiction if higher. Account holders confirm their age when accepting the Terms.`,
            },
            {
              label: 'Jurisdiction',
              value: 'Cannabis regulation varies by state and locality. Records state the jurisdiction they concern; consult the relevant regulator for current law.',
            },
            {
              label: 'Submitted content',
              value: 'Reports are private on receipt and are published only as reviewed, source-backed findings. Discussion is published for documentation and review; it is not a finding of The Green List.',
            },
            {
              label: 'Moderation',
              value: 'Published standards are enforced against harassment, defamation, and unlawful activity. The enforcement ladder is set out in the Terms of use.',
            },
            {
              label: 'Legal notices',
              value: `Copyright notices: ${LEGAL.emails.copyright}. Privacy requests: ${LEGAL.emails.privacy}. Other legal notices: ${LEGAL.emails.legal}. Or use the request forms, which issue a case reference.`,
            },
          ]}
        />
      </div>
    </PageShell>
  )
}
