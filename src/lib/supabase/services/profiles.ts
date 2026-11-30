import 'server-only'

import {
  hasPermission,
  normalizePlatformRole,
  type PlatformPermission,
} from '@/lib/roles'
import { getCurrentPrincipal } from '@/lib/supabase/authz'

/**
 * Loads only the signed-in user's own profile through the session-bound client.
 * Database RLS remains authoritative; this service never uses a service-role key.
 */
export async function getCurrentProfileContext() {
  const principal = await getCurrentPrincipal()

  if (!principal.user) {
    return { status: 'unauthenticated' as const }
  }

  const { data: profile, error } = await principal.supabase
    .from('profiles')
    .select(
      'id, username, display_name, bio, avatar_url, role, verification_status, trust_score, transparency_score, is_anonymous_allowed, is_public, account_status',
    )
    .eq('id', principal.user.id)
    .maybeSingle()

  if (error) {
    return { status: 'error' as const, errorCode: error.code }
  }

  if (!profile) {
    return { status: 'missing' as const }
  }

  return {
    status: 'ok' as const,
    profile,
    role: normalizePlatformRole(profile.role),
    isPlatformOwner: principal.isPlatformOwner,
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
