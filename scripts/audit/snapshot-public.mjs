#!/usr/bin/env node
/** Read-only snapshot of every publicly readable document (no drafts/assets). */
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { createClient } from "@sanity/client"

const client = createClient({
  projectId: "zeohjejw",
  dataset: "production",
  apiVersion: "2024-10-01",
  useCdn: false,
})
const out = process.argv[2] || `F:/AquaMind/backups/aquamind-public-snapshot-${Date.now()}.ndjson`
const docs = await client.fetch(`*[]`)
fs.mkdirSync(path.dirname(out), { recursive: true })
const content = docs.map((doc) => JSON.stringify(doc)).join("\n") + "\n"
fs.writeFileSync(out, content)
const hash = crypto.createHash("sha256").update(content).digest("hex")
console.log(`docs=${docs.length} bytes=${Buffer.byteLength(content)} sha256=${hash}`)
console.log(`path=${out}`)
