import { NextRequest, NextResponse } from 'next/server'
import { parseIntake } from '@/lib/legal/intake'
import { clientIp, createLegalCase } from '@/lib/legal/cases'
import { getCurrentPrincipal } from '@/lib/supabase/authz'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  const { type, ...fields } = body as Record<string, unknown>
  const parsed = parseIntake(type, fields)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: 400 })

  let userId: string | null = null
  try {
    userId = (await getCurrentPrincipal()).user?.id ?? null
  } catch {
    userId = null
  }

  const result = await createLegalCase({ type: parsed.type, data: parsed.data, ip: clientIp(request.headers), userId })
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ ok: true, caseRef: result.caseRef }, { status: 201 })
}
