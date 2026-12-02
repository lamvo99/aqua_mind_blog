# AQUAMIND DATABASE PHASE 3 - IMPLEMENTATION REPORT

**Task:** Data Quality, Editorial Readiness & Evidence-Based Coverage
**Date:** 2026-11-21
**Worktree:** `tmp/core-impl-worktree`
**Starting commit:** `90770231aa548f62ceb458add6a019930aa6c595` (Phase 2, = `origin/main`)
**Status:** **PASS** for the read-only audit, tooling, tests, and report scope. Editorial data decisions remain open by design.

No Sanity write, schema change, content edit, publish, commit, push, or deployment was performed.

---

## 1. Preflight and safety

| Item | Value |
|---|---|
| Worktree | `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree` |
| HEAD before/after | `9077023` / `9077023` (detached, no commit) |
| `origin/main` after fetch | `9077023` |
| Worktree dirty before Phase 3 | 0 entries |
| Root checkout | `48148ac`, separate pre-existing dirty state, not modified |
| Sanity access | authenticated **GET only**, published perspective; raw perspective only to count drafts |
| Schema/content | no changes |
| Production | no deploy, no mutation |

Read-only tooling: `scripts/phase3/audit.mjs` plus `scripts/phase3/extract-workbook.py`. A regression test scans both Phase 3 source files for Sanity mutation calls and rejects `client.mutate`, `createOrReplace`, `createIfNotExists`, `patch/delete` calls, and non-GET HTTP methods.

---

## 2. Workstream A - Problem triage readiness

### Current data

- Published Problems: **43**
- Draft Problems: **0**
- Published without `publishedAt`: **11**
- Existing category vocabulary: `fish` 16, `water` 8, `algae` 13, `plants` 2, `equipment` 4
- Canonical after documented mapping: `fish` 16, `water_quality` 8, `algae` 13, `plant` 2, `equipment` 4

### Field coverage (published records)

| Field group | Covered |
|---|---:|
| title, slug, excerpt, category | 43/43 |
| symptoms, causes, whatToCheck, whatNotToDo | 43/43 |
| waterType | 21/43 |
| relatedPosts / relatedTools | 20 / 16 |
| publishedAt | 32/43 |
| severity | **0/43** |
| timeSensitivity | **0/43** |
| affectedTypes | **0/43** |
| tags | **0/43** |
| immediateAction | **0/43** |
| treatment | **0/43** |
| recovery | **0/43** |
| prevention | **0/43** |
| monitoring | **0/43** |
| escalation | **0/43** |
| howToDistinguish | **0/43** |
| whenToSeekHelp | **0/43** |
| claimConfidence | **0/43** |
| evidenceSources | **0/43** |
| lastReviewedAt / reviewStatus | **0/43** |

The schema supports these fields; they are empty, not absent. No draft Problem contains triage values.

### Application handling

Existing behavior was verified rather than rewritten:

- `ProblemTriage` renders "Urgency not yet classified" when both severity and timeSensitivity are absent.
- Missing sections are omitted; treatment absence is explicitly labeled "Treatment not yet verified".
- No severity, urgency, affected type, treatment, or immediate action is inferred from title or slug.
- Legacy categories are normalized by `normalizeProblemCategory`; unknown values fall back to the raw label rather than a fabricated category.

New tests cover empty triage records, populated-but-unreviewed sections, legacy mapping, and unknown category handling.

### Taxonomy proposal

| Current value | Proposed canonical | Decision |
|---|---|---|
| `water` (8) | `water_quality` | Unambiguous; already handled by the UI mapping |
| `plants` (2) | `plant` | Unambiguous; already handled by the UI mapping |
| `fish`, `algae`, `equipment` | unchanged | Already canonical |
| Unknown values | unresolved | None found in current published data; future values require editorial review |

No Sanity category was changed.

### Editorial queue

`report/phase-3/problem-triage-review.csv` / `.json` contains one row per published Problem (43).
Every row is `insufficient_evidence` because no `evidenceSources` or `claimConfidence` is stored. Candidate severity, urgency, affected types, tags, treatment, and escalation values are deliberately blank. The rationale and required evidence are recorded per row.

---

## 3. Workstream B - Equipment metadata quality

### Current data

