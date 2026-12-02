# AQUAMIND — PROBLEM EDITORIAL TRIAGE (43 RECORDS)
## Evidence-first review task for OpenCode

**Task type:** Editorial research + local review artifacts only  
**Scope:** All 43 published Problem records identified by Phase 3  
**Execution style:** One consolidated task; do not split into batches  
**Expected baseline:** Phase 3 worktree at `90770231aa548f62ceb458add6a019930aa6c595`, with Phase 3 uncommitted changes expected

## 0. Authorization and boundaries

The user authorizes editorial triage of the 43 Problem records.

Allowed:
- Read-only inspection of Sanity documents and schema.
- Read-only repository and Phase 3 audit inspection.
- External research for reliable evidence on aquarium problem guidance.
- Local review queues, evidence dossiers, reports and tests.
- Candidate triage values for human review, with citations and confidence.

Not allowed:
- Any Sanity mutation/create/update/delete/import/migration/bulk patch.
- Schema changes or schema deployment.
- Publishing, editing or creating article content.
- Public app behavior/route changes in this task.
- Commit, push, merge, rebase, cherry-pick, reset, stash, clean or history rewriting.
- Deployment or production infrastructure changes.
- Editing root checkout or unrelated worktrees.
- Equipment remediation, workbook remediation, Vietnam native-range remediation, or Phase 4.

**All Sanity access must be read-only. No write request may be sent.**

## 1. Mandatory preflight and preservation

1. Work only in `tmp/core-impl-worktree`; resolve and report its absolute path.
2. Inspect:
   - `git status --short`
   - `git rev-parse HEAD`
   - `git branch --show-current`
   - `git worktree list`
   - `git diff --stat`
   - `git diff -- package.json report/AQUA_BLOG_CURRENT_STATE.md`
3. Expected Phase 3 baseline:
   - HEAD `90770231aa548f62ceb458add6a019930aa6c595`
   - detached HEAD
   - 18 uncommitted entries: 2 modified tracked files (`package.json`, `report/AQUA_BLOG_CURRENT_STATE.md`) and 16 new paths including Phase 3 helpers, scripts, tests and reports.
