const fs = require('node:fs')
const path = require('node:path')

const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'
const OUT = 'reports/SPEC29'
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const registry = JSON.parse(fs.readFileSync('lib/content/spec28-evidence-sources.json', 'utf8'))
const sourceById = new Map(registry.sources.map((s) => [s.sourceId, s]))

const SLUGS = [
  'anchor-worm-lernaea','black-beard-algae','brown-diatom-algae','columnaris-cotton-mouth',
  'dinoflagellates','dropsy','fin-rot','fish-lice-argulus','flukes-gill-skin-parasites',
  'pop-eye-exophthalmia','saprolegnia-water-mold','staghorn-algae','swim-bladder-disease',
  'temperature-shock','velvet-disease-oodinium',
]
const problemBySlug = new Map(docs.filter((d) => d._type === 'problem').map((d) => [d.slugCurrent, d]))

function parseCsv(text) {
  const rows = []
  for (const line of text.trim().split(/\r?\n/)) {
    const out = []; let cur = ''; let q = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
      else if (ch === '"') q = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur); rows.push(out)
  }
  return rows
}
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

const phase1 = parseCsv(fs.readFileSync(path.join(OUT, 'problem-claim-adjudication.csv'), 'utf8'))
const phase1Header = phase1[0]
const phase1Rows = phase1.slice(1).map((r) => Object.fromEntries(phase1Header.map((k, i) => [k, r[i]])))
const phase1ByClaim = new Map(phase1Rows.map((r) => [r.claim_id, r]))

const targetClaims = evidence.claims.filter((c) => c.type === 'problem' && SLUGS.includes(c.slug))
const changed = targetClaims.filter((c) => c.status !== 'NEEDS_EVIDENCE')
const held = targetClaims.filter((c) => c.status === 'NEEDS_EVIDENCE')

const sourceUsage = new Map()
for (const c of targetClaims) {
  for (const id of c.sourceIds || []) {
    sourceUsage.set(id, (sourceUsage.get(id) || 0) + 1)
  }
}

const ingestionRows = [
  { sourceId: 'S184', phase1: 'P1', status: 'INGESTED', note: 'Professional veterinary manual; suitable for identity/symptoms/causes/diagnostic claims. No consumer dose ingested.' },
  { sourceId: 'S185', phase1: 'P2', status: 'INGESTED', note: 'Merck pet-owner edition; suitable for general identity/symptoms/causes/diagnostic claims, lower detail than professional pages.' },
  { sourceId: 'S186', phase1: 'P3', status: 'INGESTED_LIMITED', note: 'Vet-reviewed consumer article; suitable for swim-bladder signs/causes only. Not used for fasting or medication protocols.' },
  { sourceId: 'S187', phase1: 'P4', status: 'INGESTED_HOBBY_ONLY', note: 'Specialist hobby source; ingested for BBA identity/symptoms/causes only. Not clinical evidence; no algicide protocol linked.' },
  { sourceId: 'S188', phase1: 'P5', status: 'INGESTED_LIMITED', note: 'Peer-reviewed but species-specific laboratory study; only the temperature-stress cause claim is linked. No treatment or universal threshold.' },
  { sourceId: 'S189', phase1: 'NEW', status: 'INGESTED_HOBBY_ONLY', note: 'Specialist hobby source; brown-diatom identity/symptoms/causes only. It disputes silicate as the sole cause; no treatment linked.' },
  { sourceId: 'S190', phase1: 'NEW', status: 'INGESTED_HOBBY_ONLY', note: 'Specialist hobby source; staghorn identity/symptoms/causes only. No algaecide protocol linked.' },
  { sourceId: 'S191', phase1: 'NEW', status: 'INGESTED_HOBBY_ONLY', note: 'Specialist reef hobby source; reef dinoflagellate identity/symptoms/causes only. Not the fish-parasite Piscinoodinium/Amyloodinium entry; no control protocol linked.' },
  { sourceId: 'S10', phase1: 'EXISTING', status: 'SUPPORT_KEYS_EXPANDED', note: 'Existing canonical veterinary source; added waterType/causes/whatToCheck support keys for anchor worm, fish lice, flukes, pop-eye and Saprolegnia.' },
  { sourceId: 'S15', phase1: 'EXISTING', status: 'SUPPORT_KEYS_EXPANDED', note: 'Existing canonical veterinary source; added identity/causes/whatToCheck support keys for temperature-shock physiology.' },
]

