/**
 * Single source of truth for legal identity, contacts, and policy versions.
 * Every legal page, form, and acceptance record reads from here so a change
 * of operator, agent, or address is made once.
 *
 * Values marked OWNER-CONFIRM must be confirmed by the operator (and, for the
 * DMCA agent, matched exactly to the U.S. Copyright Office directory entry)
 * before production release. They are env-overridable so staging and
 * production can differ without code changes.
 */
const env = (key: string, fallback: string) => process.env[key]?.trim() || fallback

export const LEGAL = {
  /** OWNER-CONFIRM: legal entity or individual operating the platform. */
  operatorName: env('NEXT_PUBLIC_LEGAL_OPERATOR_NAME', 'The Green List'),
  siteName: 'The Green List',
  siteUrl: env('NEXT_PUBLIC_SITE_URL', 'https://greenlist.online'),
  /** OWNER-CONFIRM: postal address for legal notice and the DMCA agent. */
  postalAddress: env('NEXT_PUBLIC_LEGAL_POSTAL_ADDRESS', 'Available on request to legal@greenlist.online'),
  governingState: env('NEXT_PUBLIC_LEGAL_GOVERNING_STATE', 'Nevada'),
  emails: {
    legal: env('NEXT_PUBLIC_LEGAL_EMAIL', 'legal@greenlist.online'),
    privacy: env('NEXT_PUBLIC_PRIVACY_EMAIL', 'privacy@greenlist.online'),
    copyright: env('NEXT_PUBLIC_DMCA_EMAIL', 'dmca@greenlist.online'),
    security: env('NEXT_PUBLIC_SECURITY_EMAIL', 'security@greenlist.online'),
    accessibility: env('NEXT_PUBLIC_ACCESSIBILITY_EMAIL', 'accessibility@greenlist.online'),
    support: env('NEXT_PUBLIC_SUPPORT_EMAIL', 'support@greenlist.online'),
  },
  dmcaAgent: {
    /** OWNER-CONFIRM: must match the Copyright Office designation exactly. */
    name: env('NEXT_PUBLIC_DMCA_AGENT_NAME', 'Copyright Agent, The Green List'),
    /** OWNER-CONFIRM: DMCA directory registration number once issued. */
    registration: env('NEXT_PUBLIC_DMCA_AGENT_REGISTRATION', ''),
  },
  minimumAge: 21,
} as const

/**
 * Bump a version whenever the document changes materially. Account holders
 * are asked to re-accept when TERMS or PRIVACY versions change.
 */
export const POLICY_VERSIONS = {
  terms: '2026-12-24',
  privacy: '2026-12-24',
  aup: '2026-12-24',
  dmca: '2026-12-24',
} as const

export const POLICY_EFFECTIVE_DATE = 'December 24, 2026'
