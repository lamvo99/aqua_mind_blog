# AQUAMIND WEB-03G — ENTITY CONNECTIVITY
## Read-only audit and editorial relationship manifest

### 1. Mission

Execute the approved WEB-03G phase according to `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`.

This phase is primarily editorial relationship-data work:
- Entity → Article: explicit entity `relatedPosts`; identify gaps, especially coral and invertebrate coverage.
- Entity ↔ Entity: retain existing explicit compatibility/equipment relationships; do not infer or auto-reciprocate.
- Entity → Problem: explicit `relatedProblems`; identify Equipment coverage gaps.
- Inspiration → Plant/Equipment: explicit `plants` / `equipment` references only where the actual inspiration record supports them.
- Entity body → Article: propose contextual care-guide links only where natural; never auto-inject links.

**This run is read-only against Sanity.** Prepare a record-level editorial manifest for review. Do not mutate content in this run. The user approved the phase, but individual editorial relationships must be reviewed before applying them.

### 2. Mandatory project rules

- Follow all repository SPEC gates in their required order; stop immediately on `FAIL` or `BLOCKED`.
- Read the latest `AQUA_BLOG_CURRENT_STATE.md`, `AQUAMIND_INTERNAL_LINK_MATRIX.md`, `AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`, WEB-03C/D/E/F reports, and `AQUAMIND_WEB_03_CHECKPOINT.md`.
- Treat WEB-03A–03F as accepted and preserve all work.
- Database V1 is frozen: no schema, taxonomy, entity-model, or migration changes.
- No Sanity writes, patches, imports, deletes, body edits, publication, or unpublishing.
- No commit, push, merge, rebase, reset, clean, stash, deploy, Vercel/DNS/environment action, or production mutation.
- Work only in `tmp/core-impl-worktree`. Do not disturb the root checkout or pre-existing dirty files.
- Do not start WEB-03H or WEB-03I.
- Do not change URLs, redirects, canonicals, robots, sitemap, metadata, or category policy.
- No keyword-based relationship inference, automatic reciprocal linking, or bulk body auto-linking.

### 3. Baseline / preflight

