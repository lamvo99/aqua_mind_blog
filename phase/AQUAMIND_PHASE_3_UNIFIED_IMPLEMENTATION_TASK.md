# AQUAMIND DATABASE — PHASE 3 UNIFIED IMPLEMENTATION TASK
## Data Quality, Editorial Readiness & Evidence-Based Coverage

**Execution mode:** One consolidated task. Do not split into approval batches.
**Target worktree:** `tmp/core-impl-worktree`
**Expected starting commit:** Phase 2 commit `90770231aa548f62ceb458add6a019930aa6c595` on `origin/main`.
**Phase 2 status:** committed and pushed; do not reimplement Phase 2.

---

## 0. Authorization and hard boundaries

The user has approved proceeding with Phase 3 as a unified implementation task.

This authorization covers repository inspection, code changes, tests, scripts, and reports within this Phase 3 scope. It does **not** authorize:
- Any Sanity write, mutation, import, migration execution, or document update.
- Any schema change or schema deployment.
- Publishing or editing article content.
- Creating, editing, or deleting production records.
- Commit, push, merge, rebase, cherry-pick, or history rewriting.
- Production deployment or infrastructure changes.
- Editing the root checkout or unrelated worktrees.
- Advancing to Phase 4.

**All Sanity operations must be read-only.** Candidate values may be generated in local reports/CSV/JSON for editorial review, but must never be written to Sanity. No mutation payload should be sent to Sanity.

If any task requires one of the prohibited actions, stop that subtask, document the blocker, and continue only with safe independent work.

---

## 1. Mandatory preflight

1. Resolve and verify the actual repository and worktree path. Work only in `tmp/core-impl-worktree`.
2. Run:
   - `git status --short`
   - `git rev-parse HEAD`
   - `git branch --show-current`
   - `git worktree list`
   - `git remote -v`
   - `git rev-parse origin/main` after `git fetch origin`
