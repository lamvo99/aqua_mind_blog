# AquaMind — Consolidated GSC P1 Technical Cleanup
**Task ID:** GSC-P1-CONSOLIDATED-2026-11-24  
**Priority:** P1  
**Mode:** One consolidated implementation + verification pass  
**Target repository:** `F:\AquaMind\aqua_mind_blog`  
**Authorized worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

## 1. Objective

Resolve the actionable P1 technical issues identified by the 2026-11-23 URL-level GSC triage in one consolidated task. Do not split this into multiple small tasks or create follow-up task files. Inspect, implement only evidence-supported fixes, test, verify the production-facing behavior where possible, and produce one complete report.

This task is **not** authorization to commit, push, merge, or deploy.

## 2. Mandatory path and repository rules

These rules are mandatory:

- Task/instruction Markdown files belong in `F:\AquaMind\aqua_mind_blog\phase\`.
- Reports, CSV/JSON outputs, evidence, verification results, and checkpoints belong in `F:\AquaMind\aqua_mind_blog\report\`.
- Source-code changes remain in the active authorized Git worktree: `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`.
- Never create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`.
- Do not silently save artifacts elsewhere. If root `phase` or `report` is unavailable, stop and report the blocker.
- Verify exact files exist at the canonical root paths and report absolute paths.
- Do not move/copy source code between root checkout and worktree to satisfy artifact path rules.
- Before editing, inspect `git worktree list`, current branch, and `git status --short --branch` in both root checkout and worktree. Identify all pre-existing changes.
- Preserve all pre-existing uncommitted work. Do not reset, clean, stash, checkout over, or overwrite it. Do not assume earlier reported status is still current.
- Do not stage, commit, push, merge, or deploy. No Git publication actions without separate explicit approval.

## 3. Baseline and source evidence

Use the latest available project report:
- `AQUAMIND_GSC_URL_LEVEL_TRIAGE_2026-11-23_UPDATED.md`
- Related evidence: `report/gsc-2026-11-23-url-triage/evidence/failed-or-suspicious.json`, `redirect-chains.json`, and the CSV/JSON URL triage outputs.
- Production remediation baseline previously deployed at commit `01e867929dbdc15c1a0a1271b6bf9cba608bf883`. Verify the actual current production and repository state; do not assume it has not changed.

The triage reported:
- Five parameterized `/posts` URLs are indexable while their canonical points to the clean `/posts` route.
- `/plants/java-moss` returns 404 and has no sitemap entry or inbound links.
- `/corals/acan-lords` redirects from apex to `www`, then the final path returns 404.
- One suspicious `inboundCount: 588` value for query URLs may be caused by pathname-only matching. Validate the metric before repeating it as a fact.

## 4. Exact URLs in scope

### A. Parameterized posts URLs

1. `https://www.aquamind.life/posts?search=%7Bsearch_term_string%7D`
2. `https://www.aquamind.life/posts?category=c%C3%A1 c%E1%BA%A3nh`
3. `https://www.aquamind.life/posts?category=thi%E1%BA%BFt b%E1%BB%8B`
4. `https://www.aquamind.life/posts?category=c%C3%A2y thu%E1%BB%B7 sinh`
5. `https://aquamind.life/posts?search=%7Bsearch_term_string%7D`

### B. Legacy/missing routes to investigate

6. `https://www.aquamind.life/plants/java-moss`
7. `https://aquamind.life/corals/acan-lords` (apex host; verify full redirect chain and final URL)

## 5. Required investigation and implementation

### 5.1 Parameterized `/posts` URLs

Inspect the actual route implementation, metadata generation, robots handling, search/category filtering behavior, canonical generation, and existing tests before choosing a fix.

Expected policy:
- The clean `/posts` page must remain indexable with its self-canonical.
- Useful search/category-filtered pages should continue to work for users.
- Parameterized search/category result URLs should not be indexed as separate landing pages when they canonicalize to `/posts`. Prefer `noindex, follow` for these query variants unless source-level evidence demonstrates a safer, user-preserving alternative.
- Do not redirect category filters to the base page if doing so discards the selected filter or breaks expected UX.
- Keep query URLs out of the XML sitemap. Do not add query variants to sitemap.
- Handle the encoded and decoded query values robustly. Inspect whether category values are normalized, and avoid brittle matching against only one percent-encoded spelling.
- Search placeholder `{search_term_string}` should not become an indexable result page. Preserve intended search behavior if the query is submitted by a user.
- Apply robots directives in the correct Next.js metadata/API mechanism. Avoid conflicting metadata tags or headers.
- Do not add a blanket `noindex` to `/posts` itself.

Required verification:
- Clean `/posts`: HTTP 200, index/follow, canonical self.
- Each of the five exact URLs: expected user-facing status/behavior preserved; `noindex, follow`; canonical points to clean `/posts`; not in sitemap.
- Test encoded and decoded category values and representative ordinary search terms.
- Verify both apex and `www` host behavior; apex should canonicalize to the production host without creating an indexable query duplicate.
- Inspect both HTML metadata and `X-Robots-Tag` where applicable. Record actual mechanism used.

### 5.2 `/plants/java-moss`

Investigate route inventory, current Sanity records/data references available read-only, redirects, Git history if useful, sitemap, and internal links.

Policy:
- Treat the current 404 as intentional unless evidence identifies a valid current record or a truly equivalent replacement.
- Do not recreate content.
- Do not redirect to `/plants`, the homepage, or a broad category merely to remove a GSC error.
- If an exact equivalent replacement is verified, propose or implement a permanent redirect only if it is consistent with existing redirect architecture and does not require a Sanity mutation.
- If no equivalent exists, preserve a genuine 404 (or 410 only if the project has an established, tested 410 convention) and document why no redirect is appropriate.

