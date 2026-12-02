# AQUAMIND — DATABASE PHASE 1 IMPLEMENTATION ROADMAP

**Phase:** Database Coverage Phase 1
**Date:** 2026-11-20
**Status:** PARTIAL — roadmap ready; content-production workflow missing and workbook mapping needs editorial validation.
**Rule:** this is a plan only. No code, schema, Sanity or content implementation in Phase 1.

---

## 1. Recommended sequence

The work is grouped into five coherent batches, not micro-phases:

- **Batch A — Discovery integrity (code/UI first):** filtered-listing hydration, search coverage, native discovery UX, listing accessibility, filter/URL behavior.
- **Batch B — Data integrity and safety enrichment (Sanity data):** problem triage/action fields, equipment suitability, region vocabulary/backfill, compatibility gaps.
- **Batch C — Structured coverage:** native/rare species, coral articles, marine/FOWLR/shrimp/predator hubs/collections.
- **Batch D — Taxonomy and filters:** normalize style/category vocabulary, predator semantics, region facets, sort/pagination.
- **Batch E — Editorial and content-plan execution:** workbook cleanup, weak-link content, long-term editorial gaps.

**Recommended first implementation batch: Batch A**, because it improves discovery for the existing 430 entities without requiring any content mutation. Batch B follows with row-level data approval; Batch C/D/E are content-heavy.

---

## 2. Batch A — Discovery integrity

### A1. Server-readable filtering + hydration fix
- **Objective:** make filter URLs render the filtered state on the server and eliminate React #418.
- **Scope:** `/species`, `/plants`, `/corals`, `/invertebrates`, `/equipment`, `/problems`; `DatabaseGrid`, listing pages, query helpers.
- **Out of scope:** taxonomy/data changes, new filters.
- **Likely files:** `app/components/database/DatabaseGrid.tsx`, six listing pages, `lib/database.ts` or a new server query helper.
- **Risk:** medium — changes listing data flow and URL behavior.
- **Tests:** filter SSR snapshot; URL state; no hydration console error; empty/no-result state; mobile.
- **Acceptance:** filtered URL has correct server HTML; React #418 gone; plain and filtered counts match; canonical behavior documented.
- **Effort:** M.

### A2. Search coverage and type expansion
- **Objective:** include problems, inspiration and setup collections; index origin/region and key care facets.
- **Scope:** `lib/search-core.ts`, `lib/search-server.ts`, `app/api/search`, `app/search`, modal, tests.
- **Out of scope:** external search service; schema changes.
- **Risk:** medium — corpus size, ranking, snippets.
- **Tests:** `ammonia` finds a problem guide; `vietnam` finds origin records; type facets; unpublished excluded; no draft leak.
- **Acceptance:** all intended families searchable; no duplicate/stale hits; existing 7 type behavior preserved.
- **Effort:** M.

### A3. Native discovery UX
- **Objective:** add controlled native/Vietnam discovery without inventing data.
- **Scope:** `region` filter options/values for species/plants/invertebrates; search origin; native journey; possibly a native collection after content approval.
- **Risk:** medium — taxonomy vocabulary decision.
- **Tests:** native filter returns the 5 origin-matching species; search `vietnam`; no empty filter options.
- **Acceptance:** native journey no longer 0; origin and region semantics documented.
- **Effort:** S–M after vocabulary approval.

### A4. Listing accessibility
- **Objective:** fix listing-card contrast and heading order found by axe.
- **Scope:** `DatabaseCard`, listing kicker/units, headings; representative listings.
- **Tests:** axe 0 on `/species`, `/corals`, `/problems`; no visual regression.
- **Effort:** S.

### A5. Filter URL/canonical policy
- **Objective:** decide whether filtered URLs are canonical-to-base, noindex, or server-indexable.
- **Scope:** listing metadata/filter state; no URL changes until approved.
- **Decision required:** yes (SEO policy).
- **Effort:** S.

---

## 3. Batch B — Data integrity and safety enrichment

### B1. Problem triage/action completion
- **Objective:** populate existing schema fields per problem with evidence-backed guidance.
- **Scope:** 43 problems; fields severity, timeSensitivity, affectedTypes, tags, immediateAction, treatment, recovery, prevention, monitoring, escalation, whenToSeekHelp, claimConfidence, evidenceSources.
- **Dependencies:** editorial/veterinary review; no schema change.
- **Risk:** high — safety claims; must not infer.
- **Approval:** row-level Sanity content approval.
- **Tests:** schema validation; triage UI renders; no unsupported CRITICAL/ACT_NOW without escalation.
- **Acceptance:** all 43 reviewed; every severity/time claim has evidence; UI no longer “unclassified”.
- **Effort:** L.

### B2. Equipment suitability backfill
- **Objective:** populate existing waterType, brand, tank size, flow/power for equipment.
- **Scope:** 46 equipment docs; no schema change.
- **Risk:** medium — manufacturer/source verification.
- **Approval:** row-level Sanity data approval.
- **Tests:** filters/suitability queries; detail specs.
- **Acceptance:** waterType 46/46; tank size 46/46 where applicable; flow/power per category; no invented specs.
- **Effort:** L.