- Published Equipment: **46**
- Draft Equipment: **0**
- Published without `publishedAt`: **9**
- Categories: `Other` 17, `Test Kit` 7, `Pump` 5, `Light` 4, `CO₂ System` 4, `Filter` 4, `Substrate` 3, `Heater` 2

### Field states

| Field | Populated | Missing (applicable) | Missing / unknown applicability | Not applicable |
|---|---:|---:|---:|---:|
| brand | 0 | 46 | 0 | 0 |
| model | 0 | 46 | 0 | 0 |
| waterType | 0 | 0 | 46 | 0 |
| flowRateLh | 6 | 3 | 17 | 20 |
| powerW | 21 | 8 | 7 | 10 |
| tankSize (min/max) | 23 | 6 | 7 | 10 |
| category | 46 | 0 | 0 | 0 |
| aquariumStyle | 46 | 0 | 0 | 0 |

`waterType` is marked "missing / applicability unknown" rather than "not applicable" because the record cannot prove that water type is irrelevant for a given product.

### Application handling

- The equipment listing exposes category/style filters and numeric tank/power ranges only; it does not present empty waterType/brand filters.
- The equipment detail page shows only stored specification values and omits missing fields. It does not substitute guesses or zeros.
- No brand, model, flow rate, tank range, or water type was inferred from title, image, or category.

### Editorial queue

`report/phase-3/equipment-metadata-review.csv` / `.json` contains one row per published Equipment record (46). Every row is `needs_editorial_review`; candidate brand, model, flow, power, tank range, and water type are blank because no manufacturer/product source is stored with the record. The exact missing fields and unresolved questions are recorded per row.

The 17 `Other` category records are a separate taxonomy/discovery issue and should not be bulk-reclassified without review.

---

## 4. Workstream C - Vietnam / native-range evidence integrity

### Schema finding

The current species schema exposes `origin` and `region`. It has **no** `nativeRange`, `distribution`, `locality`, or `introducedRange` field. Those concepts therefore cannot be read from current data; they are absent by schema, not empty by record.

### Current data

- Published species: **218**; draft species: **1**
- `origin` populated: **131/218**
- `region` populated: **180/218**; missing **38**
- `origin` mentions Vietnam: **5**
- `region` exactly `Vietnam`: **0**
- Explicit native-field Vietnam mentions: **0**
- Introduced-range Vietnam mentions: **0**

### Classification

| Species | Evidence class | Candidate region | Review status |
|---|---|---|---|
| Siamese Fighting Fish | text mention only | none | insufficient evidence |
| Paradise Fish | text mention only | none | insufficient evidence |
| Hillstream Loach | text mention only | none | insufficient evidence |
| Sparkling Gourami | text mention only | none | insufficient evidence |
| Lambchop Rasbora | text mention only | none | insufficient evidence |

The five records only mention Vietnam in free-text `origin`. No record is promoted to `region=Vietnam` or to a native-range claim. The Phase 2 callout remains accurate: `/search?q=Vietnam&type=species` is text search, not a verified native-range filter.

`report/phase-3/vietnam-native-range-review.csv` / `.json` contains the five review rows plus the full summary counts for all 218 species. The queue states the exact source needed: an authoritative distribution source that separates native, introduced, and captive/trade origin.

---

## 5. Workstream D - Content workbook reconciliation

### Workbook integrity

- File: `aquarium_content_plan.xlsx`
- SHA-256: `92818ea253358d3e5ab3a388f5d09b4c654efe8e5135d9fe2be64f687a840694`
- Worksheets: **30** total, **29** content sheets (index sheet excluded)
- Topics: **1,004**
- Formats: `Bài đơn` 889, `Series` 115
- Index: **21 groups** listed, declared total **1,004**
- Sum of listed groups: **822**
- Omitted from the index: **8 content sheets / 182 topics**

Omitted sheets:

| Sheet | Topics |
|---|---:|
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 24 |
| 🎣 Câu Cá & Hồ Ngoài Trời | 26 |
| 🧪 Hóa Chất & Sản Phẩm | 30 |
| 📸 Nhiếp Ảnh & Video | 17 |
| 🌏 Cá Bản Địa Việt Nam | 17 |
| 🌡️ Quản Lý Hồ Nâng Cao | 23 |
| 🧩 Sinh Vật Đặc Biệt | 29 |
| 🗺️ Thủy Sinh Thế Giới | 16 |

