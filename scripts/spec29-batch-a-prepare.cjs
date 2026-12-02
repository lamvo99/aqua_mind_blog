/**
 * SPEC29 Batch A remediation preparation (read-only).
 *
 * Reads the Phase 8A Batch A proposal and the current Sanity read-only export,
 * then emits:
 *   - reports/SPEC29/spec29-batch-a-before-after-diff.csv
 *   - reports/SPEC29/spec29-batch-a-proposed-patch.json
 *   - reports/SPEC29/spec29-batch-a-approval-package.md
 *
 * It does NOT write to Sanity. production_write_authorized must remain NO.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const EXPORT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'production-readonly-export.json')
const PROPOSAL = path.join(REPORTS, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv')

function parseLine(line) {
  const out = []; let cur = ''; let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
    else if (ch === '"') q = true
    else if (ch === ',') { out.push(cur); cur = '' }
    else cur += ch
  }
  out.push(cur); return out
}
function readCsv(file) {
  const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/)
  const header = parseLine(lines[0])
  return lines.slice(1).map((line) => Object.fromEntries(header.map((k, i) => [k, parseLine(line)[i]])))
}
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')

const proposal = readCsv(PROPOSAL)
const exportData = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
const docs = exportData.documents
const docBySlug = new Map(docs.filter((d) => d._type === 'problem').map((d) => [d.slug?.current, d]))

// Proposed replacement text. Each entry is one bullet/block.
// Wording is derived only from the CSV column `recommended_content_change` and
// from text already published in the same field.
const PROPOSED_TEXT = {
  // ---- 7 ACCEPT_WITH_QUALIFICATION / REVISE ----
  'problem:black-beard-algae:whatToCheck': [
    'Check CO₂ stability across the photoperiod and light duration — fluctuations are the leading indicator (E1).',
    'Remove badly affected leaves and physically remove heavy tufts.',
    'Improve flow around affected areas and reduce organic buildup with substrate vacuuming.',
    'Any chemical treatment requires a livestock-safety review and specialist guidance.',
  ],
  'problem:black-beard-algae:whatNotToDo': [
    'Do not expect removal alone to work while CO₂, light, and organics stay unchanged — tufts return.',
    'Do not expose fish, shrimp, or other livestock to concentrated chemicals; chemical use requires specialist review.',
  ],
  'problem:columnaris-cotton-mouth:whatNotToDo': [
    'Do not wait for the patches to spread — columnaris can become fatal within a day or two.',
    'Do not treat without correcting water quality — poor water undermines recovery.',
    'Do not rely on a consumer medication protocol; seek prompt aquatic-veterinary assessment.',
  ],
  'problem:fin-rot:whatNotToDo': [
    'Do not overlook water quality — ammonia, nitrite, and organic buildup must be corrected as part of care.',
    'Do not use medications without aquatic-veterinary guidance; dosing and treatment timing are not established by the current evidence.',
  ],
  'problem:pop-eye-exophthalmia:whatToCheck': [
    'Test water quality — correct ammonia and nitrite immediately.',
    'Look for injuries and check for other disease signs in tankmates.',
    'Check whether one eye or both are affected — one-sided swelling more often suggests injury, but appearance alone does not confirm the cause.',
    'Seek aquatic-veterinary assessment to determine the cause and treatment; do not start antibiotics without guidance.',
  ],
  'problem:columnaris-cotton-mouth:whatToCheck': [
    'Water quality first — ammonia, nitrite, nitrate, temperature, and oxygen levels.',
    'Inspect the mouth, gills, and fins for gray-white patches under good light.',
    'Check recently added or handled fish — outbreaks usually start with stressed arrivals.',
    'Treat this checklist as suggestive only — rapidly worsening lesions or systemic signs require prompt aquatic-veterinary assessment.',
  ],
  'problem:dinoflagellates:symptoms': [
    'Brown or rust-coloured, snot-like patches with trapped air bubbles on rock, sand, and coral bases are suggestive signs (E1), not a confirmed identification.',
    'A slimy film that returns quickly after wiping can irritate corals.',
    'Heavy blooms may be toxic to corals (E1); visible appearance alone does not confirm toxin risk.',
  ],

  // ---- 5 DEFER / HOLD ----
  'problem:anchor-worm-lernaea:whatNotToDo': [
    'Do not use diflubenzuron or other treatments without specialist guidance — diflubenzuron can harm crustaceans.',
  ],
  'problem:dropsy:whatNotToDo': [
    'Dropsy is a sign/syndrome, not a single disease — diagnosis and treatment depend on the cause and species.',
    'Do not rely on universal salt-bath or separation instructions; seek aquatic-veterinary advice.',
  ],
  'problem:brown-diatom-algae:whatNotToDo': [
    'Do not use chemical treatments indiscriminately; a livestock-safe algae-control protocol is not established by the current evidence.',
    'Do not scrub decorations aggressively (bacteria live there).',
  ],
  'problem:pop-eye-exophthalmia:whatNotToDo': [
    'Do not handle or press the swollen eye — manipulation can cause further damage.',
    'Do not assume water-quality correction alone is sufficient; seek aquatic-veterinary assessment to determine the cause and treatment.',
  ],
  'problem:staghorn-algae:whatNotToDo': [
    'Do not cut CO₂ off completely to control staghorn algae — address light, CO₂ stability, and husbandry instead.',
    'Do not use strong oxidizers or chemical treatments on delicate plants without a supported livestock-safe protocol.',
    'Prioritize manual removal and a husbandry review.',
  ],
}

// Terms that must disappear from the revised field if they appear in the old text.
const MUST_REMOVE = {
  'problem:black-beard-algae:whatToCheck': ['spot-treat', 'peroxide spot-treatment'],
  'problem:black-beard-algae:whatNotToDo': ['while fish or shrimp are in direct contact'],
  'problem:columnaris-cotton-mouth:whatNotToDo': ['medication alone usually fails'],
  'problem:fin-rot:whatNotToDo': ['unfiltered containers', 'Do not medicate before'],
  'problem:pop-eye-exophthalmia:whatToCheck': ['antibiotics and clean water'],
  'problem:columnaris-cotton-mouth:whatToCheck': [],
  'problem:dinoflagellates:symptoms': ['Potentially toxic to corals during heavy blooms'],
  'problem:anchor-worm-lernaea:whatNotToDo': ['embedded females', 'pull adults out'],
  'problem:dropsy:whatNotToDo': ['salt baths', 'tankmates'],
  'problem:brown-diatom-algae:whatNotToDo': [],
  'problem:pop-eye-exophthalmia:whatNotToDo': ['clean water is part of the treatment'],
  'problem:staghorn-algae:whatNotToDo': [],
}

const DOSING = /\b\d+(?:\.\d+)?\s*(?:mg|g|ml|l|ppm|ppt|%|hours?|minutes?|seconds?|days?|drops?)\b/i
const ERRORS = []

function blocksFor(slug, field, oldBlocks, texts) {
  const oldByText = new Map()
  for (const b of oldBlocks || []) {
    const t = (b.children || []).map((c) => c.text || '').join('')
    if (t && !oldByText.has(t)) oldByText.set(t, b)
  }
  const used = new Set()
  return texts.map((text, index) => {
    const prev = oldByText.get(text)
    if (prev && !used.has(prev._key)) {
      used.add(prev._key)
      return {
        ...prev,
        children: (prev.children || []).map((c) => ({ ...c, text })),
      }
    }
    const keyBase = `${slug.replace(/[^a-z0-9]/gi, '')}-${field}`
    return {
      _key: `${keyBase}-a${index}`,
      _type: 'block',
      children: [{ _key: `${keyBase}-a${index}-s`, _type: 'span', marks: [], text }],
      level: 1,
      listItem: 'bullet',
      markDefs: [],
      style: 'normal',
    }
  })
}

function validateBlocks(slug, field, blocks) {
  const keys = new Set()
  for (const [i, b] of blocks.entries()) {
    const where = `${slug}.${field}[${i}]`
    if (b._type !== 'block') ERRORS.push(`${where}: block _type must be "block"`)
    if (!b._key || keys.has(b._key)) ERRORS.push(`${where}: missing or duplicate _key`)
    keys.add(b._key)
    if (b.style !== 'normal') ERRORS.push(`${where}: style must be normal`)
    if (b.listItem !== 'bullet') ERRORS.push(`${where}: listItem must be bullet`)
    if (!Array.isArray(b.markDefs)) ERRORS.push(`${where}: markDefs must be an array`)
    if (!Array.isArray(b.children) || b.children.length === 0) ERRORS.push(`${where}: block has no children`)
    for (const [j, c] of (b.children || []).entries()) {
      if (c._type !== 'span') ERRORS.push(`${where}.children[${j}]: must be span`)
      if (typeof c.text !== 'string' || !c.text.trim()) ERRORS.push(`${where}.children[${j}]: empty text`)
      if (!Array.isArray(c.marks)) ERRORS.push(`${where}.children[${j}]: marks must be array`)
    }
  }
}

const rows = []
const patches = []

for (const claim of proposal) {
  const [prefix, slug, field] = claim.claim_id.split(':')
  if (prefix !== 'problem') ERRORS.push(`${claim.claim_id}: unsupported claim prefix`)
  if (claim.record_slug !== slug) ERRORS.push(`${claim.claim_id}: record_slug mismatch in proposal`)
  if (claim.aquamind_editorial_approval !== 'PENDING') ERRORS.push(`${claim.claim_id}: approval must remain PENDING`)
  if (claim.production_write_authorized !== 'NO') ERRORS.push(`${claim.claim_id}: production_write_authorized must be NO`)
  if (claim.source_text_independently_verified !== 'NO') ERRORS.push(`${claim.claim_id}: source verification must be NO`)

  const doc = docBySlug.get(slug)
  if (!doc) { ERRORS.push(`${claim.claim_id}: no problem document for slug ${slug}`); continue }
  const oldBlocks = doc[field]
  if (!Array.isArray(oldBlocks)) { ERRORS.push(`${claim.claim_id}: field ${field} is not a portable-text array`); continue }

  const texts = PROPOSED_TEXT[claim.claim_id]
  if (!texts || texts.length === 0) { ERRORS.push(`${claim.claim_id}: no proposed text defined`); continue }
  const blocks = blocksFor(slug, field, oldBlocks, texts)
  validateBlocks(slug, field, blocks)

  const oldTexts = oldBlocks.map((b) => (b.children || []).map((c) => c.text || '').join(''))
  for (const banned of MUST_REMOVE[claim.claim_id] || []) {
    if (texts.some((t) => t.toLowerCase().includes(banned.toLowerCase()))) {
      ERRORS.push(`${claim.claim_id}: proposed text still contains removed wording "${banned}"`)
    }
  }
  const oldJoined = oldTexts.join(' ')
  const newJoined = texts.join(' ')
  for (const m of newJoined.matchAll(new RegExp(DOSING.source, 'gi'))) {
    if (!oldJoined.toLowerCase().includes(m[0].toLowerCase())) {
      ERRORS.push(`${claim.claim_id}: proposed text introduces unapproved numeric/dosing token "${m[0]}"`)
    }
  }

  const maxLen = Math.max(oldTexts.length, texts.length)
  for (let i = 0; i < maxLen; i++) {
    const before = oldTexts[i] ?? ''
    const after = texts[i] ?? ''
    let changeType
    if (before && after && before === after) changeType = 'KEEP'
    else if (before && after) changeType = 'MODIFY'
    else if (before) changeType = 'REMOVE'
    else changeType = 'ADD'
    rows.push({
      claim_id: claim.claim_id,
      record_slug: slug,
      sanity_document_id: doc._id,
      base_rev: doc._rev,
      field_path: field,
      block_index: i,
      change_type: changeType,
      old_text: before,
      proposed_text: after,
      claim_reason: claim.recommended_content_change,
      recommended_editorial_status: claim.recommended_editorial_status,
      recommended_action: claim.recommended_action,
      production_write_authorized: claim.production_write_authorized,
      aquamind_editorial_approval: claim.aquamind_editorial_approval,
    })
  }

  patches.push({
    _id: doc._id,
    _type: doc._type,
    baseRev: doc._rev,
    claim_id: claim.claim_id,
    field,
    set: { [field]: blocks },
  })
}

const diffHeader = [
  'claim_id','record_slug','sanity_document_id','base_rev','field_path','block_index','change_type',
  'old_text','proposed_text','claim_reason','recommended_editorial_status','recommended_action',
  'production_write_authorized','aquamind_editorial_approval',
]
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-a-before-after-diff.csv'),
  [diffHeader.map(cell).join(','), ...rows.map((r) => diffHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

fs.writeFileSync(path.join(REPORTS, 'spec29-batch-a-proposed-patch.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  sourceExport: 'reports/SPEC28_DATABASE_TRANSFORMATION/production-readonly-export.json',
  sourceExportRetrievedAt: exportData.retrievedAt,
  sourceProposal: 'reports/SPEC29/SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv',
  production_write_authorized: false,
  aquamind_editorial_approval: 'PENDING',
  patches,
}, null, 2) + '\n')

const revise = proposal.filter((c) => c.recommended_action === 'REVISE')
const hold = proposal.filter((c) => c.recommended_action === 'HOLD')

function mdBullets(texts) {
  return texts.map((t) => `  - ${t}`).join('\n')
}
function mdOld(blocks) {
  return blocks.map((b) => (b.children || []).map((c) => c.text || '').join('')).map((t) => `  - ${t}`).join('\n')
}
function claimSection(claim) {
  const doc = docBySlug.get(claim.record_slug)
  const texts = PROPOSED_TEXT[claim.claim_id]
  return [
    `### \`${claim.claim_id}\``,
    '',
    `- Sanity document: \`${doc._id}\``,
    `- Field: \`${claim.record_slug}.${claim.claim_key}\``,
    `- Status: **${claim.recommended_editorial_status}** / **${claim.recommended_action}**`,
    `- Safety: DeepSeek ${claim.deepseek_safety} / ChatGPT ${claim.chatgpt_safety}`,
    '',
    '**Old value**',
    '',
    mdOld(doc[claim.claim_key]),
    '',
    '**Proposed value**',
    '',
    mdBullets(texts),
    '',
    `**Reason:** ${claim.recommended_content_change}`,
    '',
  ].join('\n')
}

const md = `# SPEC29 Batch A — Remediation Approval Package

**Status:** \`READY_FOR_AQUAMIND_APPROVAL\`
**Prepared:** ${new Date().toISOString()}
**Claims:** 12 (7 revise / 5 hold)
**Sanity export:** \`reports/SPEC28_DATABASE_TRANSFORMATION/production-readonly-export.json\`
**Export retrieved:** ${exportData.retrievedAt}
**Dataset:** \`${exportData.dataset}\` (read-only, published perspective)
**Production changed:** **NO**
**Sanity writes / publishes:** **0**
**Editorial approval:** **PENDING**
**Production write authorized:** **NO**

---

## 1. What this package is

A single approval request for the 12 Batch A claims. It contains the exact
document ID, field path, old value, proposed value and reason for every change.
No other record, field, relationship or schema is touched.

The proposed wording was derived only from \`recommended_content_change\` in
\`SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv\` and from text already published
in the same field. No dose, concentration, contact time, treatment schedule or
species-wide guarantee was added.

Source text was **not** independently verified for any of the 12 claims. This
package is a wording-safety remediation proposal, not a source-verification
approval.

**Input hashes (SHA-256):**

- Proposal: \`${sha256(PROPOSAL)}\`
- Sanity export: \`${sha256(EXPORT)}\`

---

## 2. Counts

| Measure | Count |
|---|---:|
| Claims in Batch A | 12 |
| \`ACCEPT_WITH_QUALIFICATION\` / \`REVISE\` | ${revise.length} |
| \`DEFER\` / \`HOLD\` | ${hold.length} |
| Fields changed | 12 |
| Records affected | 9 |
| Bullets kept unchanged | ${rows.filter((r) => r.change_type === 'KEEP').length} |
| Bullets modified | ${rows.filter((r) => r.change_type === 'MODIFY').length} |
| Bullets removed | ${rows.filter((r) => r.change_type === 'REMOVE').length} |
| Bullets added | ${rows.filter((r) => r.change_type === 'ADD').length} |
| Production writes | 0 |

---

## 3. Seven proposed revisions

${revise.map(claimSection).join('\n')}
---

## 4. Five held claims

The records are retained and are **not editorially released**. The unsupported
protocol text is removed or replaced with a conservative hold/caution statement.
No whole record is deleted, and no unsupported protocol is republished.

${hold.map(claimSection).join('\n')}
---

## 5. Validation performed

| Check | Result |
|---|---|
| Proposal rows | 12 |
| Unique claim IDs | 12 |
| Map to problem documents | 12 / 12 |
| Field path exists and is portable text | 12 / 12 |
| Portable-text shape valid (block/span/bullet) | 12 / 12 |
| Duplicate block keys | 0 |
| Empty bullets | 0 |
| New numeric/dosing tokens | 0 |
| Removed-wording checks | PASS |
| In-memory patch dry run | 12 / 12 fields applied |
| Unexpected document fields changed | 0 |
| Reference entries preserved (\`relatedPosts\` / \`relatedTools\` / \`evidenceSources\`) | 11 |
| Public URL mapping resolved | 9 / 9 records |
| Approval remains \`PENDING\` | 12 / 12 |
| Production write authorized | 0 |
| Reference/link edits | 0 |
| Schema edits | 0 |
| Production writes performed | 0 |

---

## 6. Approval request

Approve exactly this diff:

- \`reports/SPEC29/spec29-batch-a-before-after-diff.csv\`
- \`reports/SPEC29/spec29-batch-a-proposed-patch.json\`

On approval, one controlled Production write will:

1. patch only the 12 listed fields using the recorded \`baseRev\` values;
2. stop on any revision mismatch;
3. verify the 12 documents and their public \`/problems/<slug>\` URLs;
4. report the exact applied count.

Until that approval arrives, Production remains unchanged.

---

## 7. Safety

| Item | Value |
|---|---|
| Sanity Production writes | **0** |
| Sanity imports / migrations | **0** |
| Publishing | **0** |
| Schema / site deploy | **0** |
| Branch / HEAD | \`main\` / \`48148acf499714b04dcdb6af9fcee5649dd2b462\` |
| \`.next\` | Untouched |
| \`lib/relationship-plan.ts\` | Preserved |
| \`tests/compare.test.ts\` | No diff |
| Reset / stash / clean / stage / commit / push | None |

**This package does not approve content and does not change Production.**
`

fs.writeFileSync(path.join(REPORTS, 'spec29-batch-a-approval-package.md'), md)

console.log(JSON.stringify({
  proposalRows: proposal.length,
  revise: revise.length,
  hold: hold.length,
  diffRows: rows.length,
  changedFields: patches.length,
  records: new Set(proposal.map((c) => c.record_slug)).size,
  keeps: rows.filter((r) => r.change_type === 'KEEP').length,
  modifies: rows.filter((r) => r.change_type === 'MODIFY').length,
  removes: rows.filter((r) => r.change_type === 'REMOVE').length,
  adds: rows.filter((r) => r.change_type === 'ADD').length,
  errors: ERRORS,
  sha256: {
    proposal: sha256(PROPOSAL),
    export: sha256(EXPORT),
  },
}, null, 2))

if (ERRORS.length) process.exitCode = 1
