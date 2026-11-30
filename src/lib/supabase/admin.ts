import 'server-only'

import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'
import { getSupabaseProjectRef, getSupabaseUrl } from './env'

/**
 * Server-only Supabase client authenticated with a service-role key.
 * This bypasses RLS and must only be used by explicitly trusted server tasks.
 * The key is bound to an explicit project reference so Preview cannot silently
 * reuse a Production credential against an accidentally shared endpoint.
 */
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const keyProjectRef = process.env.SUPABASE_SERVICE_ROLE_PROJECT_REF?.trim()
  const appProjectRef = getSupabaseProjectRef()

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY for a privileged server operation.')
  }

  if (!keyProjectRef || !appProjectRef || keyProjectRef !== appProjectRef) {
    throw new Error('Supabase service-role key is not explicitly bound to this deployment project.')
  }

  return createClient<Database>(getSupabaseUrl(), serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
