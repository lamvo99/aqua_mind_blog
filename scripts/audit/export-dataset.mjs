#!/usr/bin/env node
/**
 * Export the full Sanity dataset to an NDJSON archive outside the repo.
 * Reads SANITY_API_TOKEN from the environment; never prints it.
 *
 * Usage:
 *   SANITY_API_TOKEN=... node scripts/audit/export-dataset.mjs <output.ndjson>
 */
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

const token = process.env.SANITY_API_TOKEN
const projectId = process.env.SANITY_PROJECT_ID || "zeohjejw"
const dataset = process.env.SANITY_DATASET || "production"
const out = process.argv[2]

if (!token) {
  console.error("SANITY_API_TOKEN is required")
  process.exit(2)
}
if (!out) {
  console.error("Usage: node scripts/audit/export-dataset.mjs <output.ndjson>")
  process.exit(2)
}

fs.mkdirSync(path.dirname(out), { recursive: true })
const url = `https://${projectId}.api.sanity.io/v2021-06-07/data/export/${dataset}`
const response = await fetch(url, {
  headers: { Authorization: `Bearer ${token}`, Accept: "application/x-ndjson" },
})
if (!response.ok || !response.body) {
  const text = await response.text().catch(() => "")
  console.error(`Export failed: HTTP ${response.status} ${text.slice(0, 300)}`)
  process.exit(1)
}

const temp = `${out}.part`
await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(temp))
fs.renameSync(temp, out)

const hash = crypto.createHash("sha256")
await pipeline(fs.createReadStream(out), hash)
const stat = fs.statSync(out)
console.log(`Wrote ${out}`)
console.log(`bytes=${stat.size} sha256=${hash.digest("hex")}`)
