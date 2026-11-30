import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from './database.types'
import { getSupabasePublishableKey, getSupabaseUrl } from './env'

export async function updateSupabaseSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(getSupabaseUrl(), getSupabasePublishableKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))

        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  // getClaims verifies the access token before protected routes trust its subject.
  // Do not authorize from getSession(), which only reads the cookie-backed session.
  const { data: { claims }, error } = await supabase.auth.getClaims()
  const user =
    !error && claims && typeof claims.sub === 'string'
      ? {
          id: claims.sub,
          app_metadata:
            claims.app_metadata && typeof claims.app_metadata === 'object'
              ? (claims.app_metadata as Record<string, unknown>)
              : {},
        }
      : null

  return { response, supabase, user }
}
