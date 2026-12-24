import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentPrincipal } from '@/lib/supabase/authz'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { POLICY_VERSIONS } from '@/lib/legal/config'

const schema = z.object({
  termsVersion: z.literal(POLICY_VERSIONS.terms),
  privacyVersion: z.literal(POLICY_VERSIONS.privacy),
  ageConfirmed: z.literal(true),
})

async function currentAcceptance(userId: string) {
  const admin = createSupabaseAdminClient()
  const { data } = await admin
    .from('policy_acceptances')
    .select('accepted_at')
    .eq('user_id', userId)
    .eq('terms_version', POLICY_VERSIONS.terms)
    .eq('privacy_version', POLICY_VERSIONS.privacy)
    .maybeSingle()
  return data
}

export async function GET() {
  const { user } = await getCurrentPrincipal()
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
  const row = await currentAcceptance(user.id)
  return NextResponse.json({ required: POLICY_VERSIONS, accepted: Boolean(row), acceptedAt: row?.accepted_at ?? null })
}

export async function POST(request: NextRequest) {
  const { user } = await getCurrentPrincipal()
  if (!user || user.is_anonymous) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Accept the current Terms and Privacy Policy and confirm your age.' }, { status: 400 })

  const admin = createSupabaseAdminClient()
  const { error } = await admin.from('policy_acceptances').upsert(
    { user_id: user.id, terms_version: POLICY_VERSIONS.terms, privacy_version: POLICY_VERSIONS.privacy, age_confirmed: true },
    { onConflict: 'user_id,terms_version,privacy_version', ignoreDuplicates: true },
  )
  if (error) return NextResponse.json({ error: 'Could not record acceptance.' }, { status: 503 })
  return NextResponse.json({ ok: true, ...POLICY_VERSIONS }, { status: 201 })
}
