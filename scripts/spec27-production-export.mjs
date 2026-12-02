import { createClient } from '@sanity/client'
import fs from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC27_PRODUCTION_RECONCILIATION')
const ENV_FILE = path.join(ROOT, '.env.local')
const SLUGS = [
  'xenia-spp',
  'oscar',
  'koi',
  'problem-coral-bleaching',
  'problem-brown-jelly-disease',
  'problem-rapid-tissue-necrosis-rtn',
  'problem-slow-tissue-necrosis-stn',
  'problem-aiptasia-infestation',
  'hydra-infestation',
  'planaria-infestation',
]
const QUERY = `*[_type in ["coral","species","problem"] && slug.current in $slugs && !(_id in path("drafts.**"))] | order(slug.current asc) { ..., "slugCurrent": slug.current }`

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

const first = await client.fetch(QUERY, { slugs: SLUGS })
const second = await client.fetch(QUERY, { slugs: SLUGS })
const revMap = (docs) => Object.fromEntries(docs.map((doc) => [doc._id, doc._rev]))
const firstRevs = revMap(first)
const secondRevs = revMap(second)
const revChanged = Object.keys(firstRevs).filter((id) => firstRevs[id] !== secondRevs[id])

const retrievedAt = new Date().toISOString()
const documentsText = JSON.stringify(first, null, 2)
const sha256 = crypto.createHash('sha256').update(documentsText, 'utf8').digest('hex')

const exportDoc = {
  transport: 'Sanity HTTP query via @sanity/client fetch (read-only GET query)',
  projectId,
  dataset,
  apiVersion,
  perspective: 'published',
  useCdn: false,
  query: QUERY,
  requestedSlugs: SLUGS,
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
  requestedSlugs: SLUGS,
  requestedCount: SLUGS.length,
  foundCount: first.length,
  returnedIds: first.map((doc) => ({ _id: doc._id, _type: doc._type, slug: doc.slugCurrent, _rev: doc._rev })),
  missingSlugs: SLUGS.filter((slug) => !first.some((doc) => doc.slugCurrent === slug)),
  duplicateSlugs: SLUGS.filter((slug) => first.filter((doc) => doc.slugCurrent === slug).length > 1),
  pagination: 'single query, no pagination',
  repeatedReadStable: revChanged.length === 0,
  revChanged,
  documentsSha256: sha256,
  exportedAt: retrievedAt,
  note: 'Read-only production query. No credentials or tokens are included in this artifact.',
}

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'production-readonly-export.json'), JSON.stringify(exportDoc, null, 2), 'utf8')
fs.writeFileSync(path.join(OUT_DIR, 'export-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8')

console.log(JSON.stringify({
  projectId,
  dataset,
  found: first.length,
  expected: SLUGS.length,
  missing: manifest.missingSlugs,
  duplicate: manifest.duplicateSlugs,
  repeatedReadStable: manifest.repeatedReadStable,
  revChanged,
  sha256,
  ids: manifest.returnedIds,
}, null, 2))
