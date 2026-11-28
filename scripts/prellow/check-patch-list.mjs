#!/usr/bin/env node
// Prellow fork: every Orca file this fork changes must be listed in PRELLOW-PATCHES.md, and every listed file must really differ.
// Usage: node scripts/prellow/check-patch-list.mjs [--base <commit>]   (default: the commit in PRELLOW-BASE, the upstream release the fork follows)
// Files the fork owns outright (new files under the prefixes below, and PRELLOW-*) need no entry; changing an existing Orca file does.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const OWNED_PREFIXES = ['src/prellow/', 'src/renderer/src/web/prellow-', 'scripts/prellow/', 'docs/prellow/', 'PRELLOW-']
const MAX_CHANGED_ORCA_FILES = 25

const args = process.argv.slice(2)
const baseArg = args[args.indexOf('--base') + 1]
const base = (args.includes('--base') && baseArg) || readFileSync('PRELLOW-BASE', 'utf8').trim()

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim()
const changed = git('diff', '--name-status', '--no-renames', `${base}`, 'HEAD')
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [status, ...rest] = line.split('\t')
    return { status, path: rest.join('\t') }
  })

const owned = (p) => OWNED_PREFIXES.some((prefix) => p.startsWith(prefix))
const touchedOrca = changed.filter((c) => !(c.status === 'A' && owned(c.path)) && !owned(c.path))

const listed = new Set(
  readFileSync('PRELLOW-PATCHES.md', 'utf8')
    .split('\n')
    .map((l) => /^\|\s*`([^`]+)`\s*\|/.exec(l)?.[1])
    .filter(Boolean)
)

const problems = []
for (const c of touchedOrca) {
  if (!listed.has(c.path)) problems.push(`not listed in PRELLOW-PATCHES.md: ${c.path} (${c.status})`)
}
const touchedPaths = new Set(changed.map((c) => c.path))
for (const p of listed) {
  if (!touchedPaths.has(p)) problems.push(`listed but unchanged since ${base.slice(0, 10)}: ${p}`)
}
const modified = touchedOrca.filter((c) => c.status !== 'A')
if (modified.length > MAX_CHANGED_ORCA_FILES) {
  problems.push(`${modified.length} existing Orca files changed; the fork's limit is ${MAX_CHANGED_ORCA_FILES} (keep patches small so upstream merges stay easy)`)
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`patch list ok: ${touchedOrca.length} Orca files changed (${modified.length} modified) since ${base.slice(0, 10)}`)
