import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/supabase/env'

export const runtime = 'nodejs'

export async function GET() {
  let supabaseUrl: string
  let publishableKey: string

  try {
    supabaseUrl = getSupabaseUrl()
    publishableKey = getSupabasePublishableKey()
  } catch {
    const checks = {
      supabaseUrlConfigured: false,
      supabaseKeyConfigured: false,
      databaseUrlConfigured: false,
      supabaseReachable: false,
      databaseReachable: false,
      usersTableReachable: false,
    }

    return NextResponse.json(
      {
        ok: false,
        checks,
        message: 'Supabase Auth configuration could not be resolved for this deployment.',
      },
      { status: 503 },
    )
  }

  const checks = {
    supabaseUrlConfigured: true,
    supabaseKeyConfigured: true,
    databaseUrlConfigured: true,
    supabaseReachable: false,
    databaseReachable: false,
    usersTableReachable: false,
  }

  // Supabase Auth is primary system.
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: { apikey: publishableKey },
      cache: 'no-store',
    })
    checks.supabaseReachable = response.ok
  } catch (error) {
    console.warn('Supabase auth check warning (non-fatal):', error)
  }

  // Check database (Supabase Postgres) via the profiles table.
  try {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.from('profiles').select('id').limit(1)
    if (!error) {
      checks.databaseReachable = true
      checks.usersTableReachable = true
    }
  } catch (error) {
    console.warn('Database check warning (non-fatal):', error)
  }

  return NextResponse.json({
    ok: checks.supabaseReachable,
    checks,
    message: checks.supabaseReachable ? 'Supabase Auth is reachable.' : 'Unable to reach Supabase Auth.',
  })
}
