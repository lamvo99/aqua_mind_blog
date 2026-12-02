/**
 * SPEC 27 — validate the local quality operation ledger.
 *
 * Compiles the TypeScript ledger and the existing evidence registry to a
 * temporary directory, validates every operation, and prints machine-readable
 * JSON. No network, Sanity write or production access.
 */

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const ROOT = path.resolve(__dirname, '..')
const LEDGER_SOURCE = path.join(ROOT, 'lib', 'pilots', 'spec27-quality-ledger.ts')

function compile(outDir) {
  const tsc = require.resolve('typescript/bin/tsc')
  const result = spawnSync(
    process.execPath,
    [
      tsc,
      LEDGER_SOURCE,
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
    throw new Error(`ledger compilation failed${detail ? `:\n${detail}` : ''}`)
  }
}

function main() {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec27-ledger-'))
  try {
    compile(outDir)
    const { SPEC27_QUALITY_LEDGER } = require(path.join(outDir, 'pilots', 'spec27-quality-ledger.js'))
    const { validateLedger, summarizeLedger } = require(path.join(outDir, 'quality', 'ledger.js'))
    const { SPEC24_SOURCES } = require(path.join(outDir, 'pilots', 'spec24-fixtures.js'))
    const issues = validateLedger(SPEC27_QUALITY_LEDGER, SPEC24_SOURCES)
    const result = {
      ok: issues.length === 0,
      spec: SPEC27_QUALITY_LEDGER.spec,
      dataMutationStatus: SPEC27_QUALITY_LEDGER.dataMutationStatus,
      summary: summarizeLedger(SPEC27_QUALITY_LEDGER),
      issues,
    }
    console.log(JSON.stringify(result, null, 2))
    process.exitCode = result.ok ? 0 : 1
  } catch (error) {
    console.error(`Quality ledger could not run: ${error.message}`)
    process.exitCode = 1
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true })
  }
}

main()
