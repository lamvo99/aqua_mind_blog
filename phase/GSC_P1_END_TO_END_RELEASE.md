# GSC P1 — End-to-End Release, Production Deploy & Verification

**Project:** AquaMind Blog  
**Date:** 2026-11-24  
**Priority:** P1  
**Mode:** EXECUTE END-TO-END, WITH STRICT SCOPE AND SAFETY GATES

## 1. Explicit authorization

The user authorizes OpenCode to carry out the complete release of the already-reviewed GSC P1 cleanup in one coordinated execution:

1. final review and fresh local verification;
2. create a release branch if needed;
3. commit the exact four approved P1 files;
4. push the release;
5. integrate it into `main` using a safe fast-forward or approved repository workflow;
6. deploy to Vercel Production;
7. verify the live production behavior;
8. update the canonical project status/report.

This authorization applies **only** to the P1 changes described below. It does not authorize inclusion, staging, modification, deletion, or cleanup of any other work.

Do not ask for another approval for the normal commit/push/integration/deployment steps if every gate below passes. If a gate fails or scope cannot be guaranteed, STOP before the unsafe action and report the exact blocker. Never force-push, force-reset, discard work, or bypass a failing gate.

## 2. Mandatory canonical artifact paths

These rules are mandatory:

- Task/instruction files: `F:\AquaMind\aqua_mind_blog\phase\`
- Reports, CSV/JSON, audit outputs, evidence, verification results, checkpoints: `F:\AquaMind\aqua_mind_blog\report\`
- Source code: active authorized Git worktree, expected at `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

