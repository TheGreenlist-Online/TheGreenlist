import { z } from 'zod'

/**
 * Shared schema for every legal, privacy, safety, and contact intake. One
 * private table (public.legal_cases) holds them all; `case_type` routes them.
 * Pure module: no server imports, so it is unit-testable.
 */
export const CASE_TYPES = {
  contact: { code: 'GEN', label: 'General contact', desk: 'support' },
  dmca_notice: { code: 'DMCA', label: 'Copyright takedown notice', desk: 'copyright' },
  dmca_counter: { code: 'DMCC', label: 'Copyright counter-notice', desk: 'copyright' },
  privacy_request: { code: 'PRIV', label: 'Privacy rights request', desk: 'privacy' },
  abuse_report: { code: 'ABU', label: 'Abuse or harassment report', desk: 'trust_safety' },
  moderation_appeal: { code: 'APL', label: 'Moderation appeal', desk: 'trust_safety' },
  accessibility: { code: 'A11Y', label: 'Accessibility feedback', desk: 'accessibility' },
  security_report: { code: 'SEC', label: 'Security vulnerability report', desk: 'security' },
  correction: { code: 'COR', label: 'Correction or dispute', desk: 'editorial' },
  right_of_reply: { code: 'RPL', label: 'Business right of reply', desk: 'editorial' },
  business_attestation: { code: 'BIZ', label: 'Business ownership attestation', desk: 'verification' },
} as const

export type CaseType = keyof typeof CASE_TYPES
export const CASE_TYPE_KEYS = Object.keys(CASE_TYPES) as CaseType[]

const str = (max: number, min = 1) => z.string().trim().min(min).max(max)
const optStr = (max: number) => z.string().trim().max(max).optional().or(z.literal('')).transform((v) => v || undefined)
const url = z.string().trim().url().max(500)
const yes = (message: string) => z.literal(true, { message })
const email = z.string().trim().email().max(254).transform((v) => v.toLowerCase())

const base = {
  name: str(120, 2),
  email,
  /** Honeypot. Must stay empty. */
  company_website: z.string().max(0).optional().or(z.literal('')),
}

