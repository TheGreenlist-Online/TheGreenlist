import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { BRAND_SECTIONS, brandSection } from '../src/lib/brand-identity.ts'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const css = read('src/app/globals.css')

test('every current page inherits a deliberately mapped visual section', () => {
  const app = new URL('src/app/', root)
  const routes = readdirSync(app, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name === 'page.tsx')
    .map(entry => join(entry.parentPath, entry.name).split('/src/app/')[1].replace(/\/?page\.tsx$/, ''))
  assert.ok(routes.length > 0)
  for (const route of routes) {
    if (route) assert.ok(Object.hasOwn(BRAND_SECTIONS, route.split('/')[0]), route)
    assert.notEqual(brandSection('/' + route), undefined, route)
  }
  assert.equal(brandSection('/'), 'home')
  assert.equal(brandSection('/unregistered-future-route'), 'records')
  assert.equal(brandSection('/constructor'), 'records')
  assert.equal(brandSection('/coa/submissions/record-id'), 'lab')
  assert.equal(brandSection('/admin/moderation'), 'operations')
  assert.equal(brandSection('/reports/new'), 'evidence')
  assert.equal(brandSection('/auth/signin'), 'auth')
})

test('brand assets are identical to the approved kit exports', () => {
  const hashes = {
    'public/brand/greenlist-logo-640.webp': '1f3ef30bc725c21e82b567675fd46d621e55f29e95dce346b2b7dc3f381ba986',
    'src/app/icon.png': '8865adfcf5acc1c1f3e807290ae553a1744f76c5228d42ed60959a2ebb8ea906',
    'src/app/apple-icon.png': '08a4fa665df797ec1371b616240303fb9ed0f0b9bca7ddd32371eb83bac6db52',
  }
  for (const [path, expected] of Object.entries(hashes)) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(path, root))).digest('hex'), expected, path)
  }
})

function luminance(hex) {
  const values = hex.match(/[a-f0-9]{2}/gi).map(channel => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
}

test('core brand text and action pairs clear WCAG AA contrast', () => {
  const token = name => {
    const found = css.match(new RegExp('--gl-' + name + ': (#\\w{6});'))
    assert.ok(found, name)
    return found[1]
  }
  for (const [foreground, background] of [
    ['text', 'ink'], ['text-secondary', 'surface'], ['text-muted', 'surface-raised'],
    ['accent-ink', 'accent'], ['accent-ink', 'accent-hover'],
    ['accent-strong', 'ink'], ['authority', 'ink'],
  ]) {
    const ratios = [luminance(token(foreground)), luminance(token(background))].sort((a, b) => b - a)
    assert.ok((ratios[0] + 0.05) / (ratios[1] + 0.05) >= 4.5, foreground + '/' + background)
  }
})

test('global shell and homepage use the approved brand, with existing intake gate', () => {
  assert.match(read('src/app/layout.tsx'), /<SiteFrame footer=/)
  assert.match(read('src/components/SiteFrame.tsx'), /<BrandContent>\{children\}<\/BrandContent>/)
  assert.match(read('src/components/PageIntro.tsx'), /brand-hero/)
  assert.match(read('src/components/SiteHeader.tsx'), /<BrandWordmark decorative/)
  assert.match(read('src/app/page.tsx'), /process\.env\.COA_INTAKE_ENABLED === 'true'/)
  assert.match(read('src/app/page.tsx'), /coaEnabled \? '\/coa\/submit' : '\/coa'/)
  assert.match(read('src/components/design-system/BrandWordmark.tsx'), /src="\/brand\/greenlist-logo-640\.webp"/)
  assert.doesNotMatch(read('src/components/design-system/BrandContent.tsx'), /fetch\(|localStorage|sessionStorage|supabase|analytics/)
})
