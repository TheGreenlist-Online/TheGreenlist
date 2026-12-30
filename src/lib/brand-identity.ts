/** Visual sections only: no role, access, session, or record-state decisions. */
export const BRAND_SECTIONS = {
  about: 'governance', admin: 'operations', 'api-docs': 'technical',
  auth: 'auth', businesses: 'business', coa: 'lab', contact: 'support',
  dashboard: 'account', education: 'learning', evidence: 'evidence',
  forums: 'discussion', help: 'support', legal: 'legal', login: 'auth',
  news: 'editorial', profile: 'account', register: 'auth', report: 'evidence',
  reports: 'evidence', search: 'records', settings: 'account',
  'sign-in': 'auth', 'sign-up': 'auth', town: 'records', trending: 'editorial',
} as const

export type BrandSection = 'home' | 'records' | (typeof BRAND_SECTIONS)[keyof typeof BRAND_SECTIONS]

export function brandSection(pathname: string | null): BrandSection {
  if (!pathname || pathname === '/') return 'home'
  const segment = pathname.split('/')[1]
  return Object.prototype.hasOwnProperty.call(BRAND_SECTIONS, segment)
    ? BRAND_SECTIONS[segment as keyof typeof BRAND_SECTIONS]
    : 'records'
}