export const DETAIL_SCHEMAS = {
  contact: z.object({
    ...base,
    inquiryType: z.enum(['general', 'support', 'partnership']),
    phone: optStr(40),
    organization: optStr(160),
    website: url.optional().or(z.literal('')).transform((v) => v || undefined),
    message: str(4000, 12),
    consent: yes('Consent to be contacted is required'),
  }),
  dmca_notice: z.object({
    ...base,
    address: str(400, 5),
    phone: str(40, 5),
    onBehalfOf: optStr(160),
    copyrightedWork: str(2000, 5),
    infringingUrls: z.array(url).min(1).max(25),
    goodFaith: yes('The good-faith statement is required by 17 U.S.C. § 512(c)(3)(A)(v)'),
    accuracyPerjury: yes('The accuracy and authority statement under penalty of perjury is required by § 512(c)(3)(A)(vi)'),
    misrepresentationAck: yes('Acknowledge liability for knowing misrepresentation under § 512(f)'),
    signature: str(120, 2),
  }),
  dmca_counter: z.object({
    ...base,
    address: str(400, 5),
    phone: str(40, 5),
    removedMaterial: str(2000, 5),
    removedUrls: z.array(url).min(1).max(25),
    originalCaseRef: optStr(40),
    mistakePerjury: yes('The statement under penalty of perjury is required by § 512(g)(3)(C)'),
    jurisdictionConsent: yes('Consent to jurisdiction is required by § 512(g)(3)(D)'),
    acceptService: yes('Agreement to accept service of process is required by § 512(g)(3)(D)'),
    signature: str(120, 2),
  }),
  privacy_request: z.object({
    ...base,
    requestTypes: z.array(z.enum(['access', 'export', 'correction', 'deletion', 'opt_out_sale', 'limit_sensitive', 'appeal'])).min(1),
    state: optStr(40),
    accountEmail: email.optional().or(z.literal('')).transform((v) => v || undefined),
    details: str(4000, 5),
    agentAuthorization: z.boolean().optional(),
    identityAck: yes('Acknowledge that we must verify your identity before acting'),
  }),
  abuse_report: z.object({
    ...base,
    affectedUrl: url,
    category: z.enum(['harassment', 'threat', 'doxxing', 'impersonation', 'hate', 'commerce', 'defamation', 'child_safety', 'spam', 'other']),
    description: str(4000, 10),
    evidenceUrls: z.array(url).max(10).default([]),
    accuracyAck: yes('Confirm the report is accurate to the best of your knowledge'),
  }),
  moderation_appeal: z.object({
    ...base,
    decisionReference: str(80, 3),
    reason: str(4000, 10),
    supportingUrls: z.array(url).max(10).default([]),
  }),
  accessibility: z.object({
    name: optStr(120).transform((v) => v || 'Anonymous'),
    email: email.optional().or(z.literal('')).transform((v) => v || undefined),
    company_website: base.company_website,
    affectedUrl: url,
    barrier: str(4000, 10),
    assistiveTech: optStr(200),
  }),
  security_report: z.object({
    ...base,
    affectedSystem: str(500, 3),
    description: str(8000, 20),
    impact: optStr(2000),
    secureContact: optStr(500),
    policyAck: yes('Confirm you followed the Responsible Disclosure Policy'),
  }),
  correction: z.object({
    ...base,
    recordUrl: url,
    whatIsWrong: str(4000, 10),
    evidenceUrls: z.array(url).max(10).default([]),
    relationship: optStr(200),
  }),
  right_of_reply: z.object({
    ...base,
    recordUrl: url,
    businessName: str(200, 2),
    licenseNumber: optStr(80),
    role: str(120, 2),
    reply: str(6000, 10),
    publicationConsent: yes('Consent to publish the reply alongside the record is required'),
    authorityAttest: yes('Confirm you are authorised to reply for the business'),
  }),
  business_attestation: z.object({
    ...base,
    businessName: str(200, 2),
    licenseNumber: str(80, 2),
    licenseState: str(40, 2),
    role: str(120, 2),
    phone: str(40, 5),
    documentationUrls: z.array(url).max(10).default([]),
    authorityPerjury: yes('Attest under penalty of perjury that you have authority to act for this business'),
    noPaymentAck: yes('Acknowledge that verification never involves payment and does not change findings'),
  }),
} satisfies Record<CaseType, z.ZodTypeAny>

/** Fields never forwarded to third-party notification services. */
export const PRIVATE_FIELDS = new Set(['address', 'phone', 'details', 'description', 'reason', 'reply', 'barrier', 'impact', 'secureContact', 'whatIsWrong', 'removedMaterial', 'copyrightedWork', 'accountEmail'])

export function parseIntake(type: unknown, body: unknown) {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(CASE_TYPES, type) || !Object.prototype.hasOwnProperty.call(DETAIL_SCHEMAS, type)) return { ok: false as const, error: 'Unknown request type.' }
  const parsed = DETAIL_SCHEMAS[type as CaseType].safeParse(body)
  if (!parsed.success) return { ok: false as const, error: 'Some required fields are missing or invalid.', details: parsed.error.flatten() }
  const data = parsed.data as Record<string, unknown>
  if (data.company_website) return { ok: false as const, error: 'Rejected.' }
  delete data.company_website
  return { ok: true as const, type: type as CaseType, data }
}

export function makeCaseRef(type: CaseType, now = new Date(), rand = () => Math.random()) {
  const d = now.toISOString().slice(0, 10).replace(/-/g, '')
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let tail = ''
  for (let i = 0; i < 6; i++) tail += alphabet[Math.floor(rand() * alphabet.length)]
  return `GL-${CASE_TYPES[type].code}-${d}-${tail}`
}

export function notificationSummary(type: CaseType, caseRef: string, data: Record<string, unknown>) {
  // Allowlist only: case metadata leaves the platform; submitter identity and narrative never do.
  void data
  return { caseRef, caseType: type, desk: CASE_TYPES[type].desk }
}
