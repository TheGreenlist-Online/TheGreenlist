import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('Supabase project identity is bound to the Vercel deployment target', async () => {
  const env = await read('../src/lib/supabase/env.ts')
  assert.match(env, /idtnlninotxwqpznbwur/)
  assert.match(env, /otmaxtjstvbfckpgbwdi/)
  assert.match(env, /VERCEL_ENV/)
  assert.match(env, /expectedProjectRef/)
  assert.match(env, /parsedUrl\.hostname/)
  const nextConfig = await read('../next.config.js')
  assert.match(nextConfig, /NEXT_PUBLIC_VERCEL_ENV: process\.env\.VERCEL_ENV/)
})

test('schema-verified browser and server factories use generated database types', async () => {
  for (const path of [
    '../src/lib/supabase/typed-client.ts',
    '../src/lib/supabase/typed-server.ts',
  ]) {
    const source = await read(path)
    assert.match(source, /Database/)
  }

  const browser = await read('../src/lib/supabase/typed-client.ts')
  assert.doesNotMatch(browser, /SERVICE_ROLE|SECRET_KEY/)
})

test('protected-route session validation verifies JWT claims', async () => {
  const proxy = await read('../src/lib/supabase/proxy.ts')
  assert.match(proxy, /auth\.getClaims\(\)/)
  assert.match(proxy, /claims\.sub/)
  assert.doesNotMatch(proxy, /auth\.getSession\(\)/)
})

test('admin owner authorization uses current Auth metadata, not stale JWT metadata', async () => {
  const proxy = await read('../src/proxy.ts')
  assert.match(proxy, /supabase\.auth\.getUser\(\)/)
  assert.match(proxy, /currentUser\.id !== user\.id/)
  assert.match(proxy, /currentUser\.app_metadata\?\.platform_owner/)
  assert.doesNotMatch(proxy, /user\.app_metadata\?\.platform_owner/)
})

test('health endpoints accept the deployment-aware resolved Supabase URL', async () => {
  for (const path of [
    '../src/app/api/health/route.ts',
    '../src/app/api/health/auth/route.ts',
  ]) {
    const route = await read(path)
    assert.match(route, /getSupabaseUrl\(\)/)
    assert.match(route, /getSupabasePublishableKey\(\)/)
    assert.doesNotMatch(route, /process\.env\.NEXT_PUBLIC_SUPABASE_URL/)
  }
})

test('privileged client fails closed without a matching server-only project URL', async () => {
  const admin = await read('../src/lib/supabase/admin.ts')
  assert.match(admin, /SUPABASE_SERVICE_ROLE_KEY/)
  assert.match(admin, /SUPABASE_URL/)
  assert.match(admin, /privilegedProjectUrl !== appProjectUrl/)
  assert.match(admin, /server-only/)
})

test('role-aware profile service denies missing profiles and uses the permission catalog', async () => {
  const service = await read('../src/lib/supabase/services/profiles.ts')
  assert.match(service, /\.eq\('id', claims\.sub\)/)
  assert.match(service, /hasPermission\(/)
  assert.match(service, /authorized: false/)
  assert.match(service, /server-only/)
})
