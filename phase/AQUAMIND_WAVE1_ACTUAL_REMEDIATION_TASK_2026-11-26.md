# AQUAMIND — Wave 1 actual indexing remediation continuation
Date: 2026-11-26

## Objective
Move from gated infrastructure to real, evidence-supported indexing remediation in one continuous run. Do not create another audit-only phase or stop after producing plans.

## Canonical paths — mandatory
- Task/instruction files: `F:\\AquaMind\\aqua_mind_blog\\phase\\`
- Reports, evidence, CSV/JSON, checkpoints: `F:\\AquaMind\\aqua_mind_blog\\report\\`
- Source edits: active authorized worktree, expected at `F:\\AquaMind\\aqua_mind_blog\\tmp\\core-impl-worktree\\`
- Do not create duplicate `phase` or `report` directories inside `tmp\\core-impl-worktree`.
- Verify exact deliverables at root `phase` and root `report`; do not silently fall back elsewhere. If root folders are unavailable, stop and report.
- Preserve existing uncommitted work. No destructive Git commands.

## Authority and scope
The user said “làm đi” in response to the recommendation to proceed with actual indexing remediation. Treat this as authorization to implement the safe, evidence-supported Wave 1 work below, but not as blanket authorization for specialist-sensitive claims or Git release/deployment.

### Execute now: only the two Wave 1 groups already marked READY_FOR_APPROVAL
Use the existing Wave 1B matrices and Wave 1 master implementation report as source of truth. Resolve exact rows by group ID; do not invent or broaden mutations.

1. **W1-09 Aquasoil**
   - Primary: `/equipment/aquarium-soil-substrate`
   - Secondary: `/equipment/aquasoil-substrate`
   - Apply only exact content migration and Sanity field rows already marked ready.
   - Verify product-editor identity and preserve the generic/trade-label distinction; do not invent brand/model or product specifications.

2. **W1-10 Cherry Shrimp**
   - Primary: `/invertebrates/neocaridina-davidi`
   - Secondary: `/invertebrates/neocaridina-davidi-cherry`
   - Apply only exact content migration and Sanity field rows already marked ready.
   - Apply the planned 32 internal-link updates only after verifying each destination and anchor in context. Do not invent taxonomy or trade-form claims beyond approved source rows.

### Hold — do not mutate or redirect
- W1-01 Ich: treatment requires aquatic-vet review.
- W1-02 through W1-05 corals: reef-compatibility/editorial gates and taxonomy metadata unresolved.
- W1-06 Molly, W1-07 Hatchetfish, W1-08 Angelfish: care/specification review unresolved.
- W1-11 Nerite: snail-care temperature/GH, URL/title, and 21-link review unresolved.
- Do not activate redirects for any held group.
- Do not mass-rewrite species or pages outside the two approved groups.
- Do not make unsupported medication, dosage, care, reef-compatibility, or taxonomy claims.

## Required execution
1. Read the existing `report\\gsc-wave-1-master-implementation\\` report and Wave 1B exact matrices. Confirm exact READY rows for W1-09 and W1-10 before writing.
2. Implement approved content migration and Sanity field changes for those two groups in one continuous run. If a row is ambiguous, unsupported, or not marked ready, skip that row and record the precise reason; do not stop the whole task for a safe unrelated row.
3. Apply approved internal-link updates for W1-10. Update W1-09 links only if exact rows are present in the existing approved link plan.
4. Enable redirects and remove source URLs from sitemap only after destination content is complete, verified, and successfully published. Keep redirects disabled if publication or destination verification cannot be completed.
5. Do not leave the task at a new gate manifest, classification, or plan. Make the actual allowed changes, then verify.
6. Run relevant typecheck/lint/tests/build; fix regressions introduced by this task. Do not delete, skip, weaken, or rewrite unrelated baseline failing tests.
7. Verify affected primary/secondary URLs, status/location, canonical, robots, sitemap inclusion/exclusion, internal links, and final content. Production verification only if release is separately authorized; otherwise verify local build and report production unchanged.
8. Update `report\\AQUA_BLOG_CURRENT_STATE.md` and the Wave 1 checkpoint/report in the canonical root report folder.

## Approval boundary
- This task authorizes implementation of exact ready rows for W1-09 and W1-10, including corresponding Sanity content/field mutations and internal-link changes.
- It does **not** authorize commit, push, merge, Vercel deployment, or publishing additional drafts beyond the two groups. Stop before those actions and provide exact release diff/commit recommendation.
- No schema changes, dependency changes, database V1 changes, unrelated content edits, or new content clusters.

## Final report
Save one consolidated report and evidence under:
`F:\\AquaMind\\aqua_mind_blog\\report\\gsc-wave-1-actual-remediation\\`

Include exact rows applied/skipped and before/after values; Sanity mutation IDs/records and publication status without secrets; URL/link/redirect/sitemap verification; test/build results with baseline failures distinguished; Git status and proof pre-existing changes were preserved; and clear status (completed locally / published / released). Never claim production indexing is guaranteed.