Do not create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`. Do not silently fall back to worktree paths. Do not move/copy source code between root and worktree to satisfy artifact paths. If canonical root `phase` or `report` is unavailable, stop and report; do not save elsewhere.

Verify exact output files exist at canonical root paths and report absolute paths. Do not stage/commit report artifacts unless explicitly included in the approved source scope (they are not).

## 3. Approved release scope — exactly four files

The latest checkpoint reported that the staged cached diff contains exactly these four paths and only verified P1 changes:

1. `app/posts/page.tsx`
   - Query/search and pagination detection.
   - Apply `noindex, follow` to query-filtered/paginated post listing states while preserving clean `/posts` indexability and existing search/filter UX.

2. `next.config.js`
   - Permanent redirect `/plants/java-moss` → `/plants/taxiphyllum-barbieri`.
   - Permanent redirect `/corals/acan-lords` → `/corals/acan-lord`.

3. `tests/seo-routes.test.ts`
   - Query/canonical/encoded/decoded/filtered-render tests.

4. `tests/gsc-p1-redirects.test.ts`
   - New tests for exact destinations, permanence, no loops, and preservation of existing redirects.

Previously reviewed staged summary: **4 files, 73 insertions, 2 deletions**. The checkpoint said `git diff --cached --check` passed.

Treat this as the intended scope, not a substitute for rechecking the live index and worktree. If the current staged diff differs, do not blindly continue.

## 4. Known Git state from the latest checkpoint — recheck before acting

### Active worktree
- Path: `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`
- Detached HEAD: `01e867929dbdc15c1a0a1271b6bf9cba608bf883`
- HEAD was equal to `origin/main` at the last checkpoint.
- Staged: exactly the four P1 files above.
- Unstaged: `package.json`, `report/AQUA_BLOG_CURRENT_STATE.md`.
- Untracked: Phase 3 and Problem Editorial files/directories.

### Root checkout
- Path: `F:\AquaMind\aqua_mind_blog`
- Branch: `main`
- HEAD: `48148acf499714b04dcdb6af9fcee5649dd2b462`
- Previously 10 commits behind `origin/main`.
- Root checkout was not used for staging.

These are historical checkpoint facts. Re-inspect current topology, refs, status, staged/unstaged/untracked files, and remote state. Do not assume counts or branches are unchanged.

## 5. Non-negotiable preservation rules

- Preserve all pre-existing unstaged and untracked work, especially Phase 3 and Problem Editorial.
- Do not stage `package.json`, `report/AQUA_BLOG_CURRENT_STATE.md`, reports, scripts, Phase 3 files, Problem Editorial files, generated outputs, or any other unapproved path.
- Do not use `git reset`, `git clean`, `git stash`, destructive checkout, or file overwrite to simplify the state.
- Do not amend an existing commit.
- Do not force-push.
- Do not deploy if the production commit would contain anything outside the four approved P1 paths.
- Do not update the root checkout merely because it is behind. Do not merge in the stale root checkout.
- Do not change Sanity data, content, schemas, database, or unrelated application code.
- Do not alter dependency versions or lockfiles.
- Do not claim success until the remote and production checks prove it.

## 6. Execution plan and gates

### Gate 0 — Re-establish exact state

Inspect:
- `git worktree list`;
- current branch/HEAD in both root and active worktree;
- `git status --short --branch` in both;
- `git diff --cached --name-status`;
- `git diff --cached --stat`;
- full `git diff --cached`;
- `git diff` and untracked inventory;
- `git remote -v`, tracking refs, and current remote `main`.

Fetch remote refs if necessary to verify the latest `origin/main`; fetching may update Git metadata only. Do not change working files.

Proceed only if:
- staged diff is exactly the four approved paths;
- every staged hunk matches the approved P1 behavior;
- no unrelated staged content exists;
- the staged index can be preserved while creating a release branch/commit;
- no remote update makes the base unsafe.

If the staged diff has drift, or if P1 and unrelated changes are mixed, STOP. Do not repair the index destructively.

### Gate 1 — Fresh local verification

Run the project's applicable checks against the exact staged/source state, preferably:
- `npx tsc --noEmit --incremental false`;
- `npm run lint`;
- focused suites covering `seo-routes`, `gsc-p1-redirects`, `sitemap`, and `gsc-indexing`;
- `npm run build`;
- full test suite if practical and safe.

Check whether commands may update tracked files or generated files. Do not allow generated output, lockfile changes, or unrelated modifications to enter the commit. Recheck Git status and cached diff after checks.

Prior evidence from the last checkpoint was:
- focused P1 tests: 37 pass;
- full suite: 622 tests / 617 pass;
- existing baseline failures in `compare.test.ts`, `compatibility.test.ts`, `phase9-ux.test.ts` (2), `spec10n-integration.test.ts`, and `search.test.ts` suite error.
This is historical evidence only. Compare new results with that baseline. If any new regression occurs, STOP before commit.

### Gate 2 — Create a safe release branch and exact commit

The worktree was previously detached at `01e8679`. Use a safe branch strategy that preserves the current index and all uncommitted files. Do not switch to an unrelated branch or use a destructive checkout.

Recommended strategy:
- verify the intended base is still the current remote `main` commit (or determine a safe equivalent);
- create a clearly named release branch from the exact P1 base while preserving staged and unstaged/untracked state;
- confirm cached diff remains exactly the four approved files;
- commit only the four staged P1 files.

Suggested commit message:
`fix(seo): complete GSC P1 cleanup`

After commit, verify:
- commit parent is the intended base;
- `git show --stat --oneline HEAD` lists exactly the four approved files;
- `git diff-tree --no-commit-id --name-status -r HEAD` lists exactly those four files;
- commit content has no report, Phase 3, Problem Editorial, package, or unrelated changes;
- all pre-existing unstaged/untracked files remain present and unchanged.

If branch creation would lose or alter the staged state, stop and report.

### Gate 3 — Push and integrate safely

Before pushing, re-fetch and verify remote `main` has not moved unexpectedly.

- Push the release branch without force.
- Integrate to `main` only if the P1 commit can be fast-forwarded cleanly onto the verified current `origin/main` and the resulting main history contains only the approved P1 commit on top of the expected base.
- If `origin/main` has advanced, diverged, or requires conflict resolution, STOP after pushing the review branch (if safe) and report that a PR/rebase decision is needed. Do not rebase or resolve conflicts without a separate review.
- Never force-push or overwrite remote history.
- Do not use the stale root checkout for integration.

If repository policy requires a PR, use the normal PR path only if the environment supports it. Do not bypass required review rules. If PR creation/merge is unavailable, stop with the pushed branch and exact next action.

### Gate 4 — Deploy Production

Deploy only after the approved P1 commit is confirmed on `main` and the deployment source/commit is verified.

- Use the project's established Vercel Production deployment workflow.
- Confirm the deployment is Production, successful, and built from the exact P1 commit.
- Confirm the production alias `https://www.aquamind.life` points to the new deployment.
- Do not claim production is updated based solely on a preview deployment or deployment URL.
- If deployment fails or points to another commit, stop and report; do not retry with unrelated changes.

