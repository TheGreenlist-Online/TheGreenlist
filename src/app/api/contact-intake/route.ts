import { NextRequest, NextResponse } from 'next/server'
import { parseIntake } from '@/lib/legal/intake'
import { clientIp, createLegalCase } from '@/lib/legal/cases'

/**
 * General contact. Stored as a private `contact` case before any CRM routing,
 * so a missing or failing CRM integration can no longer return a false
 * success. Legal, privacy, copyright, and safety requests use /api/legal-intake.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = parseIntake('contact', body)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error, details: parsed.details }, { status: 400 })

  const result = await createLegalCase({ type: 'contact', data: parsed.data, ip: clientIp(request.headers), userId: null })
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ ok: true, caseRef: result.caseRef, message: `Received. Your reference is ${result.caseRef}.` }, { status: 201 })
}
