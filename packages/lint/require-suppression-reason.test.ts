import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, expect, test } from 'vitest'

const OXLINT = path.join(import.meta.dirname, 'node_modules/.bin/oxlint')

const dir = mkdtempSync(path.join(tmpdir(), 'suppression-reason-'))
afterAll(() => rmSync(dir, { recursive: true }))

writeFileSync(
  path.join(dir, '.oxlintrc.json'),
  JSON.stringify({
    jsPlugins: [
      path.join(import.meta.dirname, 'require-suppression-reason.ts'),
    ],
    rules: { 'foundation/require-suppression-reason': 'error' },
  }),
)

const lint = (source: string) => {
  writeFileSync(path.join(dir, 'fixture.ts'), source)
  const { status, stdout, stderr } = spawnSync(OXLINT, ['fixture.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })
  return { status, output: stdout + stderr }
}

test.each([
  [
    'a lint directive ending with its reason',
    '// oxlint-disable-next-line no-debugger -- pauses on purpose\ndebugger',
  ],
  [
    'directives stacked under one comment',
    '// Wrong on purpose.\n// @ts-expect-error\n// eslint-disable-next-line no-debugger\ndebugger',
  ],
  [
    'a TypeScript directive followed by its reason',
    '// @ts-expect-error a string on purpose\nexport const n: number = "x"',
  ],
])('%s passes', (_, source) => {
  const { status, output } = lint(source)

  expect(output).not.toContain('Say why')
  expect(status).toBe(0)
})

test.each([
  [
    'a lint directive with no reason',
    '// eslint-disable-next-line no-debugger\ndebugger',
  ],
  [
    'a TypeScript directive with no reason',
    '// @ts-ignore\nexport const n: number = "x"',
  ],
  [
    'a comment at the end of the line above, which explains that line',
    'export const a = 1 // one\n// oxlint-disable-next-line no-debugger\ndebugger',
  ],
])('%s is reported', (_, source) => {
  const { status, output } = lint(source)

  expect(status).toBe(1)
  expect(output).toContain('Say why')
})
