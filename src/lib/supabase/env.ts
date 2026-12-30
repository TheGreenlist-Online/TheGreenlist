const PRODUCTION_PROJECT_REF = 'idtnlninotxwqpznbwur'
const STAGING_PROJECT_REF = 'otmaxtjstvbfckpgbwdi'

function cleanEnv(value: string | undefined) {
  return value?.trim() ?? ''
}

function isBuildTime() {
  return process.env.NODE_ENV === 'production' && !process.env.VERCEL_ENV
}

function deploymentEnvironment() {
  const serverEnvironment = cleanEnv(process.env.VERCEL_ENV)
  const publicEnvironment = cleanEnv(process.env.NEXT_PUBLIC_VERCEL_ENV)

  if (serverEnvironment && publicEnvironment && serverEnvironment !== publicEnvironment) {
    throw new Error('Supabase deployment environment markers disagree.')
  }

  return publicEnvironment || serverEnvironment || 'development'
}

function expectedProjectRef() {
  return deploymentEnvironment() === 'production'
    ? PRODUCTION_PROJECT_REF
    : STAGING_PROJECT_REF
}

function assertProjectIsolation(url: string) {
  const expectedRef = expectedProjectRef()
  const configuredRef = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF)

  if (configuredRef && configuredRef !== expectedRef) {
    throw new Error(
      `Supabase project isolation check failed: ${process.env.VERCEL_ENV || 'local'} must use ${expectedRef}.`,
    )
  }

  const parsedUrl = new URL(url)
  if (parsedUrl.hostname !== `${expectedRef}.supabase.co`) {
    throw new Error('Supabase URL does not match the project assigned to this deployment environment.')
  }
}

export function getSupabaseProjectRef() {
  return expectedProjectRef()
}

export function getSupabaseUrl() {
  const projectRef = getSupabaseProjectRef()
  const configuredUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL)
  const supabaseUrl = configuredUrl || `https://${projectRef}.supabase.co`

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