4. Verify actual status; do not assume it matches the report.
5. Preserve all Phase 3 changes exactly. Do not overwrite, stage, stash, reset, clean or reformat unrelated files.
6. Root checkout remains separate (previously `48148ac`) and must not be modified.
7. Read the actual:
   - `report/AQUAMIND_DATABASE_PHASE_3_IMPLEMENTATION.md`
   - `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
   - `report/phase-3/problem-triage-review.csv`
   - `report/phase-3/problem-triage-review.json`
   - `report/phase-3/audit-summary.json`
   - `report/AQUA_BLOG_CURRENT_STATE.md`
8. If expected source/output is absent or worktree differs materially, stop and report before making changes.

## 2. Re-read and identify all 43 Problem records

Use read-only Sanity access and exact IDs/slugs from the Phase 3 review queue.

For every record capture:
- Sanity document ID and slug
- Exact published title
- Existing category
- Existing description/body/summary fields relevant to the issue
- Current publishedAt state
- Existing related species/equipment/parameter references, if any
- Existing symptoms, causes, prevention, treatment or safety language
- Current triage/evidence fields and whether absent, null, empty or populated

Do not infer missing facts from slug/title alone. Preserve exact record identity. Confirm exactly 43 published records. Reconcile the 11 missing `publishedAt` values without assuming they are unpublished unless actual query semantics prove that.

If full record text is unavailable, mark the review blocked/insufficient evidence; do not invent context.

## 3. Research standards

Research only what is needed to propose safe, accurate triage metadata and editorial guidance.

Preferred evidence order:
1. Peer-reviewed research and academic/university aquaculture or fisheries resources.
2. Government fisheries, aquatic animal health, environmental or veterinary sources.
3. Established aquatic veterinary/fish health institutions and recognized specialist references.
4. Manufacturer documentation for product-specific claims.
5. Reputable specialist aquarium references only when stronger sources are unavailable.

Avoid SEO content farms, unsourced blogs, forum anecdotes as sole support, retailer claims for diagnosis/treatment, and treating hobby consensus as established science.

For every candidate value include:
- Source title, publisher/organization, exact URL, publication/update date if available, access date.
- Exact claim supported by that source.
- Whether support is direct evidence or cautious inference.
- Confidence: `high`, `medium`, `low`, or `insufficient`.

If authoritative sources disagree, record the disagreement. If no reliable source is found, use `insufficient_evidence`. Never fabricate citations, titles, dates or source contents.

High-impact treatment/emergency guidance should ideally be corroborated by more than one independent authoritative source.

## 4. Candidate triage fields only

Inspect actual schema and enum definitions before proposing:
- `severity`
- `timeSensitivity`
- `affectedTypes`
- `tags`
- `immediateAction`
- `treatment`
- `prevention`
- `escalation`
- `evidenceSources`
- `reviewStatus`

Do not invent enum values. If schema does not define a field or valid options, report a schema gap; do not modify schema.

Safety rules:
- Do not diagnose disease from generic symptoms alone.
- Distinguish symptom, suspected cause, confirmed cause and differential diagnosis.
- Avoid one-size-fits-all medication advice.
- Do not recommend combining medications or chemical treatments.
- Do not recommend antibiotics, copper, formalin, malachite green, peroxide, salt, pH adjusters or other interventions without context-specific evidence and safety constraints.
- Do not recommend abrupt pH/temperature changes.
- For possible acute toxicity, oxygen deprivation, ammonia/nitrite exposure or mass mortality, prioritize cautious stabilization and testing guidance supported by evidence; avoid risky corrective dosing.
- If action depends on tank type, livestock, test results or product concentration and these are unknown, state what information is needed rather than guessing.
- Distinguish freshwater, marine, reef and pond applicability.
- Recommend professional aquatic-veterinary or experienced-specialist escalation only where appropriate and evidence-supported.
- Never phrase a candidate as a verified diagnosis if the record does not establish it.

Review statuses for the local package:
- `ready_for_human_approval`
- `needs_editorial_review`
- `insufficient_evidence`
- `conflicting_evidence`
- `schema_gap`

These are review-package statuses only; do not write them to Sanity.

## 5. Required deliverables

Create `report/problem-editorial-triage/`, or use an existing equivalent directory if repository conventions require it.

### A. Master review queue
`problem-editorial-triage.csv` and `.json`, exactly one row/object per Problem (43 total), with:
- `documentId`
- `slug`
- `title`
- `currentCategory`
- `publishedAtStatus`
- `existingRelevantContent`
- `candidateSeverity`
- `candidateTimeSensitivity`
- `candidateAffectedTypes`
- `candidateTags`
- `candidateImmediateAction`
- `candidateTreatment`
- `candidatePrevention`
- `candidateEscalation`
- `evidenceSources`
- `confidence`
- `reviewStatus`
- `rationale`
- `missingContext`
- `editorialQuestions`

Keep values blank/null when unsupported.

### B. Individual evidence dossiers
One Markdown dossier per Problem, named by stable slug, containing:
1. Exact record identity and current content summary.
2. What can be stated from existing record.
3. Candidate triage values, if any.
4. Evidence table with exact source URLs and supported claims.
5. Safety limitations/applicability.
6. Conflicts and uncertainty.
7. Questions requiring editor input.
8. Final review status.

### C. Summary report
`PROBLEM_EDITORIAL_TRIAGE_SUMMARY.md`, including:
- 43-record reconciliation
- Count by review status
- Coverage by candidate triage field
- Count by evidence confidence
- Categories and taxonomy observations (do not normalize values)
- Common evidence gaps
- High-risk issues requiring specialist review
- Recommended editorial decisions

### D. Provenance register
`source-register.csv` and `.json`:
- source ID
- title
- publisher
- URL
- date
- access date
- source type
- claims supported
- records referencing source

All source entries must be real and verifiable.

## 6. Quality control

Before completion:
1. Confirm exactly 43 unique Problem records, no duplicates or missing IDs.
2. Every candidate triage value has a supporting source and rationale.
3. Unsupported fields remain empty.
4. Treatment/immediate-action claims checked for applicability and safety.
5. Citations resolve to exact sources described.
6. No source cited for a claim it does not support.
7. No category normalization applied.
8. No Sanity mutation/write request made.
9. No schema, content, app behavior or public route changed.
10. All Phase 3 uncommitted changes preserved.

Unsupported candidates should be marked `insufficient_evidence`; this is a valid outcome.

## 7. Final report

Return:
1. Overall status: `PASS`, `PARTIAL` or `BLOCKED`.
2. Worktree path, HEAD and before/after dirty-state.
3. Count of records reviewed and reconciled.
4. Review-status distribution.
5. Candidate field coverage and evidence-confidence distribution.
6. High-risk records requiring specialist review.
7. Exact output paths and row counts.
8. Missing record content or unavailable evidence.
9. Confirmation Phase 3 changes were preserved.
10. Confirmation: no Sanity writes, no schema/content changes, no commit/push/deploy, root checkout untouched.

Do not start Equipment remediation or another phase. Do not ask the model to update Sanity after preparing the queue.

**Stop rule:** If read-only access to the 43 records or reliable source research is unavailable, do not fabricate dossiers. Produce only the verified subset and mark overall result `PARTIAL` or `BLOCKED`.
