/**
 * SPEC 25 — deterministic publish closure gate CLI.
 *
 * It compiles the TypeScript gate (which imports the real
 * `validatePublishClosure`) to a temporary directory, runs it against the
 * local fixtures or a supplied JSON records file, prints machine-readable
 * JSON, and exits non-zero on a closure failure.
 *
 * No network, Sanity client, credentials or production writes.
 */

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const ROOT = path.resolve(__dirname, '..')
const GATE_SOURCE = path.join(ROOT, 'scripts', 'spec25-publish-gate.ts')

function usage() {
  return [
    'Usage: node scripts/spec25-publish-gate.cjs [--input records.json] [--text]',
    '',
    'Default: validate the local SPEC 24/24.2 pilot fixtures.',
    '--input: JSON file containing { "records": GateRecord[] } or a GateRecord[].',
    '--text:  human-readable output instead of JSON.',
  ].join('\n')
}

function compileGate(outDir) {
  const tsc = require.resolve('typescript/bin/tsc')
  const result = spawnSync(
    process.execPath,
    [
      tsc,
      GATE_SOURCE,
      '--outDir',
      outDir,
      '--module',
      'commonjs',
      '--target',
      'ES2020',
      '--moduleResolution',
      'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict',
    ],
    { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  )
  if (result.status !== 0) {
    const detail = [result.stdout, result.stderr].filter(Boolean).join('\n').trim()
    throw new Error(`gate compilation failed${detail ? `:\n${detail}` : ''}`)
  }
}

function loadInput(inputPath) {
  if (!inputPath) return undefined
  const raw = JSON.parse(fs.readFileSync(path.resolve(inputPath), 'utf8'))
  const records = Array.isArray(raw) ? raw : raw.records
  if (!Array.isArray(records)) {
    throw new Error('input must be an array or an object with a records array')
  }
  let registry = Array.isArray(raw) ? undefined : raw.registry
  if (!registry) {
    const byId = new Map()
    for (const record of records) {
      for (const source of record.evidenceSources || []) {
        if (source && source.sourceId && !byId.has(source.sourceId)) byId.set(source.sourceId, source)
      }
    }
    registry = Array.from(byId.values())
  }
  return { records, registry }
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--help')) {
    console.log(usage())
    return
  }

  const inputIndex = args.indexOf('--input')
  const inputPath = inputIndex >= 0 ? args[inputIndex + 1] : undefined
  const text = args.includes('--text')
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec25-gate-'))

  try {
    compileGate(outDir)
    const gate = require(path.join(outDir, 'scripts', 'spec25-publish-gate.js'))
    const input = loadInput(inputPath)
    const result = input ? gate.runGate(input.records, input.registry) : gate.runGate()
    if (text) {
      console.log(gate.formatGateResult(result))
    } else {
      console.log(JSON.stringify(result, null, 2))
    }
    process.exitCode = result.ok ? 0 : 1
  } catch (error) {
    console.error(`Publish closure gate could not run: ${error.message}`)
    process.exitCode = 1
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true })
  }
}

main()