The index total (1,004) is internally correct; the group list is incomplete.

### Matching result

Matching used exact scientific names, exact common/local/alias names, unique genus-only evidence, and conservative token overlap. Broad keyword overlap alone never confirms coverage.

| Scope | Total | Exact | Strong | Weak | Human review | No match | False match rejected |
|---|---:|---:|---:|---:|---:|---:|---:|
| All topics | 1,004 | 46 | 129 | 41 | 42 | 745 | 1 |
| In scope | 824 | 46 | 126 | 41 | 40 | 570 | 1 |

- **Confirmed coverage (exact only): 46**
- **Candidate coverage requiring review: 207**
- **True gaps in scope: 571**
- **Out of scope / adjacent ideas: 180**

The previous 202 "matches" are not treated as validated. Only 46 are exact identity matches. Strong and weak candidates require human confirmation of the same subject and reader intent.

### False-positive guardrails

Tests cover the required guardrails:

- A Betta topic cannot map to Koi or to a shrimp record.
- `Tôm Vampire` cannot map to any Arowana; the audit records this as the one rejected false-match cluster.
- `Cua Vampire - Geosesarma` resolves only as a genus-level weak candidate for Vampire Crab, not Vampire Shrimp.
- Exact scientific names win only when the binomial is present in the content inventory.
- A topic naming an unknown binomial in a known genus (for example `Betta mahachaiensis`) is a true gap, not genus-level coverage.
- Shared exact local names require human review rather than an arbitrary pick.

### Outputs

- `report/phase-3/content-plan-reconciliation.csv` / `.json` - 1,004 rows
- `report/phase-3/content-plan-reconciliation-summary.md` - integrity, per-sheet totals, top 50 gaps, 20 same-entity/cannibalization clusters, editorial decisions
- No duplicate-title groups were found
- `report/phase-3/audit-summary.json` - machine-readable roll-up

Content-class split: in-scope article 644, species guide 94, problem guide 62, review 24, social 28, adjacent/out-of-scope 152. The adjacent classification is a proposal for editorial review, not a deletion decision.

---

## 6. Workstream E - Tooling and regression protection

### Tooling

- `scripts/phase3/extract-workbook.py` - deterministic xlsx enumeration with workbook SHA-256.
- `scripts/phase3/audit.mjs` - read-only Sanity GET audit, deterministic CSV/JSON/markdown generation.
- `lib/phase3-data-quality.ts` - pure helpers for categories, triage states, equipment applicability, Vietnam evidence, workbook matching, CSV escaping, and setup-collection metadata.
- `package.json` script: `npm run audit:phase3`.

Determinism was verified by running the audit twice and comparing SHA-256 hashes of all 10 output files; hashes were identical. Outputs contain no timestamps or secrets.

### New tests

`tests/phase3-data-quality.test.ts` - **18 tests**, covering:

- canonical, legacy, unknown, and missing problem categories
- optional triage fields and no fabricated urgency/treatment
- equipment missing vs not-applicable vs unknown applicability
- Vietnam text mention vs explicit native field vs introduced range
- Betta/Koi/shrimp and Vampire Shrimp/Arowana guardrails
- exact scientific identity, genus-only review, shared-name review
- deterministic CSV output and Vietnamese diacritic normalization
- setup-collection metadata alignment with `lib/collections.ts`
- no Sanity mutation path in Phase 3 tooling

---

## 7. Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| `npm test -- --maxWorkers=2` | **603 tests / 598 pass**, 53 files |
| `npm run audit:phase3` | exit 0, 10 outputs |
| Deterministic audit rerun | identical SHA-256 hashes |
| Route smoke | `/problems`, `/problems/anchor-worm-lernaea`, `/equipment`, `/equipment/activated-carbon`, `/species`, `/search?q=Vietnam&type=species` all HTTP 200 |
| Canonical/robots | unchanged: clean listings `index, follow`, self-canonical |
| Sitemap | 588 URLs, 0 query URLs |
| Accessibility | no UI change in Phase 3, so no new accessibility surface; Phase 2 axe baseline remains |

### Test delta

| Run | Files | Tests | Passing | Failing |
|---|---|---:|---:|---:|
| Phase 2 baseline | 52 | 585 | 580 | 5 + `search.test.ts` suite error |
| Phase 3 | 53 | 603 | 598 | same 5 + `search.test.ts` suite error |

