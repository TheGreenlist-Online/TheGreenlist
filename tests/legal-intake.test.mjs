import assert from 'node:assert/strict'
import test from 'node:test'
import * as intake from '../src/lib/legal/intake.ts'

const who = { name: 'Rights Holder', email: 'Owner@Example.com' }

test('DMCA notice requires every 512(c)(3) element', () => {
  const full = { ...who, address: '1 Main St, Reno NV', phone: '555-0100', copyrightedWork: 'My photo', infringingUrls: ['https://greenlist.online/x'], goodFaith: true, accuracyPerjury: true, misrepresentationAck: true, signature: 'Rights Holder' }
  assert.equal(intake.parseIntake('dmca_notice', full).ok, true)
  for (const k of ['goodFaith', 'accuracyPerjury', 'signature', 'infringingUrls', 'address']) {
    const { [k]: _, ...missing } = full
    assert.equal(intake.parseIntake('dmca_notice', missing).ok, false, k)
  }
})

test('counter-notice requires perjury statement, jurisdiction consent and service acceptance', () => {
  const full = { ...who, address: '1 Main St', phone: '555-0100', removedMaterial: 'my forum post', removedUrls: ['https://greenlist.online/p'], mistakePerjury: true, jurisdictionConsent: true, acceptService: true, signature: 'X Y' }
  assert.equal(intake.parseIntake('dmca_counter', full).ok, true)
  assert.equal(intake.parseIntake('dmca_counter', { ...full, jurisdictionConsent: false }).ok, false)
})

test('honeypot, unknown types and emails are handled', () => {
  assert.equal(intake.parseIntake('nope', who).ok, false)
  const ok = intake.parseIntake('moderation_appeal', { ...who, decisionReference: 'MOD-1', reason: 'Removed in error, see link' })
  assert.equal(ok.ok, true); assert.equal(ok.data.email, 'owner@example.com')
  assert.equal(intake.parseIntake('moderation_appeal', { ...who, decisionReference: 'MOD-1', reason: 'Removed in error', company_website: 'spam' }).ok, false)
})

test('case references match the database constraint', () => {
  for (const t of intake.CASE_TYPE_KEYS) assert.match(intake.makeCaseRef(t), /^GL-[A-Z0-9]{2,5}-[0-9]{8}-[A-Z0-9]{6}$/)
})

test('notifications never carry private narrative or contact fields', () => {
  const s = intake.notificationSummary('privacy_request', 'GL-PRIV-20261224-AAAAAA', { name: 'A', email: 'a@b.co', details: 'secret', accountEmail: 'x@y.z', phone: '1' })
  assert.equal(s.details, undefined); assert.equal(s.accountEmail, undefined); assert.equal(s.phone, undefined)
})