### B3. Region vocabulary and backfill
- **Objective:** define controlled region values including Vietnam/Mekong; populate species/plant/invertebrate region.
- **Risk:** medium — taxonomic/geographic simplification.
- **Approval:** editorial taxonomy decision + row-level data.
- **Acceptance:** facet options map to records; 5 Vietnam-origin species have region; no empty filters.
- **Effort:** M–L.

### B4. Compatibility and coral article links
- **Objective:** add only evidence-backed compatible/predator relationships and coral `relatedPosts` after coral articles exist.
- **Approval:** row-level editorial.
- **Acceptance:** no auto-reciprocity or keyword-only links; no duplicate/self refs.
- **Effort:** M–L.

---

## 4. Batch C — Structured coverage

### C1. Native Vietnamese species records
- Add records only where verified identity/care data exists; source workbook rows as candidates, not facts.
- Likely data: 16/17 native workbook topics currently unmatched; existing 5 origin mentions.
- Approval: editorial/research.
- Effort: L.

### C2. Coral article/content coverage
- Produce coral-specific articles and link via `relatedPosts`; no generic freshwater links.
- Acceptance: every published coral article target resolves; coral pages gain at least one relevant article only where content exists.
- Effort: L.

### C3. Marine/reef/FOWLR hub/collection
- Add a marine/reef hub and a published FOWLR collection only after the FOWLR inclusion criteria are approved; `fowlr` remains unpublished until then.
- Effort: M.

### C4. Predator/system coverage
- Add predator collection/filter and disambiguate `isPredator` vs `aquariumStyle`.
- Effort: M.

---

## 5. Batch D — Taxonomy and filters

- Normalize species style labels (duplicate spellings, style vs system).
- Map problem legacy `water`/`plants` to canonical categories or codify aliases.
- Normalize equipment category labels.
- Add region facets for plants/invertebrates once data exists.
- Add predator/system facets; decide filter source.
- Add sort/pagination/server filtering as needed.
- Acceptance: filter options match actual data; no empty options; URL state consistent.
- Effort: M.

---

## 6. Batch E — Editorial/content plan

- Fix workbook index: 29 sheets/1,004 topics, not 6/343.
- Manual bilingual mapping of Vietnamese topics to English posts/entities.
- Triage 272 entity-oriented gaps into `records` vs `articles` vs `out of scope`.
- Prioritize native, coral, marine/FOWLR, rare Betta/shrimp and equipment content.
- Keep 311 article-only/out-of-scope topics out of the database backlog.
- Acceptance: every workbook row has a human-reviewed disposition; no auto-created records.
- Effort: L/XL.

---

## 7. Decision register

| ID | Decision | Recommended option | Consequence |
|---|---|---|---|
| D1 | Filtered listing rendering | Server-filter + stable URL; fix hydration | Best UX; code change; needs tests |
| D2 | Search coverage | Include problems, inspiration, collections; index origin | Fixes `ammonia`/`vietnam` dead ends |
| D3 | Native taxonomy | Add Vietnam/Mekong controlled region values | Enables native journey; needs editorial map |
| D4 | Problem triage data | Populate existing fields with evidence | Safety improvement; large editorial batch |
| D5 | Equipment data | Populate waterType/brand/tank/flow/power | Enables suitability discovery |
| D6 | FOWLR | Keep unpublished until collection criteria approved | Avoids unsupported setup |
| D7 | Coral content | Commission coral articles before linking | No generic links |
| D8 | Filter URL SEO | Decide canonical-to-base vs noindex | Prevents thin/duplicate indexing |
| D9 | Workbook cleanup | Manual bilingual triage | Required before editorial execution |
| D10 | Schema changes | None in Phase 2 first; revisit only after data/UI work | Avoid premature schema expansion |

---

## 8. Test/acceptance patterns

- Unit tests for search/filter query construction and URL state.
- Route tests for filtered listing SSR and canonical/robots.
- Axe checks on listing, detail, collection, problem and search pages.
- Data validation tests for field completeness and controlled vocabularies.
- No auto-generated content or keyword-only relation tests.
- Regression against WEB-03C–03I relationship behavior.

## 9. Rollback/containment

- Code batches: revert the route/query change if hydration/perf regresses; no data mutation.
- Data batches: per-document revisions and row-level approvals; no bulk overwrite without backups.
- Editorial batches: publish in small reviewed groups; no automatic linking.
- No production deploy in Phase 1; any Phase 2 release remains separately approved.

## 10. Recommended next phase prompt outline

> “Implement Batch A (discovery integrity) only: server-readable listing filters/hydration, search type/coverage expansion, native region UX, listing a11y, and filter URL policy. Use only existing schema/data; no Sanity write, no schema change, no editorial mutation. Add focused tests and compare full suite to the 571/566 baseline.”

After Batch A, request Batch B data approval as a separate row-level editorial package.

---

**No implementation was performed in Phase 1.** The roadmap is evidence-backed and ready for a separately approved Phase 2.