### 5.3 `/corals/acan-lords`

Investigate the full redirect chain and confirm whether `/corals/acan-lord` (singular) or another exact slug exists in current route/data inventory. Check actual slug spelling and any historical alias evidence.

Policy:
- Add a permanent redirect from `/corals/acan-lords` only if an exact equivalent destination is verified.
- Do not guess the target slug.
- If no equivalent is confirmed, preserve a genuine 404 and document it; do not redirect to a broad coral index or homepage.
- Avoid redirect loops/chains. Ensure apex-to-www canonicalization and path redirect result in one clean final destination where a redirect is justified.

### 5.4 Validate suspicious inbound-link metric

Recompute inbound references for query URLs using exact URL identity (including query string) and separately report normalized pathname counts. Do not treat the reported `588` as a verified inbound count until the counting logic is proven. Explain the distinction between:
- exact query URL inbound links,
- clean `/posts` pathname inbound links,
- links discovered only in server-rendered HTML versus client-rendered behavior.

This is an audit validation only; do not expand scope into a general internal-link campaign.

## 6. Explicitly out of scope

Do not:
- Perform P2 bulk internal linking or modify the 189 weak-single-inbound URLs.
- Rewrite or edit the 10 editorial pages flagged as Crawled – currently not indexed.
- Recreate `/plants/java-moss` content.
- Perform broad sitemap or canonical refactoring unrelated to the seven URLs above.
- Change database schema or frozen V1 data contracts.
- Mutate Sanity content or records.
- Publish drafts or alter article content.
- Make unrelated SEO, UI, performance, or refactor changes.
- Change the sitemap unless a concrete defect directly caused by this P1 scope is demonstrated; if such a change is required, document the evidence and test it.

## 7. Tests and acceptance criteria

Add or update focused automated tests for:
- query-aware metadata/robots behavior,
- clean `/posts` remaining indexable,
- search/category filtering UX remaining functional,
- encoded and decoded category parameter handling,
- no query URLs in sitemap,
- exact redirect/404 behavior for `/plants/java-moss` and `/corals/acan-lords`,
- no redirect loops or chains for any implemented redirect.

Run the relevant test suites, lint/type checks, and build checks available in the project. Compare failures against the pre-existing baseline; do not claim a clean pass if known baseline failures remain. Do not “fix” unrelated baseline failures in this task.

Production verification:
- If public production access is available, perform read-only HTTP checks against `https://www.aquamind.life` after local changes are ready. Do not deploy.
- Clearly distinguish local implementation verification from live production verification. If live production still reflects the prior deployment, say the code is not live yet.
- Do not use a deployment or production mutation as a way to test.

Acceptance requires:
1. All five query URL variants have the intended robots/canonical behavior without breaking filters/search.
2. `/posts` remains indexable.
3. `/plants/java-moss` is handled based on verified equivalence evidence, not guesswork.
4. `/corals/acan-lords` is redirected only to a confirmed exact equivalent; otherwise remains a true 404.
5. Sitemap has no query URLs and no accidental unrelated changes.
6. Focused tests and project checks are reported accurately.
7. No Sanity mutation, no content edit, no database/schema change, and no Git publication action.
8. One consolidated report is saved at the canonical report location.

## 8. Required report outputs

Save all outputs under:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-23-p1-cleanup\`

At minimum:
- `GSC_P1_CLEANUP_REPORT.md` — executive summary, findings, code changes, rationale, tests, production checks, limitations, and exact remaining blockers.
- `verification.json` — machine-readable URL-by-URL expected/actual status, robots, canonical, sitemap presence, redirect chain, and verification environment.
- `url-verification.csv` — one row per exact URL plus clean `/posts`.
- `inbound-count-validation.json` — exact-query versus normalized-path inbound-count methodology and results.
- `git-state-before-after.md` — root/worktree branch and status before/after, including confirmation that pre-existing changes were preserved.
- Any focused evidence/logs required to support the report.

Update `report/AQUA_BLOG_CURRENT_STATE.md` and an appropriate phase checkpoint only if this task's implementation changes project state; preserve existing history and append a dated, factual entry. Both must remain in the canonical root `report` directory.

## 9. Execution sequence — one pass

1. Confirm canonical root `phase` and `report` directories exist. If unavailable, stop.
2. Inspect current Git worktrees, branches, statuses, and existing uncommitted changes.
3. Read the latest GSC triage/evidence and inspect relevant source/routes/tests.
4. Write a short implementation decision into the consolidated report before editing: what will change, what will remain 404, and why.
5. Implement all evidence-supported P1 fixes together.
6. Add/update focused tests and run checks.
7. Perform local URL verification and read-only production checks if available.
8. Validate inbound-count methodology.
9. Produce the complete report and all required evidence in the canonical report directory.
10. Verify all report files exist at exact absolute paths.
11. Stop. Do not commit, push, merge, or deploy.

## 10. Final response format

Return one concise but complete handoff:
- Overall result: PASS / PARTIAL / BLOCKED.
- What was fixed and what intentionally remains 404.
- Test results and any baseline failures.
- Local versus live production status.
- Exact absolute paths of reports.
- Root/worktree Git state and confirmation no commit/push/deploy occurred.
- Any issue requiring a separate editorial decision, but do not create another task file.

**Important:** Do not turn this consolidated assignment into multiple micro-tasks. Complete the full scoped pass in one execution and report any genuine blocker without silently broadening scope.
