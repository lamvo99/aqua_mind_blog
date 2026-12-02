import { createClient } from '@sanity/client'
import fs from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const ENV_FILE = path.join(ROOT, '.env.local')
const TYPES = ['species', 'plant', 'coral', 'invertebrate', 'equipment', 'problem']
const QUERY = `*[_type in $types && defined(slug.current) && !(_id in path("drafts.**"))] | order(_type asc, slug.current asc) { ..., "slugCurrent": slug.current }`

const env = fs.readFileSync(ENV_FILE, 'utf8').replace(/^\uFEFF/, '')
for (const line of env.split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z0-9_]+)\s*=\s*(.*)$/)
  if (match) process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-05-25'
if (projectId !== 'zeohjejw' || dataset !== 'production') {
  throw new Error(`Unexpected target project/dataset: ${projectId}/${dataset}`)
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
  perspective: 'published',
})

const first = await client.fetch(QUERY, { types: TYPES })
const second = await client.fetch(QUERY, { types: TYPES })
const revMap = (docs) => Object.fromEntries(docs.map((doc) => [doc._id, doc._rev]))
const firstRevs = revMap(first)
const secondRevs = revMap(second)
const revChanged = Object.keys(firstRevs).filter((id) => firstRevs[id] !== secondRevs[id])

const retrievedAt = new Date().toISOString()
const documentsText = JSON.stringify(first, null, 2)
const sha256 = crypto.createHash('sha256').update(documentsText, 'utf8').digest('hex')
const counts = Object.fromEntries(TYPES.map((type) => [type, first.filter((doc) => doc._type === type).length]))
const missingTypes = TYPES.filter((type) => counts[type] === 0)
const duplicateSlugs = []
for (const type of TYPES) {
  const seen = new Map()
  for (const doc of first.filter((item) => item._type === type)) {
    seen.set(doc.slugCurrent, (seen.get(doc.slugCurrent) || 0) + 1)
  }
  for (const [slug, count] of seen) if (count > 1) duplicateSlugs.push({ type, slug, count })
}

const exportDoc = {
  transport: 'Sanity HTTP query via @sanity/client fetch (read-only GET query)',
  projectId,
  dataset,
  apiVersion,
  perspective: 'published',
  useCdn: false,
  query: QUERY,
  requestedTypes: TYPES,
  retrievedAt,
  documents: first,
}

const manifest = {
  readOnly: true,
  mutationPerformed: false,
  projectId,
  dataset,
  apiVersion,
  perspective: 'published',
  useCdn: false,
  transport: 'GET/query only; no mutation endpoint, transaction, POST import or publish',
  query: QUERY,
  requestedTypes: TYPES,
  foundCount: first.length,
  counts,
  missingTypes,
  duplicateSlugs,
  pagination: 'single query, no pagination',
  repeatedReadStable: revChanged.length === 0,
  revChanged,
  documentsSha256: sha256,
  exportedAt: retrievedAt,
  note: 'Read-only production query used only to establish the current inventory. No credentials or tokens are included in this artifact.',
}

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'production-readonly-export.json'), JSON.stringify(exportDoc, null, 2), 'utf8')
fs.writeFileSync(path.join(OUT_DIR, 'export-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8')

console.log(JSON.stringify({
  projectId,
  dataset,
  found: first.length,
  counts,
  missingTypes,
  duplicateSlugs,
  repeatedReadStable: manifest.repeatedReadStable,
  revChanged,
  sha256,
}, null, 2))
