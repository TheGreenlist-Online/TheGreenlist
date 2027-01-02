import type { SupabaseClient } from '@supabase/supabase-js'

/** Use the same live identity predicate as RLS, scoped to the caller's session. */
export async function isCurrentPlatformOwner(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_platform_owner')
  return !error && data === true
}
