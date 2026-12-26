import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = fileURLToPath(new URL('../', import.meta.url))
const textExtensions = /\.(?:[cm]?[jt]sx?|html?|json|css|svg|txt|webmanifest|ya?ml)$/i
const forbidden = [
  /pagesense\.io|pagesenseCode|zps-page-screen|_ps_conf|(?:window|globalThis)\s*\.\s*pagesense\b|@zoho\/pagesense/i,
  /@vercel\/speed-insights|\bSpeedInsights\b|\/_vercel\/speed-insights/i,
]

function containsTracking(source) {
  return forbidden.some((pattern) => pattern.test(source))
}

function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(filename)
    if (entry.isFile() && textExtensions.test(entry.name)) return [filename]
    return []
  })
}

test('analytics privacy guard recognizes known tracker integrations', () => {
  for (const example of [
    '<script src="https://cdn.pagesense.io/js/project/example.js"></script>',
    '<script id="pagesenseCode"></script>',
    'window.pagesense = []',
    'window._ps_conf = {}',
    '<style id="zps-page-screen"></style>',
    "import { SpeedInsights } from '@vercel/speed-insights/next'",
    '<SpeedInsights />',
    'fetch("/_vercel/speed-insights/vitals")',
  ]) assert.equal(containsTracking(example), true, example)

  for (const example of [
    'fetch("/api/reports", { method: "POST" })',
    'fetch("/api/drafts/report")',
    'require("server-only")',
    'PageSense activation remains blocked.',
  ]) assert.equal(containsTracking(example), false, example)
})

test('shared application and deployment sources have no known PageSense or Speed Insights integration', () => {
  const candidates = [
    ...sourceFiles(path.join(root, 'src')),
    ...sourceFiles(path.join(root, 'public')),
    ...fs.readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^(?:next\.config\.|vercel\.json$|middleware\.|proxy\.|instrumentation(?:-client)?\.)/.test(entry.name))
      .map((entry) => path.join(root, entry.name)),
  ]

  assert.ok(candidates.includes(path.join(root, 'src/app/layout.tsx')), 'shared root layout must be scanned')
  assert.ok(candidates.includes(path.join(root, 'src/app/reports/new/report-form.tsx')), 'sensitive report form must be scanned')

  const matches = candidates.filter((filename) => containsTracking(fs.readFileSync(filename, 'utf8')))
  assert.deepEqual(matches.map((filename) => path.relative(root, filename)), [], 'marketing trackers must not load in the application')
})