3. Confirm HEAD is exactly `90770231aa548f62ceb458add6a019930aa6c595` or a documented descendant of it. If not, stop and report the mismatch; do not reset or rewrite history.
4. Confirm root checkout remains separate and untouched. Do not inspect or modify its working changes beyond identifying its worktree path.
5. Read the latest:
   - `report/AQUA_BLOG_CURRENT_STATE.md`
   - `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
   - `report/AQUAMIND_DATABASE_PHASE_2_IMPLEMENTATION.md`
   - Phase 1 audit / roadmap reports, if present.
6. Inspect the actual schema, GROQ queries, data models, current tests, and existing scripts before designing implementation. Phase 1 summaries are evidence, not a substitute for checking current code.
7. If the worktree is dirty before Phase 3, identify every change. Do not overwrite, stage, stash, reset, or clean pre-existing changes. Stop if ownership/scope cannot be established.

---

## 2. Phase 3 objective

Improve the reliability and editorial usefulness of AquaMind's structured aquarium database without inventing facts or making unapproved production mutations.

Phase 1 identified four important data-quality opportunities:
1. Problem records lack useful triage fields (severity, time sensitivity, affected types, tags, treatment, immediate action, evidence sources, etc.).
2. Equipment records have weak metadata coverage (water type, brand, tank size, flow).
3. Region/native-range data is incomplete; Vietnam origin mentions must not be mistaken for verified native-range records.
4. The content workbook has a large topic inventory and previous automated matching produced false HIGH-confidence matches. Mapping must be evidence-based and manually reviewable.

The task must produce working, tested improvements and a decision-ready editorial data remediation package. Do not turn uncertain suggestions into production truth.

---

## 3. Workstream A — Problem data triage readiness

### A1. Audit actual schema and records
- Inspect all Problem schema fields and current published records.
- Recompute coverage counts from live read-only Sanity data; do not rely solely on old report numbers.
- Distinguish:
  - field absent from schema,
  - field supported but empty,
  - field populated but inconsistent,
  - field present only in draft/unpublished records.
- Identify current category vocabulary and all legacy/unknown values.
- Verify the actual shape and semantics of fields before using them.

### A2. Improve application handling safely
- Ensure problem listing/detail/search code handles missing optional triage values without misleading defaults.
- Where filters or badges already exist, use only actual populated data.
- Do not infer severity, urgency, affected livestock, treatment, or immediate action from a title/slug alone.
- If a useful UI state cannot be supported by current data, show a neutral “not specified”/omit the field rather than fabricate a value.
- Preserve current public URLs and existing SEO policy.

### A3. Produce an editorial review queue
Generate a structured report and machine-readable local file for every Problem record, containing:
- stable Sanity document ID and slug,
- current title/category,
- field-by-field coverage,
- detected legacy/unknown vocabulary,
- evidence needed to populate missing values,
- candidate suggestions only where supported by the record's actual content and authoritative evidence,
- confidence plus explicit rationale,
- review status (`needs_editorial_review`, `insufficient_evidence`, or `ready_for_human_approval`).

Every suggested value must be traceable to a source or a clear evidence gap. Do not silently convert suggestions into final values.

### A4. Taxonomy normalization proposal
- Propose a controlled vocabulary for Problem categories only after inspecting existing schema, UI, and data.
- Map legacy values such as `water` and `plants` to candidate canonical values only where meaning is unambiguous.
- Ambiguous mappings must remain unresolved and be flagged.
- No Sanity updates.

---

## 4. Workstream B — Equipment metadata quality

### B1. Recompute coverage
Audit all Equipment records for:
- water type,
- brand,
- tank size / suitable volume,
- flow,
- category,
- other existing structured fields that affect discovery.

Report missing, inconsistent, and conflicting values separately.

### B2. Safe app behavior
- Ensure filters and detail views do not imply complete metadata coverage where values are absent.
- Keep unknown/unspecified values distinct from “not applicable”.
- Do not infer a brand from an image, product family, or title unless the exact manufacturer/model is explicit in source content.
- Do not invent numeric flow rates, tank-volume ranges, compatibility, or specifications.
- Preserve existing behavior and routes unless a tested defect requires a minimal correction.

### B3. Editorial remediation queue
Create one review row per Equipment record with:
- Sanity ID, slug, title,
- existing values,
- missing values,
- candidate values only when directly supported by existing document evidence or a cited manufacturer source,
- source URL/document evidence,
- confidence and reason,
- unresolved questions.
Do not write candidates to Sanity.

---

## 5. Workstream C — Vietnam / native-range evidence integrity

- Re-audit origin, distribution, region, native-range and locality fields for relevant species.
- Distinguish these concepts explicitly:
  - country mentioned in descriptive text,
  - natural geographic distribution,
  - native range,
  - introduced / invasive range,
  - captive-bred / trade origin (if represented).
- Do not map a species to Vietnam native region merely because “Vietnam” appears in free text.
- Identify species with authoritative evidence for Vietnam native range, species with Vietnam mentioned but not established as native, and records with insufficient evidence.
- Provide source-backed candidate region assignments and a review queue.
- Keep the Phase 2 `/search?q=Vietnam&type=species` callout accurate: it is text search, not a verified native-range filter.
- Do not change published region values or Sanity records.

---

## 6. Workstream D — Content workbook reconciliation (human-review-first)

Use the actual `aquarium_content_plan.xlsx` supplied with the project and the current published content inventory.

### D1. Workbook integrity
- Enumerate all worksheets and rows; do not rely on the workbook's index sheet alone.
- Recompute actual topic totals and identify discrepancies between the index and worksheet contents.
- Preserve original Vietnamese topic titles and sheet/group labels.
- Separate article topics, social-media ideas, review topics, species guides, and non-article formats where the workbook indicates those distinctions.

### D2. Existing-content matching
- Rebuild topic-to-existing-content matching using conservative evidence:
  - scientific name / exact entity identity,
  - exact or near-exact title semantics,
  - content type compatibility,
  - topic context and group.
- Never use a broad keyword overlap as sufficient evidence for an entity match.
- Specifically guard against known false-match patterns such as Betta topics mapping to Koi or shrimp, and Vampire Shrimp mapping to Asian Arowana.
- Do not treat previous 202 matches as validated.
- Assign transparent match statuses:
  - `exact_match`,
  - `strong_candidate`,
  - `weak_candidate`,
  - `no_match`,
  - `false_match_rejected`,
  - `requires_human_review`.
- Include the reason and confidence for every match/rejection.
- Do not claim that a topic is already covered unless the evidence supports the same subject and reader intent.

### D3. Editorial opportunity output
Produce:
- a full topic reconciliation CSV/JSON,
- a summary by workbook sheet/group,
- confirmed coverage,
- candidate coverage requiring review,
- true gaps,
- out-of-scope/non-article ideas,
- possible cannibalization clusters,
- high-priority gaps ranked by reader value and database/content relevance.

Do not automatically create posts, Sanity documents, links, or metadata.

---

## 7. Workstream E — Data quality tooling and regression protection

Implement reusable local audit/validation tooling where it materially improves repeatability:
- deterministic outputs,
- stable sorting,
- clear exit codes,
- no secrets in logs,
- no network writes,
- read-only Sanity access only,
- explicit environment/config checks,
- robust handling of missing/null/legacy values.

Add tests for:
- Problem triage optional-field handling,
- unknown/legacy category values,
- Equipment missing vs not-applicable values,
- Vietnam text mention vs verified native range distinction,
- workbook matching false-positive guardrails,
- deterministic report generation,
- no mutation/write code path.

Do not add dependencies unless necessary and justified. Reuse existing project tooling.

---

## 8. Workstream F — Reports and project state

Create/update:
1. `report/AQUAMIND_DATABASE_PHASE_3_IMPLEMENTATION.md`
2. `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
3. `report/AQUA_BLOG_CURRENT_STATE.md`
4. Machine-readable local review outputs under an appropriately named `report/phase-3/` directory, such as:
   - `problem-triage-review.csv` and `.json`
   - `equipment-metadata-review.csv` and `.json`
   - `vietnam-native-range-review.csv` and `.json`
   - `content-plan-reconciliation.csv` and `.json`
   - `content-plan-reconciliation-summary.md`

