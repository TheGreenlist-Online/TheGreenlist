import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/supabase/env'

export async function GET() {
  let supabaseConfigured = true

  try {
    // Use the canonical deployment-aware getters. Preview and Development
    // intentionally derive the staging URL when no explicit URL is injected.
    getSupabaseUrl()
    getSupabasePublishableKey()
  } catch {
    supabaseConfigured = false
  }

  let database: 'ok' | 'unconfigured' | 'error' = supabaseConfigured ? 'ok' : 'unconfigured'

  if (supabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient()
      const { error } = await supabase.from('profiles').select('id').limit(1)
      database = error ? 'error' : 'ok'
    } catch {
      database = 'error'
    }
  }

  return NextResponse.json({
    ok: supabaseConfigured && database !== 'error',
    app: 'The Green List',
    auth: {
      provider: 'supabase',
      configured: supabaseConfigured,
      missingEnv: supabaseConfigured ? [] : ['resolved Supabase URL or publishable key'],
    },
    database,
    timestamp: new Date().toISOString(),
  })
}
