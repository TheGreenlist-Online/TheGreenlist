import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('Supabase project identity is bound to the Vercel deployment target', async () => {
  const env = await read('../src/lib/supabase/env.ts')
  assert.match(env, /idtnlninotxwqpznbwur/)
  assert.match(env, /otmaxtjstvbfckpgbwdi/)
  assert.match(env, /VERCEL_ENV/)
  const nextConfig = await read('../next.config.js')
  assert.match(nextConfig, /NEXT_PUBLIC_VERCEL_ENV: process\.env\.VERCEL_ENV/)
  assert.match(env, /expectedProjectRef/)
  assert.match(env, /parsedUrl\.hostname/)
  assert.match(env, /configuredUrl \|\| `https:\/\/\$\{projectRef\}\.supabase\.co`/)
})

test('browser, server, proxy, and admin clients use generated database types', async () => {
  const paths = [
    '../src/lib/supabase/client.ts',
    '../src/lib/supabase/server.ts',
    '../src/lib/supabase/proxy.ts',
    '../src/lib/supabase/admin.ts',
  ]
  for (const path of paths) {
    const source = await read(path)
    assert.match(source, /Database/)
  }

  const browser = await read('../src/lib/supabase/client.ts')
  assert.doesNotMatch(browser, /SERVICE_ROLE|SECRET_KEY/)
})

test('protected-route session validation verifies JWT claims', async () => {
  const proxy = await read('../src/lib/supabase/proxy.ts')
  assert.match(proxy, /auth\.getClaims\(\)/)
  assert.match(proxy, /claims\.sub/)
  assert.doesNotMatch(proxy, /auth\.getSession\(\)/)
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
  assert.match(service, /\.eq\('id', principal\.user\.id\)/)
  assert.match(service, /hasPermission\(/)
  assert.match(service, /authorized: false/)
  assert.match(service, /server-only/)
})
