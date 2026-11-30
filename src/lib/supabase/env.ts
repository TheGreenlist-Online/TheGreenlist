const PRODUCTION_PROJECT_REF = 'idtnlninotxwqpznbwur'
const STAGING_PROJECT_REF = 'otmaxtjstvbfckpgbwdi'

function cleanEnv(value: string | undefined) {
  return value?.trim() ?? ''
}

function isBuildTime() {
  return process.env.NEXT_PHASE === 'phase-production-build'
}

function assertProjectIsolation(url: string) {
  if (isBuildTime()) return

  const projectRef = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF)
  if (!projectRef) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_PROJECT_REF. Supabase project identity must be explicit.')
  }

  const vercelEnvironment = cleanEnv(process.env.VERCEL_ENV)
  const expectedProjectRef =
    vercelEnvironment === 'production' ? PRODUCTION_PROJECT_REF : STAGING_PROJECT_REF

  if (projectRef !== expectedProjectRef) {
    throw new Error(
      `Supabase project isolation check failed: ${vercelEnvironment || 'local'} must use ${expectedProjectRef}.`,
    )
  }

  const parsedUrl = new URL(url)
  if (parsedUrl.hostname !== `${projectRef}.supabase.co`) {
    throw new Error('Supabase URL does not match NEXT_PUBLIC_SUPABASE_PROJECT_REF.')
  }
}

export function getSupabaseProjectRef() {
  const projectRef = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF)
  if (!projectRef && !isBuildTime()) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_PROJECT_REF for Supabase environment isolation.')
  }
  return projectRef
}

export function getSupabaseUrl() {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL)

  if (!supabaseUrl) {
    if (isBuildTime()) {
      console.warn('[Build] Supabase URL not configured. Auth will fail at runtime if not set.')
      return 'https://placeholder.supabase.co'
    }
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL for Supabase Auth.')
  }

  assertProjectIsolation(supabaseUrl)
  return supabaseUrl
}

export function getSupabasePublishableKey() {
  const publishableKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const key = publishableKey || anonKey

  if (!key) {
    if (isBuildTime()) {
      console.warn('[Build] Supabase key not configured. Auth will fail at runtime if not set.')
      return 'placeholder_key'
    }
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY for Supabase Auth.'
    )
  }

  return key
}

export function getSiteUrl() {
  const explicitSiteUrl = cleanEnv(process.env.NEXT_PUBLIC_SITE_URL)
  const appUrl = cleanEnv(process.env.NEXT_PUBLIC_APP_URL)
  const vercelUrl = cleanEnv(process.env.VERCEL_URL)

  if (explicitSiteUrl) return explicitSiteUrl.replace(/\/$/, '')
  if (appUrl) return appUrl.replace(/\/$/, '')
  if (vercelUrl) return `https://${vercelUrl.replace(/\/$/, '')}`
  return 'http://localhost:3000'
}

export function getAuthRedirectUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getSiteUrl()}${normalizedPath}`
}
