# AQUAMIND — WAVE 1 MASTER IMPLEMENTATION TASK
## Complete the GSC Wave 1 consolidation in one controlled execution

**Task date:** 2026-11-25  
**Project:** AquaMind Blog  
**Production site:** https://www.aquamind.life  
**Project root:** `F:\AquaMind\aqua_mind_blog\`  
**Owner:** OpenCode  
**Mode:** One consolidated implementation task with focused verification and remediation loops.

## 1. Objective

Complete the actionable GSC Wave 1 consolidation for all 11 groups / 22 candidate URLs using the completed Wave 1B decision package.

This is an implementation task, not another audit/planning phase. Do not create Wave 1C, another discovery phase, or multiple mini-tasks. Do not stop after each step to write an intermediate report. Inspect only what is necessary to protect current work and validate current assumptions, implement all independent authorized work, run the full relevant verification loop, fix regressions introduced by this task, and deliver one consolidated report.

Execution sequence:
1. Read the Wave 1B decisions, blueprint, matrices and evidence.
2. Inspect current Git/worktree, production URLs and current Sanity records.
3. Lock scope to the 11 groups / 22 URLs.
4. Implement all changes already authorized and not dependent on unresolved facts or approvals.
5. Prepare exact Sanity/content mutation payloads for items that still require explicit approval; do not write them.
6. Complete independent code/configuration work that does not depend on those pending decisions.
7. Run type-check, lint, focused tests, full relevant tests and production build.
8. Fix regressions introduced by this task and repeat the relevant checks.
9. Verify all 22 URLs, redirects, canonicals, internal links, sitemap and robots behavior.
10. Produce one final evidence package and stop.

## 2. Authoritative inputs

Read the actual files, not just this task summary.

Wave 1B package:
`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-wave-1b-master\`

Required:
- `WAVE_1B_MASTER_READINESS_REPORT.md`
- `WAVE_1B_IMPLEMENTATION_BLUEPRINT.md`
- `wave-1b-final-decision-matrix.csv`
- `specialist-resolution-matrix.csv`
- `content-migration-map.csv`
- `sanity-field-change-proposal.csv`
- `redirect-internal-link-plan.csv`
- `CHECKPOINT.md`
- Relevant evidence: current production verification, current Sanity records, specialist source register, claim-evidence map, internal-link impact, prior/current reconciliation and validation report.

Also read the earlier Wave 1 merge/canonical decision report and supporting CSVs, plus:
`F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`

Wave 1B is the latest decision package, but current production and Sanity state must be revalidated before changes.

## 3. Mandatory path and worktree rules

- Task/instruction Markdown files always belong in the project-root `phase\`.
- Reports, CSV/JSON evidence, verification outputs and checkpoints always belong in the project-root `report\`.
- Source-code edits belong only in the currently authorized active Git worktree.
- Never create duplicate `phase\` or `report\` directories inside `tmp\core-impl-worktree`.
- Never silently save canonical deliverables elsewhere.
- If root `phase\` or `report\` is unavailable, stop and report; do not fall back to worktree paths.
- Inspect `git worktree list`, branch, HEAD and status in both root checkout and active worktree before editing.
- Preserve all pre-existing uncommitted changes.
- Do not use `git reset`, `git clean`, `git stash`, destructive checkout, force-push or amend.
- Do not stage, commit, push, merge, create branches or deploy. This task authorizes implementation and local verification only; release operations require separate explicit authorization.
- Do not copy/move source code between root checkout and worktree to satisfy artifact path rules.

## 4. Authorization gates

### Authorized
- Read source, tests, reports, current production and Sanity state.
- Read-only production checks and read-only Sanity queries.
- Modify scoped source code/configuration in the active worktree.
- Add/update tests for approved behavior.
- Update project-root reports/evidence.
- Implement internal-link, redirect, canonical and sitemap code/configuration changes only where the exact decision is settled and no unapproved Sanity/content mutation is required.
- Prepare exact proposed Sanity mutations with record ID, field path, old value, proposed value, evidence, risk and approval status.

### Not authorized without additional explicit approval
- Any Sanity write/delete/publish/unpublish, slug/alias/category/reference mutation, or content mutation.
- Article/body rewrites or migration of article content into Sanity.
- Publication status changes.
- Commit, push, merge, branch creation or deployment.
- Work outside the 11 groups and directly required supporting tests/configuration.
- Broad refactors or unrelated SEO/content work.

A Wave 1B disposition containing `APPROVE_MERGE_AND_301` or `APPROVE_MERGE_AFTER_CONTENT_REVIEW` is a decision/readiness recommendation, not by itself permission to write to Sanity or publish content. Do not infer mutation approval from the word “approve”.

When a content/Sanity/specialist gate remains open, continue independent work. Prepare exact payloads marked `AWAITING_EXPLICIT_APPROVAL`; do not write/publish them or redirect away from a page whose destination content is not ready. Do not let one blocked item stop unrelated safe work.

## 5. Wave 1 decision baseline

Reconcile against the complete Wave 1B matrix before acting.

| Group | Proposed primary | Proposed secondary | Handling |
|---|---|---|---|
| W1-01 Ich | `/problems/white-spot-disease` | `/problems/ich-white-spot-disease` | Merge after content review; treatment claims blocked pending aquatic-vet approval |
| W1-02 Stylophora | `/corals/stylophora-pistillata` | `/corals/stylophora-pistillata-catspaw` | Merge/301 candidate; reef-flag semantics and metadata require safe resolution |
| W1-03 Caulastrea | `/corals/candy-cane-coral` | `/corals/caulastrea-furcata` | Merge/301 candidate; verify taxonomy metadata |
| W1-04 Favia | `/corals/honeycomb-brain-coral` | `/corals/favia-favus` | Merge/301 candidate; verify taxonomy metadata |
| W1-05 Pocillopora | `/corals/cauliflower-coral` | `/corals/pocillopora` | Merge/301 candidate; reef-flag semantics require safe resolution |
| W1-06 Molly | `/species/poecilia-sphenops-molly` | `/species/poecilia-sphenops` | Merge after content review; do not guess size basis or conflicting care values |
| W1-07 Hatchetfish | `/species/gasteropelecus-sternicla` | `/species/gasteropelecus-sternicla-hatchetfish` | Merge after content review; do not guess tank/size/care values |
| W1-08 Angelfish | `/species/pterophyllum-scalare` | `/species/pterophyllum-scalare-marble` | Merge after content review; morph policy and care/editorial decisions remain gated |
| W1-09 Aquasoil | `/equipment/aquarium-soil-substrate` | `/equipment/aquasoil-substrate` | Generic/trade-label identity; merge candidate, no invented brand/model claim |
| W1-10 Cherry Shrimp | `/invertebrates/neocaridina-davidi` | `/invertebrates/neocaridina-davidi-cherry` | Merge candidate; preserve species vs trade-form distinction |
| W1-11 Nerite | `/invertebrates/vittina-natalensis` | `/invertebrates/neritina-natalensis` | Wave 1B overrides prior choice: accepted-name URL is primary; verify evidence and migrate relevant inbound links |

This table is only a summary. Use exact record IDs, current slugs, field names, source evidence and migration rows from the full package. Do not silently revert W1-11 to the earlier synonym URL.

## 6. Required implementation

### A. Reconciliation and scope lock
- Verify all 11 groups / 22 URLs against the latest matrix and live site.
- Check whether URLs, slugs, Sanity records, canonicals, inbound-link counts or sitemap membership changed since Wave 1B.
- Reconcile the W1-11 accepted-name override.
- Identify direct dependencies only, then freeze scope. No broad re-audit.

### B. Content migration readiness
Process all 70 rows in `content-migration-map.csv`.
- Identify source/destination section and action: `MOVE`, `MERGE`, `REWRITE`, `KEEP_DISTINCT`, or `OMIT_WITH_REASON`.
- Preserve useful unique content, cautions, compatibility limitations and references.
- Remove only genuinely duplicated wording.
- Do not mistake shared templates for duplicate content.
- Do not fabricate missing sections or care values.
- Maintain traceable before/after mapping.
- Do not apply content mutations to Sanity without explicit approval of the exact mutation rows.

### C. Sanity field changes
Process all 43 rows in `sanity-field-change-proposal.csv`.
- Re-fetch each current record read-only.
- Confirm record ID, field path, current value/type and evidence.
- Check schema/type, references, slug uniqueness, aliases and cross-page effects.
- Produce exact mutation payload and dry-run validation.
- Do not write to Sanity under this task.
- Do not turn `reefCompatibility=true` into an unconditional “reef safe” claim while `reefSafetyMeaning` is undefined.
- Keep taxonomy corrections as proposed metadata changes pending approval.
- Do not invent a brand/model for generic Aquasoil.

### D. Internal links
- Process all 22 rows in `redirect-internal-link-plan.csv` and supporting link evidence.
- Record exact source page, anchor and target.
- Keep links contextual; avoid reciprocal/template-wide spam.
- Update to accepted primary URLs only when destination is confirmed and the change is authorized.
- Include W1-11 relevant inbound-link migration to `/invertebrates/vittina-natalensis`.
- Ensure no internal link points to a redirect source after an approved migration.
- Do not change unrelated links.

### E. Redirects and canonicals
- Implement only where destination content is complete, accurate, approved and verified HTTP 200, self-canonical and indexable.
- A proposed 301 in a matrix is not sufficient by itself.
- Keep existing live URLs working where content migration/factual approval is pending.
- Avoid chains, loops, source URLs in sitemap and canonicals pointing to redirect sources.
- Verify every source and destination independently.
- Never redirect to a 404, noindex page, wrong species/taxon or incomplete destination.

### F. Sitemap and robots
- Sitemap contains only canonical, indexable destination URLs.
- Exclude redirect sources, query URLs, noindex pages and non-content assets.
- Preserve valid robots rules and sitemap directive.
- Do not alter unrelated sitemap coverage.

### G. Technical implementation
- Keep changes minimal and scoped to Wave 1.
- Follow existing Next.js/Sanity architecture.
- Add regression tests for changed redirect/canonical/internal-link/sitemap behavior.
- Do not add dependencies unless essential. If a dependency is unavoidable, stop and explain rather than changing lockfiles without approval.

## 7. Factual/editorial guardrails

1. **Ich:** `Ichthyophthirius multifiliis` is freshwater; `Cryptocaryon irritans` is marine. Keep the distinction explicit. Do not merge marine treatment into freshwater Ich treatment. No medication, dosage, duration, temperature manipulation or escalation claim without aquatic-veterinary review.
2. **Corals:** Do not claim unconditional “reef safe” from `reefCompatibility=true` while field meaning is undefined.
3. **Molly:** Do not silently reconcile 12 cm TL vs 7.5–8 cm SL or choose conflicting tank/care values without measurement basis and evidence.
4. **Hatchetfish:** Do not silently choose between 80 L and approximately 108 L recommendations or conflicting size/temperature/GH values.
5. **Angelfish:** Do not silently settle difficulty/temperament or Marble morph policy.
6. **Aquasoil:** Treat as generic/trade label unless evidence establishes a specific brand/model.
7. **Cherry Shrimp:** Preserve species vs color/trade-form distinctions; do not assert all trade forms are separate species.
8. **Nerite:** Verify accepted-name evidence and actual page scope. Keep uncertain temperature/GH values unasserted.
9. Do not invent search demand, traffic impact, ranking improvements or indexing outcomes.
10. Never label a claim specialist-approved unless actual specialist approval exists in the evidence.

## 8. Verification and remediation loop

### Before changes
Record:
- root checkout HEAD/branch/status;
- active worktree path/HEAD/branch/status;
- `origin/main` if available;
- pre-existing modified/untracked entries;
- current production status for the 22 URLs;
- sitemap count and canonical membership.

### After changes
Run all applicable checks:
- TypeScript: `npx tsc --noEmit --incremental false` or project equivalent.
- Lint.
- Focused SEO/redirect/canonical/sitemap/internal-link tests.
- Relevant content/data tests.
- Full test suite.
- Production build.
- Existing validation scripts for affected routes/data.

For every failure, determine whether it is introduced or pre-existing. Fix all regressions introduced by this task and rerun the failing test and relevant suite. Do not hide, skip, weaken or delete tests. Document unrelated baseline failures precisely.

### Verify all 22 URLs
Capture:
- requested URL;
- HTTP status and full redirect chain;
- final URL;
- canonical;
- robots meta;
- indexability;
- sitemap membership;
- title/H1;
- measurable internal-link references.

Also verify redirect destinations, absence of loops/chains, absence of redirect sources from sitemap, no internal links to redirect sources, unknown-route behavior and robots.txt.

This task does not authorize deployment. If deployment is separately authorized later, repeat URL-level verification against the production alias and record deployment evidence. Until then, report local/staging results honestly; do not claim production completion.

## 9. Final deliverables

Save all artifacts in:
`F:\AquaMind\aqua_mind_blog\report\gsc-wave-1-master-implementation\`

Required:
1. `WAVE_1_MASTER_IMPLEMENTATION_REPORT.md` — overall PASS/PARTIAL/BLOCKED; implemented vs gated; per-group outcomes; tests/build; production status and explicit non-deployment note.
2. `implementation-change-matrix.csv` — group, file/record, old/new or proposed state, authorization, evidence, test and result.
3. `content-migration-execution-matrix.csv` — all 70 migration rows with action/status.
4. `sanity-mutation-approval-package.csv` — all 43 field rows with current/proposed values, evidence, risk and `AWAITING_EXPLICIT_APPROVAL` where applicable.
5. `redirect-canonical-verification.csv` — all 22 URLs and outcomes.
6. `internal-link-verification.csv` — source pages, anchors, targets and remaining redirect-source links.
7. `test-and-build-results.md` — commands, exit codes, counts, introduced vs baseline failures.
8. `CHECKPOINT.md` — final state and exact outstanding human decision.
9. `evidence\` — machine-readable verification outputs and relevant logs, with secrets redacted.

Update `F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md` only if a safe targeted update is possible without overwriting concurrent changes. Otherwise leave it untouched and explain why.

## 10. Acceptance criteria

Complete only when:
- All 11 groups / 22 URLs have explicit dispositions.
- All 70 migration rows have execution status.
- All 43 Sanity field proposals have validation status.
- All independent authorized implementation work is completed in this single execution.
- No unapproved Sanity writes or publication occurred.
- No unsupported care/treatment claims were introduced.
- Changed redirect/canonical/sitemap/internal-link behavior has regression tests.
- Type-check, lint, relevant tests and build are recorded.
- Every introduced regression is fixed and re-tested.
- All 22 URLs have recorded verification.
- Pre-existing user changes are preserved.
- No commit/push/merge/deploy occurred without separate explicit authorization.
- Final report distinguishes `IMPLEMENTED`, `READY_FOR_APPROVAL`, `BLOCKED_BY_SPECIALIST`, `BLOCKED_BY_EDITORIAL_DECISION` and `NOT_AUTHORIZED`.

Do not mark the whole Wave 1 PASS if content, specialist, Sanity approval or production release gates remain open. Use PARTIAL honestly while completing all independent work.

## 11. Stop conditions

Stop only for genuine blockers:
- active worktree cannot be safely identified;
- root report directory unavailable;
- current Sanity record materially conflicts with the decision package;
- proposed mutation would overwrite newer content;
- redirect destination is missing, incorrect or incomplete;
- implementation requires an unapproved Sanity write/publication;
- evidence contradicts a settled taxonomic/factual decision.

Do not abandon unrelated independent work when one item is blocked. Finish safe work, record exact affected group/rows, evidence and the smallest approval needed. Do not create another task or ask the user to run multiple mini-prompts.

## 12. Required final response from OpenCode

Return one consolidated response:
1. Overall status: PASS / PARTIAL / BLOCKED.
2. Outcome for W1-01 through W1-11, separating completed and gated.
3. Counts: migration rows completed, field rows validated, links updated, redirects implemented.
4. Type-check, lint, focused tests, full tests and build.
5. 22-URL verification summary.
6. Exact output directory and main report.
7. Git/worktree before/after; confirm pre-existing changes preserved.
8. Explicitly state whether Sanity was written, content published, committed, pushed, merged or deployed.
9. Only the precise human approvals still needed.

Do not finish by proposing another audit phase. Complete the authorized work, verify it, and hand over the consolidated result.
