import 'server-only'

import { createHash } from 'node:crypto'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { gohighlevel } from '@/lib/integrations/gohighlevel'
import { CASE_TYPES, makeCaseRef, notificationSummary, type CaseType } from './intake'

export type CaseResult =
  | { ok: true; caseRef: string; notification: 'delivered' | 'not_configured' | 'failed' }
  | { ok: false; status: number; error: string }

function hashIp(ip: string | null) {
  if (!ip) return null
  const salt = process.env.INTAKE_IP_HASH_SALT?.trim() || 'greenlist-intake'
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex')
}

/**
 * Persist first, notify second. A submission is acknowledged only after the
 * private case row exists; a failed or unconfigured notification never turns
 * into a false "delivered" and is recorded on the case for staff follow-up.
 */
export async function createLegalCase(input: {
  type: CaseType
  data: Record<string, unknown>
  ip: string | null
  userId: string | null
}): Promise<CaseResult> {
  let admin
  try {
    admin = createSupabaseAdminClient()
  } catch {
    console.error('[legal intake] Case storage is not configured.')
    return { ok: false, status: 503, error: 'Intake is temporarily unavailable.' }
  }

  const { name, email, ...details } = input.data as { name?: string; email?: string } & Record<string, unknown>
  let caseRef = ''
  let stored = false
  for (let attempt = 0; attempt < 3 && !stored; attempt++) {
    caseRef = makeCaseRef(input.type)
    const { error } = await admin.from('legal_cases').insert({
      case_ref: caseRef,
      case_type: input.type,
      submitter_user_id: input.userId,
      submitter_name: name || 'Anonymous',
      submitter_email: email || null,
      details,
      source_ip_hash: hashIp(input.ip),
    })
    if (!error) stored = true
    else if (error.code === 'PT429') return { ok: false, status: 429, error: 'Too many submissions. Try again later.' }
    else if (error.code !== '23505') {
      console.error('[legal intake] Case insert failed.', { code: error.code, type: input.type })
      return { ok: false, status: 503, error: 'Intake is temporarily unavailable.' }
    }
  }
  if (!stored) return { ok: false, status: 503, error: 'Intake is temporarily unavailable.' }

  let notification: 'delivered' | 'not_configured' | 'failed' = 'failed'
  try {
    const result = (await gohighlevel.send('legal-case-received', {
      ...notificationSummary(input.type, caseRef, input.data),
      label: CASE_TYPES[input.type].label,
    })) as { ok: boolean; skipped?: boolean }
    notification = result.skipped ? 'not_configured' : result.ok ? 'delivered' : 'failed'
  } catch {
    notification = 'failed'
  }
  await admin.from('legal_cases').update({ notification_status: notification }).eq('case_ref', caseRef)
  if (notification !== 'delivered') console.error('[legal intake] Staff notification not delivered.', { caseRef, notification })

  return { ok: true, caseRef, notification }
}

export function clientIp(headers: Headers) {
  return headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null
}
