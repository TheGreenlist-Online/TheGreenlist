import type { CaseType } from './intake'

export type FieldSpec =
  | { name: string; label: string; kind: 'text' | 'email' | 'tel' | 'url'; required?: boolean; help?: string }
  | { name: string; label: string; kind: 'textarea'; required?: boolean; help?: string }
  | { name: string; label: string; kind: 'urls'; required?: boolean; help?: string }
  | { name: string; label: string; kind: 'select'; options: [string, string][]; required?: boolean }
  | { name: string; label: string; kind: 'multi'; options: [string, string][]; required?: boolean }
  | { name: string; label: string; kind: 'check'; required?: boolean }

const who: FieldSpec[] = [
  { name: 'name', label: 'Full legal name', kind: 'text', required: true },
  { name: 'email', label: 'Email', kind: 'email', required: true },
]

export const FORM_SPECS: Record<Exclude<CaseType, 'contact'>, { title: string; intro: string; fields: FieldSpec[] }> = {
  dmca_notice: {
    title: 'Copyright takedown notice',
    intro: 'Notice under 17 U.S.C. § 512(c)(3). Every field marked * is a legal requirement. The notice may be forwarded to the person who posted the material.',
    fields: [...who,
      { name: 'address', label: 'Mailing address', kind: 'textarea', required: true },
      { name: 'phone', label: 'Telephone', kind: 'tel', required: true },
      { name: 'onBehalfOf', label: 'Copyright owner, if you are an authorised agent', kind: 'text' },
      { name: 'copyrightedWork', label: 'Copyrighted work claimed to be infringed', kind: 'textarea', required: true, help: 'Describe the work, or give a link to an authorised copy.' },
      { name: 'infringingUrls', label: 'URLs of the infringing material on The Green List', kind: 'urls', required: true, help: 'One URL per line.' },
      { name: 'goodFaith', label: 'I have a good faith belief that use of the material in the manner complained of is not authorised by the copyright owner, its agent, or the law.', kind: 'check', required: true },
      { name: 'accuracyPerjury', label: 'The information in this notice is accurate, and under penalty of perjury, I am the copyright owner or authorised to act on behalf of the owner.', kind: 'check', required: true },
      { name: 'misrepresentationAck', label: 'I understand that under 17 U.S.C. § 512(f) I may be liable for damages if I knowingly materially misrepresent that material is infringing.', kind: 'check', required: true },
      { name: 'signature', label: 'Electronic signature (type your full legal name)', kind: 'text', required: true }],
  },
  dmca_counter: {
    title: 'Copyright counter-notice',
    intro: 'Counter-notice under 17 U.S.C. § 512(g)(3). Your counter-notice, including your contact details, will be sent to the person who filed the original notice.',
    fields: [...who,
      { name: 'address', label: 'Mailing address', kind: 'textarea', required: true },
      { name: 'phone', label: 'Telephone', kind: 'tel', required: true },
      { name: 'originalCaseRef', label: 'Case reference from our removal notice', kind: 'text' },
      { name: 'removedMaterial', label: 'Material that was removed', kind: 'textarea', required: true },
      { name: 'removedUrls', label: 'Where the material appeared before removal', kind: 'urls', required: true, help: 'One URL per line.' },
      { name: 'mistakePerjury', label: 'Under penalty of perjury, I have a good faith belief that the material was removed or disabled as a result of mistake or misidentification.', kind: 'check', required: true },
      { name: 'jurisdictionConsent', label: 'I consent to the jurisdiction of the Federal District Court for the judicial district in which my address is located, or, if my address is outside the United States, any judicial district in which The Green List may be found.', kind: 'check', required: true },
      { name: 'acceptService', label: 'I will accept service of process from the person who provided the original notice or their agent.', kind: 'check', required: true },
      { name: 'signature', label: 'Electronic signature (type your full legal name)', kind: 'text', required: true }],
  },
  privacy_request: {
    title: 'Privacy rights request',
    intro: 'Request access to, a copy of, correction of, or deletion of your personal information, or opt out of sale. We verify identity by email before acting and respond within 45 days. Signed-in users can also export data and request closure in Settings.',
    fields: [...who,
      { name: 'requestTypes', label: 'What are you requesting?', kind: 'multi', required: true, options: [['access', 'Access what you hold about me'], ['export', 'A portable copy'], ['correction', 'Correct inaccurate information'], ['deletion', 'Delete my information'], ['opt_out_sale', 'Do not sell or share (including Nevada NRS 603A.345)'], ['limit_sensitive', 'Limit use of sensitive information'], ['appeal', 'Appeal a previous decision']] },
      { name: 'accountEmail', label: 'Account email, if different', kind: 'email' },
      { name: 'state', label: 'State of residence', kind: 'text' },
      { name: 'details', label: 'Details', kind: 'textarea', required: true },
      { name: 'agentAuthorization', label: 'I am an authorised agent submitting for someone else and can provide written permission.', kind: 'check' },
      { name: 'identityAck', label: 'I understand The Green List must verify my identity before acting on this request.', kind: 'check', required: true }],
  },
  abuse_report: {
    title: 'Abuse and harassment report',
    intro: 'Report harassment, threats, doxxing, impersonation, attempted cannabis transactions, or other violations. Reports are private. For immediate danger call 911.',
    fields: [...who,
      { name: 'affectedUrl', label: 'Affected record, post, or profile URL', kind: 'url', required: true },
      { name: 'category', label: 'Violation', kind: 'select', required: true, options: [['harassment', 'Harassment'], ['threat', 'Threat of violence'], ['doxxing', 'Private information exposed'], ['impersonation', 'Impersonation'], ['hate', 'Hate speech'], ['commerce', 'Cannabis sale or transaction'], ['defamation', 'False allegation stated as fact'], ['child_safety', 'Child safety'], ['spam', 'Spam or malware'], ['other', 'Other']] },
      { name: 'description', label: 'What happened', kind: 'textarea', required: true },
      { name: 'evidenceUrls', label: 'Supporting evidence links (optional)', kind: 'urls' },
      { name: 'accuracyAck', label: 'This report is accurate to the best of my knowledge.', kind: 'check', required: true }],
  },
  moderation_appeal: {
    title: 'Moderation appeal',
    intro: 'Appeal within 30 days of a moderation decision. A different reviewer handles appeals.',
    fields: [...who,
      { name: 'decisionReference', label: 'Decision reference', kind: 'text', required: true },
      { name: 'reason', label: 'Why the decision should change', kind: 'textarea', required: true },
      { name: 'supportingUrls', label: 'Supporting documents (links, optional)', kind: 'urls' }],
  },
  accessibility: {
    title: 'Accessibility feedback',
    intro: 'Tell us about a barrier. Contact details are optional, but we can only reply if you give an email.',
    fields: [
      { name: 'name', label: 'Name (optional)', kind: 'text' },
      { name: 'email', label: 'Email (optional)', kind: 'email' },
      { name: 'affectedUrl', label: 'Affected page URL', kind: 'url', required: true },
      { name: 'barrier', label: 'Describe the barrier', kind: 'textarea', required: true },
      { name: 'assistiveTech', label: 'Assistive technology or browser used (optional)', kind: 'text' }],
  },
  security_report: {
    title: 'Security vulnerability report',
    intro: 'Follow the Responsible Disclosure Policy. Do not include other people\'s data. We acknowledge within 3 business days.',
    fields: [...who,
      { name: 'affectedSystem', label: 'Affected URL or component', kind: 'text', required: true },
      { name: 'description', label: 'Vulnerability and steps to reproduce', kind: 'textarea', required: true },
      { name: 'impact', label: 'Impact', kind: 'textarea' },
      { name: 'secureContact', label: 'Secure contact method (for example a PGP key URL or Signal handle)', kind: 'text' },
      { name: 'policyAck', label: 'I followed the Responsible Disclosure Policy.', kind: 'check', required: true }],
  },
  correction: {
    title: 'Correction or dispute',
    intro: 'Tell us which record is wrong and why. Corrections are made openly, with a note of what changed.',
    fields: [...who,
      { name: 'recordUrl', label: 'Record URL', kind: 'url', required: true },
      { name: 'whatIsWrong', label: 'What is wrong', kind: 'textarea', required: true },
      { name: 'evidenceUrls', label: 'Evidence links', kind: 'urls' },
      { name: 'relationship', label: 'Your relationship to the record (optional)', kind: 'text' }],
  },
  right_of_reply: {
    title: 'Business right of reply',
    intro: 'Your reply is reviewed and, unless it breaks the Acceptable Use Policy, published alongside the record with the date received.',
    fields: [...who,
      { name: 'recordUrl', label: 'Record URL', kind: 'url', required: true },
      { name: 'businessName', label: 'Business name', kind: 'text', required: true },
      { name: 'licenseNumber', label: 'State license number', kind: 'text' },
      { name: 'role', label: 'Your role', kind: 'text', required: true },
      { name: 'reply', label: 'Reply for publication', kind: 'textarea', required: true },
      { name: 'publicationConsent', label: 'I consent to this reply being published alongside the record.', kind: 'check', required: true },
      { name: 'authorityAttest', label: 'I am authorised to reply on behalf of this business.', kind: 'check', required: true }],
  },
  business_attestation: {
    title: 'Business ownership attestation',
    intro: 'Request authority to manage a business profile. A reviewer checks the license against regulator records. Verification is never paid and never changes findings.',
    fields: [...who,
      { name: 'businessName', label: 'Licensed business name', kind: 'text', required: true },
      { name: 'licenseNumber', label: 'State license number', kind: 'text', required: true },
      { name: 'licenseState', label: 'Licensing state', kind: 'text', required: true },
      { name: 'role', label: 'Your title or role', kind: 'text', required: true },
      { name: 'phone', label: 'Business telephone', kind: 'tel', required: true },
      { name: 'documentationUrls', label: 'Supporting documentation links', kind: 'urls', help: 'We will request documents privately using your case reference if needed.' },
      { name: 'authorityPerjury', label: 'Under penalty of perjury, I am authorised to act for this business and the information provided is true.', kind: 'check', required: true },
      { name: 'noPaymentAck', label: 'I understand verification never involves payment and does not alter any record\'s findings.', kind: 'check', required: true }],
  },
}
