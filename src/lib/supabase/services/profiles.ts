import 'server-only'

import {
  hasPermission,
  normalizePlatformRole,
  type PlatformPermission,
} from '@/lib/roles'
import { createTypedSupabaseServerClient } from '@/lib/supabase/typed-server'

/**
 * Reads the signed-in user's own profile through a typed, cookie-bound client.
 * PostgreSQL RLS remains authoritative; this service never uses a service-role key.
 */
export async function getCurrentProfileContext() {
  const supabase = await createTypedSupabaseServerClient()
  const { data, error: claimsError } = await supabase.auth.getClaims()
  const claims = data?.claims

  if (claimsError || !claims || typeof claims.sub !== 'string') {
    return { status: 'unauthenticated' as const }
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select(
      'id, username, display_name, bio, avatar_url, role, verification_status, trust_score, transparency_score, is_anonymous_allowed, is_public, account_status',
    )
    .eq('id', claims.sub)
    .maybeSingle()

  if (error) {
    return { status: 'error' as const, errorCode: error.code }
  }

  if (!profile) {
    return { status: 'missing' as const }
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user || userData.user.id !== claims.sub) {
    return { status: 'unauthenticated' as const }
  }
  const appMetadata = userData.user.app_metadata

  return {
    status: 'ok' as const,
    profile,
    role: normalizePlatformRole(profile.role),
    isPlatformOwner: appMetadata.platform_owner === true,
  }
}

/**
 * Central permission-catalog check for profile-backed server data services.
 * A missing profile or failed RLS read is always a denial, never an implicit USER grant.
 */
export async function requireProfilePermission(permission: PlatformPermission) {
  const context = await getCurrentProfileContext()

  if (context.status !== 'ok') {
    return { ...context, authorized: false as const }
  }

  return {
    ...context,
    authorized: hasPermission(context.role, permission, context.isPlatformOwner),
  }
}
