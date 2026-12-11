import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

type PatchBody = {
  username?: string | null
  display_name?: string | null
  bio?: string | null
  avatar_url?: string | null
  is_public?: boolean
  is_anonymous_allowed?: boolean
}

const MAX_DISPLAY_NAME_LEN = 80
const MAX_BIO_LEN = 1000
const MAX_URL_LEN = 2048
const MIN_USERNAME_LEN = 3
const MAX_USERNAME_LEN = 30
/** Postgres unique-violation. `profiles.username` is uniquely indexed. */
const UNIQUE_VIOLATION = '23505'
/** Postgres check-violation: username format constraint or reserved-name guard. */
const CHECK_VIOLATION = '23514'
/**
 * Mirrors private.guard_reserved_username() so users get a clear message
 * before the database rejects the write. The database remains authoritative;
 * only the platform owner may hold these names.
 */
const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'owner', 'root', 'superuser', 'system', 'staff', 'support',
  'help', 'moderator', 'mod', 'official', 'security', 'verified', 'api', 'null',
  'greenlist', 'thegreenlist', 'the_greenlist', 'green_list', 'the_green_list',
  'thegreenlist_online', 'greenlist_official', 'platform', 'team',
])

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = (await request.json()) as PatchBody
    const update: Record<string, unknown> = {}

    if ('username' in body) {
      const value = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
      if (value.length < MIN_USERNAME_LEN || value.length > MAX_USERNAME_LEN) {
        return NextResponse.json(
          { error: `Username must be between ${MIN_USERNAME_LEN} and ${MAX_USERNAME_LEN} characters.`, field: 'username' },
          { status: 400 },
        )
      }
      if (!/^[a-z0-9_]+$/.test(value)) {
        return NextResponse.json(
          { error: 'Username may only contain lowercase letters, numbers and underscores.', field: 'username' },
          { status: 400 },
        )
      }
      if (RESERVED_USERNAMES.has(value)) {
        const { data: isOwner, error: ownerError } = await supabase.rpc('is_platform_owner')
        if (ownerError) throw ownerError
        if (isOwner !== true) {
          return NextResponse.json({ error: 'That username is reserved.', field: 'username' }, { status: 400 })
        }
      }
      update.username = value
    }

    if ('is_anonymous_allowed' in body) {
      if (typeof body.is_anonymous_allowed !== 'boolean') {
        return NextResponse.json({ error: 'is_anonymous_allowed must be a boolean' }, { status: 400 })
      }
      update.is_anonymous_allowed = body.is_anonymous_allowed
    }

    if ('display_name' in body) {
      const value = typeof body.display_name === 'string' ? body.display_name.trim() : null
      if (value && value.length > MAX_DISPLAY_NAME_LEN) {
        return NextResponse.json({ error: `display_name must be ${MAX_DISPLAY_NAME_LEN} characters or fewer` }, { status: 400 })
      }
      update.display_name = value || null
    }

    if ('bio' in body) {
      const value = typeof body.bio === 'string' ? body.bio.trim() : null
      if (value && value.length > MAX_BIO_LEN) {
        return NextResponse.json({ error: `bio must be ${MAX_BIO_LEN} characters or fewer` }, { status: 400 })
      }
      update.bio = value || null
    }

    if ('avatar_url' in body) {
      const value = typeof body.avatar_url === 'string' ? body.avatar_url.trim() : null
      if (value) {
        if (value.length > MAX_URL_LEN) {
          return NextResponse.json({ error: 'avatar_url is too long' }, { status: 400 })
        }
        try {
          const parsed = new URL(value)
          if (!['http:', 'https:'].includes(parsed.protocol)) {
            throw new Error('invalid protocol')
          }
        } catch {
          return NextResponse.json({ error: 'avatar_url must be a valid http(s) URL' }, { status: 400 })
        }
      }
      update.avatar_url = value || null
    }

    if ('is_public' in body) {
      if (typeof body.is_public !== 'boolean') {
        return NextResponse.json({ error: 'is_public must be a boolean' }, { status: 400 })
      }
      update.is_public = body.is_public
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'No valid fields provided' }, { status: 400 })
    }

    update.updated_at = new Date().toISOString()

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(update)
      .eq('id', user.id)
      .select(
        'id, username, display_name, bio, avatar_url, role, verification_status, trust_score, transparency_score, is_anonymous_allowed, is_public, created_at, updated_at',
      )
      .single()

    if (error) {
      // A taken handle is an expected outcome, not a server fault — report it
      // against the field so the form can highlight it.
      if (error.code === UNIQUE_VIOLATION) {
        return NextResponse.json({ error: 'That username is already taken.', field: 'username' }, { status: 409 })
      }
      if (error.code === CHECK_VIOLATION && 'username' in update) {
        return NextResponse.json({ error: 'That username is not available.', field: 'username' }, { status: 400 })
      }
      throw error
    }

    return NextResponse.json(profile)
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