Expected baseline: `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
Expected worktree: `tmp/core-impl-worktree`
Expected carry-over: approved, uncommitted WEB-03C/D/E/F work.

Before editing anything:
1. Verify repository path, branch, HEAD, baseline ancestry, worktree identity and status.
2. Inventory all changes; classify WEB-03C/D/E/F carry-over vs unrelated.
3. Confirm the latest checkpoint lists WEB-03A–03F as PASS.
4. Do not stage, overwrite, delete, revert, or clean unrelated changes.
5. If state differs materially, stop and report `BLOCKED`.

### 4. Source-of-truth rules

Use the WEB-03B matrix as authoritative:

| Relationship | Source | Rule |
|---|---|---|
| Entity → Article | Entity `relatedPosts` | Published targets only; empty module hidden |
| Entity ↔ Entity | Existing explicit compatibility/equipment fields | Render authored references only |
| Entity → Problem | Entity `relatedProblems` | Only relevant explicit references |
| Inspiration → Plant/Equipment | `plants` / `equipment` | Only when the specific setup record supports it |
| Inspiration → Article | Existing `relatedPosts` | Preserve current behavior |
| Entity body → Article | Editorial contextual links | Propose only; no body edits in this run |

Out of scope:
- Problem → Entity/Parameter (no field; parameters are not documents).
- Inspiration → Livestock (not modelled; proposal only).
- New `post.relatedEntities`, `relatedProblems`, `relatedTools`, or learning-path fields.
- Keyword/title/tag matching or automatic relationship inference.
- Automatic reciprocity for one-way links.

### 5. Phase A — Read-only data inventory

Inspect actual schemas, GROQ projections, selectors, components, and published Sanity data for:
`species`, `plant`, `coral`, `invertebrate`, `equipment`, `problem`, `inspiration`.

Inspect entity detail routes and current relationship modules. Inspect the actual fields:
`relatedPosts`, `relatedProblems`, compatibility fields, equipment suitability fields, `plants`, and `equipment`.

Produce exact current counts for:
1. Published documents by entity type.
2. Entities with at least one valid published related Post.
3. Missing/null, empty, draft-only, malformed, stale, or valid `relatedPosts`.
4. Explicit entity-to-entity relationship coverage by field/type.
5. Entity-to-Problem coverage, especially Equipment.
6. Inspiration records with valid Plant and Equipment references.
7. Inspiration records with valid `relatedPosts`.
8. Entity body links to relevant published care guides, if measurable safely.
9. Duplicate, self, wrong-type, missing, unpublished, or invalid references.

Distinguish missing/null fields from authored empty arrays. Do not infer editorial intent from absence. Record the query and method used. Remeasure old inventory figures; do not assume they remain current.

### 6. Phase B — Existing UI and route verification

Verify existing entity detail pages for all five entity types:
- Correct module and heading.
- Only published, valid, navigable targets.
- Draft/missing/malformed/wrong-type references excluded.
- Empty modules suppressed.
- No duplicate destinations within modules.
- Existing compatibility/equipment modules preserved.
- WEB-03D article → Entity/Problem behavior preserved.
- WEB-03F Tool → Problem/Guide behavior preserved.

If a source-code defect is found, document the exact file, route, field, and evidence. Do not expand scope into unrelated refactoring. Only make a minimal code correction if it is strictly necessary to render already-authored relationships correctly without changing URLs, schema, content, or SEO behavior; otherwise propose it separately.

### 7. Phase C — Editorial candidate manifest

Create a precise, evidence-based manifest. Every candidate must include exact document identity and reader value.

**A. Entity → Article**
Prioritize current gaps, especially Coral `relatedPosts` (historically 0/48) and Invertebrate `relatedPosts`; remeasure. For each candidate include:
- Entity type/name/slug/Sanity `_id`.
- Current relation state and resolved targets.
- Proposed Post title/slug/`_id`.
- Evidence from Post title, excerpt, or relevant body content.
- Why it answers a reader's next question on that entity page.
- Confidence HIGH/MEDIUM/LOW.
- Decision: PROPOSE / REJECT / NEEDS EDITORIAL REVIEW.

**B. Entity ↔ Entity**
Audit existing explicit relationships for valid targets, publication, type, self-links and duplicates. Do not automatically make asymmetric links reciprocal. List any proposed new relationship separately with evidence.

**C. Entity → Problem**
Prioritize Equipment `relatedProblems` (historically only 3/46; remeasure). Include exact Equipment and Problem identities, the equipment's actual role in the problem/action, reader benefit, confidence, and decision. Shared keywords alone are insufficient.

**D. Inspiration → Plant/Equipment**
Inspect each published Inspiration record. Propose only items clearly present or explicitly described. Include exact Inspiration and target IDs/slugs plus evidence from record text/caption/description. Ambiguous visual identification must be marked NEEDS EDITORIAL REVIEW. Do not add livestock.

**E. Entity body contextual links**
List source document, field/block context, exact target Post, proposed anchor phrase, and reader benefit. No content edits or automatic link injection.

### 8. Editorial quality gates

Every proposal must:
- Be relevant to the specific entity/setup, not just the general topic.
- Point to an existing published target with valid slug and canonical internal route.
- Avoid self-links, duplicates, drafts, and stale references.
- Use descriptive, natural anchor text.
- Avoid unsupported scientific, compatibility, health, or equipment claims.
- Avoid artificial reciprocity, excessive link density, and links added merely to increase counts.

Coverage percentages are diagnostic, not quotas. If no defensible candidate exists, say so.

### 9. Approval boundary

Authorized in this run:
- Read-only source/data inspection.
- Existing UI verification.
- Tests for strictly in-scope read-only validation logic, if needed.
- Editorial candidate manifest.
- Phase report/checkpoint/current-state updates.

Not authorized:
- Any Sanity mutation, import, patch, deletion, body edit, publication, or unpublishing.
- Schema or model changes.
- Mass-generated or automated relationships.

Stop with status `EDITORIAL APPROVAL REQUIRED`. Include the exact record-level manifest and request approval for those specific changes. Do not treat general phase approval as approval for an unreviewed batch of editorial data.

### 10. Tests and checks

Test existing paths and any narrowly scoped helper for:
- Published target included; draft/missing/unpublished/malformed target excluded.
- Wrong entity type excluded.
- Duplicate/self references excluded.
- Empty modules return null.
- Explicit references remain authoritative.
- No keyword/category inference.
- WEB-03C/D/E/F regression.

Run focused tests, `npx tsc --noEmit`, `npm run lint`, full test suite, and `npm run build` per project conventions. Compare with WEB-03F baseline: 564 tests / 559 pass, same 5 pre-existing failing tests plus the pre-existing `search.test.ts` suite-level failure. Report exact deltas; investigate any new failure only within scope. Stop on failed mandatory SPEC gates.

If no UI changes are made, state that explicitly. If UI is changed, inspect representative routes at 390px and desktop with accessibility checks.

### 11. Deliverables

Create `report/AQUAMIND_WEB_03G_ENTITY_CONNECTIVITY.md` containing:
1. Status: PASS / FAIL / BLOCKED / EDITORIAL APPROVAL REQUIRED.
2. Baseline and worktree identity.
3. Pre/post worktree inventory.
4. Exact data coverage matrix and query methodology.
5. Existing UI/route verification matrix.
6. Invalid/draft/stale/duplicate reference findings.
7. Record-level editorial manifest with IDs, slugs, evidence, confidence.
8. Rejected/uncertain candidates and reasons.
9. Any code defect and minimal correction proposal.
10. Tests and exact check results; full-suite baseline comparison.
11. Confirmation WEB-03C/D/E/F preserved.
12. Explicit no-Sanity-write/no-schema/no-content-mutation/no-publish confirmation.
13. Deferred items and exact approval needed.

Update:
- `report/AQUAMIND_WEB_03_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`

Keep WEB-03A–03F PASS. Mark WEB-03G `EDITORIAL APPROVAL REQUIRED` until the manifest is approved and any separately authorized editorial changes are applied and verified. Do not mark WEB-03H or WEB-03I started.

### 12. Definition of Done for this run

Complete the audit, verify existing rendering, produce an evidence-based editorial manifest (or document that no candidates pass), preserve WEB-03C/D/E/F, run required checks, update reports honestly, and make no prohibited side effects.

**Do not begin WEB-03H or WEB-03I. Stop after presenting the WEB-03G report and exact editorial approval request.**
