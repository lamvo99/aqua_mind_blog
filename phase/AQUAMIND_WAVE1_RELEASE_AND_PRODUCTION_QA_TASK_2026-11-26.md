# AQUAMIND — Wave 1 Release & Production Verification Task
**Date:** 2026-11-26  
**Priority:** P1 — finish the already-applied W1-09 / W1-10 remediation  
**Execution:** OpenCode  
**Project:** `F:\AquaMind\aqua_mind_blog\`

## Objective
Complete the release of the already-implemented Wave 1 remediation for:
- W1-09 Aquasoil
- W1-10 Cherry Shrimp

Sanity production content and internal references have already been updated. Local redirects, sitemap filtering, and QA reportedly pass, but the code release has not been committed, pushed, or deployed. Finish this work in one continuous execution: inspect the exact release diff, release only the approved files, deploy production, and verify the live site.

This is a release task—not another audit-only task. Do not reopen the other nine Wave 1 groups or start another SEO/content audit.

## Required starting context
Read the latest report/checkpoint before acting:
- `report\gsc-wave-1-actual-remediation\WAVE_1_ACTUAL_REMEDIATION_REPORT.md`
- `report\gsc-wave-1-actual-remediation\CHECKPOINT.md`
- `report\gsc-wave-1-actual-remediation\git-state-before-after.md`
- `report\gsc-wave-1-actual-remediation\test-and-build-results.md`

Use the active authorized worktree reported in those files. Expected worktree:
`F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

Do not assume the root checkout is the active implementation worktree. Confirm current branch, HEAD, remotes, and worktree status before any Git operation.

## Exact release allowlist
Review and, if clean and necessary, release only these paths:
1. `lib/database.ts`
2. `lib/wave1-redirects.json`
3. `lib/wave1-redirects.ts`
4. `next.config.js`
5. `app/sitemap.ts`
6. `tests/wave1-redirects.test.ts`

`lib/database.ts` is the only newly reported source addition from the actual remediation. Determine whether it is required by the W1-09/W1-10 Sanity reference updates or is unrelated. Include it only if the code dependency is demonstrated and the diff is safe. If it is unrelated, exclude it and explain.

Do not stage or include any other file, including:
- pre-existing user changes
- `package.json` or lockfiles
- reports/checkpoints
- Phase 3/problem-triage files
- unrelated content, SEO, or UI changes

## Mandatory safety rules
- Preserve every pre-existing uncommitted change; do not reset, clean, stash, checkout-overwrite, or revert user work.
- Do not stage the entire worktree.
- Use explicit path-by-path staging from the allowlist only.
- Before staging, inspect the full diff for every candidate file and confirm no unrelated hunks are mixed in. If a file contains mixed unrelated changes, do not stage it wholesale; use a safe selective approach or stop and report.
- Do not change Sanity content/schema, article body/metadata, slugs, taxonomy, or references. Sanity production content is already published.
- Do not expand redirects to the other nine Wave 1 groups. Only W1-09 and W1-10 should be enabled for this release.
- No force push, destructive Git commands, or branch/merge strategy changes.
- This task authorizes committing, pushing the approved release, and deploying it to production only after all gates below pass. If the actual remote/branch/worktree differs from the documented release state or the allowlist contains unexpected changes, stop before commit/push/deploy and report the precise blocker.

## Execution sequence — do not stop for another planning phase

### 1. Confirm release state
- Read the required reports.
- Confirm active worktree, branch, HEAD, remote, and status.
- Record baseline status counts and identify pre-existing entries.
- Verify the Sanity production updates are already complete; do not repeat mutations.

### 2. Inspect exact diff
- Review each allowlisted file.
- Verify `lib/wave1-redirects.json` enables only W1-09 and W1-10; the other nine groups remain disabled.
- Verify redirects are permanent 301s to the approved canonical targets:
  - `/equipment/aquasoil-substrate` → `/equipment/aquarium-soil-substrate`
  - `/invertebrates/neocaridina-davidi-cherry` → `/invertebrates/neocaridina-davidi`
- Verify redirect gating is explicit and safe; disabled entries must not redirect.
- Verify sitemap excludes the two redirect source URLs and retains both canonical destinations.
- Verify `lib/database.ts` is needed for the updated Sanity references and has no unrelated changes.
- Ensure old P1 redirects remain intact and unknown routes remain true 404s.
- If any expected behavior is missing, fix only within the allowlist and add/update focused tests.

### 3. Run validation
Run, record, and require success:
- TypeScript check
- ESLint
- focused Wave 1 redirect tests
- production build
- full test suite

The known baseline failures documented in the report may remain only if they are the same known failures, with no new failures. Compare test names/results against the recorded baseline; do not dismiss new failures as baseline.

### 4. Commit and push narrowly
- Stage only the approved allowlist files that passed diff review.
- Show staged file list and staged diff; confirm no unrelated content.
- Commit with a clear message such as:
  `fix(seo): release Wave 1 aquasoil and shrimp redirects`
- Push the authorized release branch using a normal non-force push.
- Do not merge or alter branches unless the documented release flow requires it; if a merge is required but not documented, stop and report rather than improvising.

### 5. Deploy production
- Deploy the pushed release to Vercel production using the project's established deployment procedure.
- Confirm deployment success and production alias.
- Do not report deployment success until Vercel confirms it.

### 6. Live production QA — mandatory
Verify against `https://www.aquamind.life`:
- `/equipment/aquasoil-substrate` returns a single 301 to `/equipment/aquarium-soil-substrate`.
- `/invertebrates/neocaridina-davidi-cherry` returns a single 301 to `/invertebrates/neocaridina-davidi`.
- Both canonical destinations return 200, are indexable, and self-canonical.
- Production sitemap is valid XML; both canonical URLs are present and redirect-source URLs absent.
- Previously released P1 redirects still work.
- A representative unknown URL returns 404 (not soft-404/200).
- W1-09 and W1-10 internal links point to primary URLs; no internal links remain to the two secondary URLs.
- No unrelated URL behavior changed.

If live QA fails, diagnose and fix only the release-related issue, then repeat tests/build/deploy/QA. Do not claim completion with local-only verification.

## Report and checkpoint
Save final report and evidence under:
`F:\AquaMind\aqua_mind_blog\report\gsc-wave-1-release-2026-11-26\`

Include:
- exact commit SHA and branch
- exact files committed
- diff summary
- test/build results, including comparison with baseline
- Vercel deployment ID/status and production alias
- live HTTP status/Location/canonical/sitemap evidence
- before/after Git status counts and confirmation all pre-existing changes were preserved
- any residual issue clearly separated from completed work

Update `report\AQUA_BLOG_CURRENT_STATE.md` with the release result.

## Definition of done
This task is complete only when:
- W1-09 and W1-10 code is released and deployed to production
- both 301s and sitemap behavior pass live QA
- canonical pages and internal links pass live QA
- old P1 behavior remains intact
- report/checkpoint are saved in the canonical report directory
- no unrelated changes were staged, committed, or deployed

Google recrawl and indexing are not guaranteed by deployment. Do not claim these URLs are indexed; state only that technical remediation is live and eligible for recrawl.
