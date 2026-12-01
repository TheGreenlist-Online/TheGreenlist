import 'server-only'

import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'
import { getSupabaseUrl } from './env'

/**
 * Server-only Supabase client authenticated with a service-role key.
 * This bypasses RLS and must only be used by explicitly trusted server tasks.
 * SUPABASE_URL is a server-only project binding. It is Production-scoped in
 * Vercel; Preview and Development intentionally have no binding until a
 * separate staging service-role credential is provisioned.
 */
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const privilegedProjectUrl = process.env.SUPABASE_URL?.trim()
  const appProjectUrl = getSupabaseUrl()

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY for a privileged server operation.')
  }

  if (!privilegedProjectUrl || privilegedProjectUrl !== appProjectUrl) {
    throw new Error('Supabase service-role key is not explicitly bound to this deployment project.')
  }

  return createClient<Database>(appProjectUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