### Gate 5 — Production verification

Verify these seven affected URL forms:

1. `https://www.aquamind.life/posts?search=%7Bsearch_term_string%7D`
2. `https://www.aquamind.life/posts?category=c%C3%A1 c%E1%BA%A3nh`
3. `https://www.aquamind.life/posts?category=thi%E1%BA%BFt b%E1%BB%8B`
4. `https://www.aquamind.life/posts?category=c%C3%A2y thu%E1%BB%B7 sinh`
5. `https://aquamind.life/posts?search=%7Bsearch_term_string%7D`
6. `https://www.aquamind.life/plants/java-moss`
7. `https://www.aquamind.life/corals/acan-lords`

Expected behavior:
- Clean `/posts`: HTTP 200, index/follow, canonical `https://www.aquamind.life/posts`.
- Query-filtered/paginated `/posts` variants: HTTP 200, `noindex, follow`, canonical to clean `/posts`; they must not appear in sitemap.
- Apex query URL: canonical host behavior must end at the expected `www` URL, with the query page remaining noindex and canonical to clean `/posts`.
- `/plants/java-moss`: permanent redirect to `/plants/taxiphyllum-barbieri`, final destination HTTP 200 and self-canonical.
- `/corals/acan-lords`: permanent redirect to `/corals/acan-lord`, final destination HTTP 200 and self-canonical.
- Unknown slugs must continue returning true 404; do not introduce broad fallback redirects.
- Sitemap: expected 589 URLs unless a documented independent change explains otherwise; no query URLs and no redirect-source URLs.
- `robots.txt` remains valid.
- Check final canonical, robots meta/header, redirect chain, status, sitemap inclusion, and relevant HTML evidence.

Record exact timestamps, response codes, final URLs, canonical values, robots directives, sitemap findings, and deployment ID/commit. Do not invent metrics.

### Gate 6 — Update project state

Write the final release report under:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\`

Required files:
1. `GSC_P1_RELEASE_REPORT.md`
2. `production-url-verification.csv`
3. `production-verification.json`
4. `git-release-evidence.md`
5. `deployment-evidence.md`
6. `CHECKPOINT.md`

Update canonical:
`F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`

Only update the relevant dated GSC P1 section; preserve unrelated current-state content and any pre-existing changes. If the file's existing modifications make a safe targeted update uncertain, do not overwrite it; record the proposed update in the release report and stop for review.

## 7. Final outcome classification

Report one of:

- **DEPLOYED & VERIFIED** — exact P1 commit is on production main, Vercel Production success is confirmed, and all production URL checks pass.
- **COMMITTED & PUSHED — NOT DEPLOYED** — commit/remote integration completed but production deploy not completed.
- **PUSHED FOR REVIEW — INTEGRATION BLOCKED** — release branch pushed, but main integration requires PR/review/conflict decision.
- **BLOCKED BEFORE COMMIT** — safety, provenance, or verification gate failed.
- **DEPLOYED — VERIFICATION FAILED/PARTIAL** — production deployment succeeded but one or more expected live checks failed.

Do not describe a partial state as complete.

## 8. Final response

Return:
- final outcome classification;
- commit SHA and exact four-file inventory;
- branch and remote/main integration state;
- fresh test results and any baseline failures;
- Vercel deployment ID, production alias, and source commit;
- seven URL verification results;
- sitemap/robots verification;
- exact canonical report paths;
- any remaining blockers or follow-up actions.

The task is complete only when the evidence supports the stated outcome.