const ingestionHeader = ['source_id','phase1_id','title','source_type','publisher','published_at','updated_at','url','ingestion_status','supported_claim_keys','linked_records','linked_claim_count','limitations','verification_note']
const ingestionLines = [ingestionHeader.map(csvCell).join(',')]
for (const row of ingestionRows) {
  const s = sourceById.get(row.sourceId)
  if (!s) throw new Error(`missing source ${row.sourceId}`)
  const linked = targetClaims.filter((c) => (c.sourceIds || []).includes(row.sourceId))
  ingestionLines.push([
    row.sourceId, row.phase1, s.title, s.sourceType, s.publisher || '', s.publishedAt || '', s.updatedAt || '',
    s.url, row.status, (s.supportedClaimKeys || []).join('; '),
    [...new Set(linked.map((c) => c.slug))].join('; '), String(linked.length), s.limitations, row.note,
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(OUT, 'phase2-source-ingestion-log.csv'), ingestionLines.join('\n') + '\n')

const changeHeader = ['record_slug','record_id','claim_id','claim_key','previous_status','new_status','confidence','source_ids','source_scope','note','treatment_or_diagnostic_claim','phase1_proposed_action']
const changeLines = [changeHeader.map(csvCell).join(',')]
for (const c of changed) {
  const p1 = phase1ByClaim.get(`problem:${c.slug}:${c.claimKey}`)
  changeLines.push([
    c.slug, c.recordId, `problem:${c.slug}:${c.claimKey}`, c.claimKey, 'NEEDS_EVIDENCE', c.status,
    c.confidence, (c.sourceIds || []).join('; '), c.sourceScope, c.note,
    ['whatToCheck','whatNotToDo'].includes(c.claimKey) ? 'yes' : 'no',
    p1 ? p1.proposed_action : '',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(OUT, 'phase2-claim-status-changes.csv'), changeLines.join('\n') + '\n')

const heldMd = `# SPEC29 Phase 2 — Held Claims

**Phase:** evidence completion and source ingestion
**Held claims:** ${held.length}
**Reason:** treatment/chemical/diagnostic-protocol claims, or claims with no adequate source, remain \`NEEDS_EVIDENCE\`; no qualified reviewer approved them.

## Held claims by record

| Record | Claim key | Reason |
|---|---|---|
${held.map((c) => {
  const p1 = phase1ByClaim.get(`problem:${c.slug}:${c.claimKey}`)
  const reason = c.claimKey === 'category'
    ? 'Internal SPEC24 taxonomy; not external evidence'
    : c.claimKey === 'whatToCheck' || c.claimKey === 'whatNotToDo'
      ? 'Treatment/chemical/diagnostic protocol; specialist-held'
      : 'No adequate reviewed source'
  return `| \`${c.slug}\` | \`${c.claimKey}\` | ${reason}${p1 ? `; Phase 1 action: ${p1.proposed_action}` : ''} |`
}).join('\n')}

## Rules preserved

- No dose, concentration, duration or medication protocol was added.
- No treatment claim was promoted.
- The 15 records remain primary \`NEEDS_SPECIALIST_REVIEW\`.
- No record is fully verified.
`
fs.writeFileSync(path.join(OUT, 'phase2-held-claims.md'), heldMd)

console.log(JSON.stringify({
  sources: registry.sources.length,
  targetClaims: targetClaims.length,
  changed: changed.length,
  held: held.length,
  changedByRecord: changed.reduce((a, c) => { a[c.slug] = (a[c.slug] || 0) + 1; return a }, {}),
  heldByRecord: held.reduce((a, c) => { a[c.slug] = (a[c.slug] || 0) + 1; return a }, {}),
  sourceUsage: Object.fromEntries([...sourceUsage.entries()].sort()),
}, null, 2))