Do not create duplicate report files if equivalent project conventions already exist; follow the repository's naming and report structure.

Reports must separate:
- verified facts,
- calculated coverage,
- source-backed candidate suggestions,
- editorial decisions still required,
- blocked items / missing evidence.

Include before/after counts where code behavior changes. Do not claim data coverage improved if only a report was generated.

---

## 9. Explicitly out of scope

- Sanity writes, bulk updates, migrations, schema changes, schema deployment.
- Article drafting, rewriting, publishing, or visual asset work.
- Creating coral related-post links or commissioning coral articles.
- Publishing FOWLR or other collections.
- Creating a native-range dataset without evidence.
- Replacing the editorial workbook or changing its taxonomy without approval.
- Phase 4 or later work.
- Commit, push, deploy.

---

## 10. Verification requirements

Run the repository's actual documented scripts and report exact results:
- TypeScript/typecheck
- lint
- build
- full test suite
- new targeted tests
- audit tooling against read-only data
- route smoke tests for affected pages
- accessibility checks for changed UI, if any
- verify sitemap and canonical behavior remain unchanged unless a documented regression fix requires otherwise.

Baseline from Phase 2:
- TypeScript, lint, build passed.
- 585 tests / 580 passed.
- Five known failing assertions plus `tests/search.test.ts` suite-level error remained at baseline.
- Do not describe the full suite as passing unless all failures are resolved with evidence that they are not regressions. Do not opportunistically repair unrelated baseline failures unless a directly relevant change requires it.

For every test failure, classify:
- baseline-known,
- newly introduced,
- environment/data dependent,
- unrelated discovered issue.

If the baseline has changed, explain why and compare accurately.

---

## 11. Definition of Done

Phase 3 is complete only when:
- preflight and worktree safety checks pass,
- all four data domains (Problems, Equipment, Vietnam/native range, workbook reconciliation) are audited against actual current sources,
- application changes, if any, are evidence-based and covered by tests,
- review queues are generated without writing to Sanity,
- workbook false-positive safeguards are tested,
- reports and current-state checkpoint are updated,
- verification results and remaining editorial decisions are explicit,
- no unapproved side effects occurred.

If a sub-workstream cannot be completed due to missing authoritative evidence or unavailable read access, mark it `BLOCKED` or `PARTIAL`, explain the exact reason, and complete safe independent work. Do not fabricate completion.

## 12. Final response format

Return one consolidated Phase 3 report:
1. Overall status: PASS / PARTIAL / BLOCKED.
2. Exact worktree, HEAD, branch and dirty-state before/after.
3. Workstream A–F outcomes.
4. Actual data coverage counts and deltas.
5. Review queue file paths and row counts.
6. Tests/build/lint/typecheck results compared with Phase 2 baseline.
7. Baseline failures vs new failures.
8. Remaining human/editorial decisions.
9. Confirmation: no Sanity writes, no schema/content changes, no commit/push/deploy, root checkout untouched.
10. Recommended next action, without starting Phase 4.

**Stop rule:** If repository state, source evidence, or data access is insufficient to safely proceed, do not guess. Preserve the working tree and report the blocker.