Delta: **+18 tests, +18 passing**. No new failure.

Baseline-known failures, unchanged:

- `tests/compare.test.ts` - compare config covers all four database types
- `tests/compatibility.test.ts` - known compatible pair severity
- `tests/phase9-ux.test.ts` - database hub category count
- `tests/phase9-ux.test.ts` - all databaseNav hrefs
- `tests/spec10n-integration.test.ts` - compatibility-checker GROQ projection
- `tests/search.test.ts` - suite-level error

These are classified as **baseline-known**, not regressions. No environment/data-dependent or newly introduced failure was found.

---

## 8. Counts and deltas

| Domain | Phase 1/2 report | Phase 3 current | Change |
|---|---:|---:|---|
| Published Problems | 43 | 43 | 0 |
| Problem triage fields populated | 0 | 0 | 0 (no data change) |
| Published Equipment | 46 | 46 | 0 |
| Equipment brand/waterType populated | 0 / 0 | 0 / 0 | 0 (no data change) |
| Published species | 218 | 218 | 0 |
| Species origin populated | not re-counted | 131 | measured |
| Species region populated | 181 (Phase 1) | 180 | -1 current-data measurement |
| Vietnam origin mentions | 5 | 5 | 0 |
| Verified Vietnam region records | 0 | 0 | 0 |
| Workbook topics | 1,004 | 1,004 | 0 |
| Workbook sheets | 29 content | 29 content | 0 |
| Indexed workbook groups | not current | 21 of 29 | measured |
| Confirmed workbook coverage | 202 claimed previously | **46 exact** | reclassified, not a data loss |

No data coverage improved because no Sanity data was changed. This phase improves measurement, review readiness, and guardrails only.

---

## 9. Remaining editorial decisions

1. **Problems:** Decide severity, time sensitivity, affected types, tags, immediate action, treatment, recovery, escalation, and evidence sources for 43 records. No candidate values exist without authoritative sources.
2. **Equipment:** Obtain manufacturer/product evidence for brand, model, flow, power, tank range, and water-type suitability on 46 records. Confirm whether water type applies per category/model.
3. **Taxonomy:** Approve `water -> water_quality` and `plants -> plant` as final, and decide how to split the 17 `Other` equipment records.
4. **Vietnam:** Obtain authoritative distribution sources for the five origin-text mentions before assigning any native range or region. Do not use free-text origin as native-range proof.
5. **Workbook:** Add the eight omitted sheets to the index or document why they are intentionally omitted. Decide the final scope of adjacent sheets (terrarium, reptiles, fishing, buying/community, photography, lifestyle, history).
6. **Workbook coverage:** Review 207 strong/weak/review candidates; only 46 are exact. Resolve the 20 same-entity clusters and 571 in-scope gaps before commissioning content.

---

## 10. Files added/changed

Added:

- `lib/phase3-data-quality.ts`
- `scripts/phase3/audit.mjs`
- `scripts/phase3/extract-workbook.py`
- `tests/phase3-data-quality.test.ts`
- `report/AQUAMIND_DATABASE_PHASE_3_IMPLEMENTATION.md`
- `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
- `report/phase-3/audit-summary.json`
- `report/phase-3/problem-triage-review.csv` / `.json`
- `report/phase-3/equipment-metadata-review.csv` / `.json`
- `report/phase-3/vietnam-native-range-review.csv` / `.json`
- `report/phase-3/content-plan-reconciliation.csv` / `.json`
- `report/phase-3/content-plan-reconciliation-summary.md`

Changed:

- `report/AQUA_BLOG_CURRENT_STATE.md`
- `package.json` (audit script only)

No application route, React component, Sanity schema, or content file was changed.

---

## 11. Safety confirmation

- No Sanity write, mutation, import, migration, or document update.
- No schema change or schema deployment.
- No article/content publishing or editing.
- No production record created, edited, or deleted.
- No commit, push, merge, rebase, cherry-pick, or deploy.
- Root checkout not edited by this phase.
- No new dependency.

---

## 12. Recommended next action

Use the Phase 3 review queues to run a human editorial triage pass, starting with the 43 Problem records and the 46 Equipment records. Do not start Phase 4, and do not write candidates to Sanity until each value has a cited source and an editorial decision.
