import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

// Execute the route and component handlers with isolated hooks and Auth.
function fixture() {
  const state = []
  let index
  const config = {
    url: 'https://otmaxtjstvbfckpgbwdi.supabase.co', owner: true,
    user: { id: 'owner', factors: [] }, env: { VERCEL_ENV: 'preview' },
  }
  const calls = []
  const mfa = {
    listFactors: () => ({ data: { all: config.user.factors, totp: config.user.factors } }),
    enroll() {
      calls.push('enroll')
      config.user.factors.push({ id: 'new', factor_type: 'totp', status: 'unverified' })
      return { data: { id: 'new', totp: { secret: 'fixture' } } }
    },
    challenge: () => ({ data: { id: 'challenge' } }),
    verify() {
      calls.push('verify')
      config.user.factors[0].status = 'verified'
      return { data: {} }
    },
    getAuthenticatorAssuranceLevel: () => ({ error: new Error('offline') }),
    unenroll: ({ factorId }) => { calls.push('remove ' + factorId); return {} },
  }
  const client = {
    auth: { mfa, getUser: () => ({ data: { user: config.user } }) },
    rpc: () => ({ data: config.owner }),
  }
  const dependencies = {
    useState(initial) {
      const i = index++
      if (i >= state.length) state.push(initial)
      return [state[i], value => { state[i] = value }]
    },
    useRef: initial => dependencies.useState({ current: initial })[0],
    useMemo: fn => fn(),
    createSupabaseBrowserClient: () => client,
    createSupabaseServerClient: () => client,
    getSupabaseUrl: () => config.url,
    redirect: path => { throw new Error(path) },
    Button: 'button', Input: 'input',
    jsx: (type, props) => ({ type, props }),
  }
  dependencies.jsxs = dependencies.jsx
  function load(name) {
    const source = readFileSync(new URL('../src/app/auth/owner-security/' + name + '.tsx', import.meta.url), 'utf8')
    const exports = {}
    runInNewContext(ts.transpileModule(source, { compilerOptions: {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
    } }).outputText, { exports, require: () => dependencies, process: { env: config.env } })
    return exports.default
  }
  const component = load('owner-mfa')
  function render() {
    index = 0
    const elements = {}
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit)
      if (!node?.props) return
      elements[node.props.role || node.props.type || node.type] = node.props
      visit(node.props.children)
    }
    visit(component({ ownerId: 'owner' }))
    return elements
  }
  return { config, calls, render, page: load('page'), mfa }
}

test('verification clears setup before assurance fails, including stale cancellation', async () => {
  const { render, calls, mfa } = fixture()
  await render().button.onClick()
  const cancel = render().button.onClick
  render().text.onChange({ target: { value: '123456' } })
  let pendingAtRead
  mfa.getAuthenticatorAssuranceLevel = () => {
    pendingAtRead = render().button
    throw new Error('offline')
  }
  await render().form.onSubmit({ preventDefault() {} })
  assert.equal(pendingAtRead, undefined)
  assert.ok(render().alert)
  assert.equal(render().button, undefined)
  await cancel()
  assert.deepEqual(calls, ['enroll', 'verify'])
})

test('double prepare enrolls once and cancellation removes only unfinished setup', async () => {
  const { render, calls } = fixture()
  const start = render().button.onClick
  await Promise.all([start(), start()])
  await render().button.onClick()
  assert.deepEqual(calls, ['enroll', 'remove new'])
  assert.equal(render().form, undefined)
})

test('existing factors prevent duplicate enrollment', async () => {
  for (const status of ['verified', 'unverified']) {
    const { config, render, calls } = fixture()
    config.user.factors.push({ id: 'existing', status })
    await render().button.onClick()
    assert.deepEqual(calls, [])
    assert.equal(Boolean(render().form), status === 'verified')
  }
})

test('owner revocation blocks cancellation and verification', async () => {
  const { config, render, calls } = fixture()
  await render().button.onClick()
  config.owner = false
  await render().button.onClick()
  render().text.onChange({ target: { value: '123456' } })
  await render().form.onSubmit({ preventDefault() {} })
  assert.deepEqual(calls, ['enroll'])
})

test('route rejects signed-out, non-owner and production requests', async () => {
  const { config, page, render, calls } = fixture()
  config.env.VERCEL_ENV = 'production'
  await assert.rejects(page(), /dashboard/)
  config.env.VERCEL_ENV = 'preview'
  config.owner = false
  await assert.rejects(page(), /dashboard/)
  await render().button.onClick()
  config.owner = true
  config.user = null
  await assert.rejects(page(), /signin/)
  config.user = { id: 'owner', factors: [] }
  config.url = 'https://idtnlninotxwqpznbwur.supabase.co'
  await assert.rejects(page(), /dashboard/)
  await render().button.onClick()
  assert.deepEqual(calls, [])
})

test('server owner override requires a positive live RPC even with flagged metadata', async () => {
  const source = readFileSync(new URL('../src/lib/supabase/platform-owner.ts', import.meta.url), 'utf8')
  const exports = {}
  runInNewContext(ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } }).outputText, { exports })
  for (const [result, expected] of [
    [{ data: true }, true], [{ data: false }, false], [{ data: 'true' }, false],
    [{ data: true, error: new Error('denied') }, false],
  ]) {
    const client = {
      user: { app_metadata: { platform_owner: true } },
      rpc(name) {
        assert.equal(name, 'is_platform_owner')
        return result
      },
    }
    assert.equal(await exports.isCurrentPlatformOwner(client), expected)
  }
})
