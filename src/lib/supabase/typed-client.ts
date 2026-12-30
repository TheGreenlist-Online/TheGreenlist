'use client'

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './database.types'
import { getSupabasePublishableKey, getSupabaseUrl } from './env'

/** Typed browser client for features verified against the staging schema. */
export function createTypedSupabaseBrowserClient() {
  return createBrowserClient<Database>(getSupabaseUrl(), getSupabasePublishableKey())
}
