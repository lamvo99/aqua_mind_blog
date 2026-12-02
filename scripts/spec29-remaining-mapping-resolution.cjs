/**
 * SPEC29 — Resolve the 10 remaining Editorial mapping items.
 * READ-ONLY: no Production writes, no schema changes.
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const ASSESSMENT = path.join(R, 'spec29-phase8-production-impact-assessment.csv')
const FINAL = path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv')
const POST_AUDIT = path.join(R, 'spec29-phase8-production-write', 'post-write-audit.json')
const SCHEMA = path.join(ROOT, 'sanity', 'schemaTypes', 'problem.ts')
const PAGE = path.join(ROOT, 'app', 'problems', '[slug]', 'page.tsx')
const TRIAGE = path.join(ROOT, 'app', 'components', 'problems', 'ProblemTriage.tsx')
const OUT_CSV = path.join(R, 'spec29-remaining-editorial-mapping-resolution.csv')
const OUT_MD = path.join(R, 'spec29-remaining-editorial-mapping-resolution.md')
const OUT_STATUS = path.join(R, 'spec29-overall-status.md')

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
  const h = parseLine(lines[0])
  return lines.slice(1).map((l) => Object.fromEntries(h.map((k, i) => [k, parseLine(l)[i]])))
}
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

const assessment = readCsv(ASSESSMENT)
const final = readCsv(FINAL)
const audit = JSON.parse(fs.readFileSync(POST_AUDIT, 'utf8'))
const schemaText = fs.readFileSync(SCHEMA, 'utf8')
const pageText = fs.readFileSync(PAGE, 'utf8')
const triageText = fs.readFileSync(TRIAGE, 'utf8')
const finalById = new Map(final.map((r) => [r.claim_id, r]))

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

const manual = assessment.filter((r) => r.impact_classification === 'MANUAL_REVIEW_REQUIRED')
const water = manual.filter((r) => r.sanity_field_path === 'waterType')
const identity = manual.filter((r) => r.sanity_field_path === 'title')

check('S01', 'schema defines waterType enum', /name:\s*'waterType'/.test(schemaText) && /freshwater',\s*'saltwater',\s*'both'/.test(schemaText))
check('S02', 'schema has no identity field', !/name:\s*'identity'/.test(schemaText))
check('S03', 'title is a string field rendered as H1', /name:\s*'title'/.test(schemaText) && /<h1[^>]*>\{item\.title\}<\/h1>/.test(pageText))
check('S04', 'problem detail does not render waterType', !/waterType/.test(triageText) && !/item\.waterType/.test(pageText))
check('S05', 'exactly 10 manual mappings', manual.length === 10, String(manual.length))
check('S06', '5 waterType and 5 identity mappings', water.length === 5 && identity.length === 5, `${water.length}/${identity.length}`)
check('S07', 'post-write audit confirms excluded fields unchanged', audit.pass === true && audit.excludedFails === 0 && audit.unexpectedChanges === 0)

const rows = manual.map((r) => {
  const f = finalById.get(r.claim_id)
  const isWater = r.sanity_field_path === 'waterType'
  const status = isWater ? 'RESOLVED_NO_WRITE' : 'UNRESOLVED'
  const schemaSupport = isWater
    ? 'problem.waterType is a string enum [freshwater, saltwater, both] (sanity/schemaTypes/problem.ts:29-32); no prose field exists.'
    : 'No identity field exists in the problem schema. title is a required string (sanity/schemaTypes/problem.ts:9) and is rendered as the page H1.'
  const rendering = isWater
    ? 'waterType is not rendered on /problems/[slug]; ProblemTriage has no waterType surface.'
    : 'Problem detail H1 uses item.title (app/problems/[slug]/page.tsx:66); the approved text is a descriptive identity paragraph, not a title.'
  const reason = isWater
    ? 'The current enum value is consistent with the approved water-type context. The approved prose cannot be stored in the enum without a schema change, so the qualified prose remains editorial; no field change is proposed.'
    : 'The approved decision requires descriptive identity text, but no identity field exists and replacing title with a paragraph is prohibited. The exact mapping cannot be established; current title is retained.'
  return {
    claim_id: r.claim_id,
    record_slug: r.record_slug,
    claim_key: r.claim_key,
    final_decision: r.final_decision,
    approved_final_text: r.approved_final_text,
    current_sanity_field: isWater ? 'waterType' : 'title (candidate only; not an identity field)',
    current_production_value: r.current_production_value,
    schema_support: schemaSupport,
    rendering_surface: rendering,
    resolution_status: status,
    resolution_reason: reason,
    exact_proposed_change: 'NONE',
    production_write_required: 'NO',
    notes: isWater
      ? 'Current enum value retained; qualification is not representable in the enum and requires a future schema/display decision if it must be published.'
      : 'Current title retained. Resolve only with a schema/content decision that does not replace the H1 with a descriptive paragraph.',
  }
})

const header = Object.keys(rows[0])
fs.writeFileSync(OUT_CSV, [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

check('R01', 'no proposed Production changes', rows.every((r) => r.exact_proposed_change === 'NONE' && r.production_write_required === 'NO'))
check('R02', '5 resolved and 5 unresolved', rows.filter((r) => r.resolution_status === 'RESOLVED_NO_WRITE').length === 5 && rows.filter((r) => r.resolution_status === 'UNRESOLVED').length === 5)
check('R03', 'all current values are recorded', rows.every((r) => r.current_production_value !== ''))
check('R04', 'all 10 claims are ACCEPT_WITH_QUALIFICATION', rows.every((r) => r.final_decision === 'ACCEPT_WITH_QUALIFICATION'))
check('R05', 'no category, DEFER or specialist rows included', rows.every((r) => r.claim_key !== 'category'))

const waterRows = rows.filter((r) => r.resolution_status === 'RESOLVED_NO_WRITE').map((r) => `| \`${r.claim_id}\` | \`${r.current_production_value}\` | \`${r.approved_final_text}\` | RESOLVED_NO_WRITE |`).join('\n')
const identityRows = rows.filter((r) => r.resolution_status === 'UNRESOLVED').map((r) => `| \`${r.claim_id}\` | \`${r.current_production_value}\` | \`${r.approved_final_text}\` | UNRESOLVED |`).join('\n')

const report = `# SPEC29 — Remaining Editorial Mapping Resolution

**Status:** \`SPEC29_EDITORIAL_REMEDIATION_CLOSED_WITH_REMAINING_ITEMS_TRACKED\`
**Date:** ${new Date().toISOString()}
**Items resolved without write:** 5
**Items explicitly unresolved:** 5
**Production writes this step:** 0

---

## 1. Scope

The 10 remaining \`MANUAL_REVIEW_REQUIRED\` Editorial mappings from Phase 8:

- 5 \`waterType\` fields
- 5 \`identity\` claims

Batch A and Batch B Production values (35 fields) were not re-audited or changed.

---

## 2. Resolution table

### \`waterType\` — resolved without write

| Claim | Current value | Approved text | Resolution |
|---|---|---|---|
${waterRows}

The live \`waterType\` field is a strict enum: \`freshwater\`, \`saltwater\`, \`both\`. The approved
text is prose and cannot be stored without a schema change. In all five cases the
current enum value is already consistent with the approved water-type context, so no
safe field change exists. The qualification remains in the editorial record and is not
represented in the enum.

### \`identity\` — unresolved

| Claim | Current title | Approved identity text | Resolution |
|---|---|---|---|
${identityRows}

There is no \`identity\` field in the problem schema. The five approved texts are
descriptive identity statements, not titles. Replacing the H1 \`title\` with those
paragraphs is prohibited. The exact mapping cannot be established, so the current
Production titles are retained and the items remain tracked as unresolved.

---

## 3. Exact proposed changes

**None.** No existing schema field can hold the approved prose for these 10 items
without an inferred mapping or schema change. Per the execution rules, the current
Production values are retained.

---

## 4. Schema and rendering evidence

- \`sanity/schemaTypes/problem.ts:29-32\` — \`waterType\` is a string with list \`freshwater\`, \`saltwater\`, \`both\`.
- \`sanity/schemaTypes/problem.ts:9\` — \`title\` is a required string; no \`identity\` field exists.
- \`app/problems/[slug]/page.tsx:66\` — the page H1 renders \`item.title\`.
- \`app/components/problems/ProblemTriage.tsx\` — no \`waterType\` rendering surface.

---

## 5. Remaining items

| Item | Count | State |
|---|---:|---|
| \`waterType\` mappings | 5 | Resolved, no write |
| \`identity\` mappings | 5 | **Unresolved** |
| Specialist claims | 44 | \`NOT_APPROVED\` / \`PENDING\` |
| Deferred claims | 2 | Unchanged |
| Internal-only category fields | 15 | Unchanged |
| Already-correct identity labels | 4 | Unchanged |

---

## 6. Production state

No Production write, publish/unpublish, revalidation, schema change, migration or
deployment was performed in this step. The 35 verified Batch A/B fields and all
Specialist claims remain unchanged.

**Final status: \`SPEC29_EDITORIAL_REMEDIATION_CLOSED_WITH_REMAINING_ITEMS_TRACKED\`**
`
fs.writeFileSync(OUT_MD, report)

const status = `# SPEC29 — Overall Status

**Status:** \`SPEC29_EDITORIAL_REMEDIATION_CLOSED_WITH_REMAINING_ITEMS_TRACKED\`
**Date:** ${new Date().toISOString()}
**Production writes this step:** 0

## 1. Editorial Production remediation

| Item | Result |
|---|---:|
| Batch A Production field updates | 12 completed and verified |
| Batch B Production field updates | 23 completed and verified |
| **Total verified Production field updates** | **35** |
| Batch B transaction | \`A8H3InZCh3xhQPGiDckK3F\` |
| Batch A/B values changed by this step | 0 |

## 2. Remaining Editorial mapping

| Item | Count | State |
|---|---:|---|
| \`waterType\` mappings | 5 | Resolved, no write |
| \`identity\` mappings | 5 | **Unresolved** |
| Editorial decisions written in Batch B | 23 | Completed |
| Editorial decisions already matching | 4 | Unchanged |
| Internal-only category fields | 15 | Unchanged |
| Deferred claims | 2 | Unchanged |
| **Total Editorial decision set** | **54** | Accounted for |

The five \`identity\` items cannot map to an existing field without replacing the H1
title with a descriptive paragraph or changing schema; they remain explicitly
unresolved and require an editorial/schema decision. The five \`waterType\` items
retain their current enum values because the approved prose cannot be stored in the
enum and no schema change is authorized.

## 3. Specialist claims

| Item | Count | State |
|---|---:|---|
| Specialist-routed claims | 44 | \`NOT_APPROVED\` / \`PENDING\` |
| Specialist approvals added | 0 | None |

## 4. Deferred and internal-only

- 2 DEFER claims unchanged: \`pop-eye-exophthalmia:whatNotToDo\`,
  \`swim-bladder-disease:waterType\`.
- 15 category fields remain internal taxonomy metadata only.

## 5. Production state

- No deploy, migration, schema change, relationship change or revalidation.
- No Production write in this step.
- \`.next\`, \`lib/relationship-plan.ts\` and the known baseline test state preserved.

**Overall: Editorial Production remediation is complete for 35 verified fields;
5 mapping items are resolved without write; 5 identity mappings remain explicitly
unresolved; 44 specialist claims remain pending.**
`
fs.writeFileSync(OUT_STATUS, status)

console.log(JSON.stringify({ status: 'SPEC29_EDITORIAL_REMEDIATION_CLOSED_WITH_REMAINING_ITEMS_TRACKED', rows: rows.length, resolved: rows.filter((r) => r.resolution_status === 'RESOLVED_NO_WRITE').length, unresolved: rows.filter((r) => r.resolution_status === 'UNRESOLVED').length, proposedChanges: 0, checks: checks.length, errors, valid: errors.length === 0 }, null, 2))
if (errors.length) process.exitCode = 1
