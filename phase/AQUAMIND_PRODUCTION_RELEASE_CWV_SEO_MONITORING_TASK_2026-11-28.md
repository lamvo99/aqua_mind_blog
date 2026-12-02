# AQUAMIND — Production Release + Core Web Vitals Validation + SEO Regression Monitoring
Date: 2026-11-28
Project: AquaMind Blog (`aquamind.life`)
Repository root: `F:\AquaMind\aqua_mind_blog\`

## User authorization
The user explicitly requests OpenCode to:
1. Merge/push the approved Sanity CDN image fix to `main` and deploy production.
2. Then complete Production Core Web Vitals validation.
3. Then complete SEO regression monitoring and deploy the monitoring implementation to production if it is not already live.

This task covers the full release and verification sequence. Do not ask for another approval for the merge/deploy steps listed here, unless a conflict, unexpected production change, failed safety check, or potentially destructive action is encountered.

## Known project context (verify current state before acting)
- Production baseline previously reported: `2af845c98b610daa340cd02fbb86e0c61db1ed25`.
- Sanity CDN image fix branch: `fix/sanity-image-cdn-2026-11-27`
  - Initial commit: `0b5ede6`
  - Follow-up: `ace3fbb`
  - Latest Preview previously reported: deployment `8105562813`, SHA `ace3fbb`.
  - Preview URL: `https://aqua-mind-blog-93b4kjvu0-xing-zhuang-s-projects.vercel.app`
  - Report: `report/sanity-image-cdn-2026-11-27/IMAGE_OPTIMIZATION_CDN_FIX_REPORT.md`
- CWV fix branch: `feat/core-web-vitals-2026-11-26`
  - Commit previously reported: `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b`
  - Change: add `min-h-[calc(100vh-4rem)]` to `<main>` in `app/layout.tsx` to reduce footer layout shift.
  - Preview Lighthouse had been blocked by Vercel SSO in CLI; no authenticated Preview measurements were completed then.
  - Local before/after Lighthouse CLS was reported as reduced to 0–0.001 across six routes, but this is lab data, not field CWV.
- SEO regression monitoring:
  - Earlier implementation worktree was reported as `tmp/seo-monitoring-worktree`, with 5 uncommitted changes.
  - `npm run seo:check` was not available on the old base commit before the monitoring changes were integrated.
  - Inspect current worktree/branch and report files to identify exact changes; do not assume they are committed or deployed.
- Other worktrees previously noted: active/core implementation 74 entries, release worktree clean, CWV worktree 0 uncommitted at one point. Recheck current status; these may have changed.

## Global safety requirements
1. Start by collecting `git status --short --branch`, `git worktree list`, current branch/head, `git fetch origin`, remote `main` SHA, Vercel production latest deployment/commit, and all relevant branch/worktree statuses.
2. Do not discard, reset, clean, stash-pop over, or overwrite any user work. Do not remove worktrees.
3. Preserve unrelated worktrees, especially the active/core implementation, SEO monitoring, CWV, and release worktrees. Work in the appropriate existing worktree or a new isolated worktree if needed.
4. No force-push, destructive Git command, history rewrite, or unrelated refactor.
5. Do not modify Sanity content, environment variables, Vercel protection/billing, cookie consent/legal copy, or unrelated app features.
6. If `main` has advanced, inspect and integrate safely. If there are conflicts or unexpected commits, stop and report exact conflict/state instead of guessing.
7. Never report a deploy, merge, metric, or smoke-test as complete without actual evidence.
8. Production deployment must use the repository's established Vercel production workflow. Confirm the deployed commit is the intended `main` commit.
9. If any release stage fails, stop at the failure, keep the site in a safe state, and report next action. Use Vercel's normal rollback only if production is broken and rollback is warranted; document exact deployment/commit.

---

# Stage A — Release the Sanity CDN image fix to production

## A1. Inspect and verify branch
- Fetch latest remote state.
- Confirm `fix/sanity-image-cdn-2026-11-27` contains `0b5ede6` and `ace3fbb` (or their equivalent full SHAs).
- Confirm branch/worktree is clean; if not, inspect every change and preserve it.
- Review diff against current `origin/main`; ensure only intended Sanity CDN image changes, tests, and associated report/evidence are included.
- Confirm branch includes the native `<img>` + exact Sanity CDN `srcSet` implementation, required `alt`, responsive descriptor verification, and no unrelated changes.

## A2. Pre-merge checks
Run in the correct branch/worktree:
- focused `sanity-image-loader.test.ts`
- `tsc --noEmit`
- `npm run lint`
- production build (`next build` or the project's established command)
- Full test suite using the documented Windows-safe command if feasible.

Known baseline: 5 existing test failures plus `tests/search.test.ts` import error were reported on base and branch. Do not fix unrelated baseline failures in this release. Confirm no new failures attributable to the image fix.

## A3. Merge and deploy
- Merge `fix/sanity-image-cdn-2026-11-27` into current production `main` using normal merge process, no force push.
- Verify merge commit/diff and push `main` to `origin`.
- Deploy production using established Vercel workflow.
- Wait for deployment Ready and confirm production serves the intended merge commit.
- Record merge SHA, production deployment ID, deployed SHA, canonical production URL, and deployment status.

## A4. Production image smoke test
Use a real browser session:
- `/posts/ph-gh-kh-tds-and-ammonia-explained-simply`
- `/posts`
- `/species`
- `/`
- one category page and one image-heavy detail/list page.

Verify:
- TDS hero and representative Sanity images visibly render.
- Sanity CDN requests return 200 or valid cache status.
- No Sanity image request uses `/_next/image`.
- Zero image 402 responses.
- At least one responsive `srcSet` candidate still has a matching actual image width.
- Hero preload works when intended.
- Local `/logo-3d.png` may still use `/_next/image`; confirm it returns 200/304 and renders.
- No new console errors or broken images.
- Capture route-by-route evidence.

---

# Stage B — Production Core Web Vitals validation

Run only after Stage A production deployment is Ready and image smoke tests pass.

## B1. Validate the deployed CWV fix
- Inspect current `main` and production deployment to determine whether commit `5d7ea8f` / branch `feat/core-web-vitals-2026-11-26` is already included.
- If not included, inspect its diff and merge it safely into `main` as a separate, traceable change. Do not overwrite Stage A or unrelated main changes.
- Run relevant tests, TypeScript, lint, and build.
- Deploy the intended `main` commit if the CWV change was not part of the production release.
- Confirm production DOM includes the expected main min-height class.

## B2. Production lab measurement
Use authenticated browser/Lighthouse where needed; do not rely on CLI that is redirected to Vercel SSO. Use the real production URL, not Preview.

Measure **mobile and desktop** for these six route types (choose representative live URLs and record exact URLs):
1. Home
2. Post detail
3. Category
4. Search (wait for search results to fully load)
5. Tool page
6. Posts listing

For each run, record:
- Lighthouse Performance score
- LCP, CLS, TBT (note TBT is lab proxy, not field INP)
- LCP element
- CLS source/shifted elements
- image loading/preload behavior
- test date/time, device profile, throttling, browser/Lighthouse version where available

Run at least 2 measurements per route/device if practical; report median or clearly explain variability. Do not claim a field CWV pass from Lighthouse alone.

## B3. Production field data
- Check available Google Search Console / CrUX / Vercel Speed Insights field data, if access/integration is already configured.
- Do not invent or infer field values when no data is available.
- If field data is not yet available, state “not available / insufficient data” and give the observation window needed.
- Separate field Core Web Vitals (LCP, INP, CLS) from Lighthouse lab metrics (LCP, CLS, TBT).

## B4. CWV decision
- Compare results with the previously reported local baseline and production measurements where comparable.
- Check especially whether the Sanity native `<img>` implementation changes hero LCP or layout stability.
- Confirm the footer CLS fix remains effective on short and long pages and on search with asynchronously loaded results.
- If regressions appear, diagnose and propose a narrowly scoped fix; do not make broad layout or cookie-consent changes without approval.
- Publish a concise `report/production-cwv-validation-2026-11-28/` report with raw Lighthouse JSON/HTML or equivalent evidence, route matrix, conclusions, limitations, and any follow-up tasks.

---

# Stage C — Complete SEO regression monitoring and production rollout

## C1. Audit existing SEO monitoring work
- Locate `tmp/seo-monitoring-worktree` and its current branch/status.
- Inspect the 5 previously reported uncommitted changes and all related task/report/evidence files.
- Identify exact implementation, tests, workflow schedule/trigger, outputs, and whether it is already present in `main` or production.
- Preserve all uncommitted work. Do not reset or overwrite.
- If the worktree has unrelated changes, isolate only the SEO monitoring files into a clean branch/worktree; do not commit unrelated modifications.

## C2. Validate SEO monitoring implementation
Confirm the monitor covers the intended checks from its existing task/report, including applicable:
- important URL status codes
- canonical URL
- robots/noindex behavior
- sitemap availability and URL correctness
- redirects
- missing/invalid metadata or other checks already specified by the implementation

Do not silently expand the monitor beyond the established scope. Ensure:
- expected 404/noindex behavior for unknown or draft posts is treated correctly (older `verify:seo` had stale assertions expecting 200; update only if this is part of the monitoring task and behavior is confirmed).
- no secrets, tokens, or sensitive deployment data are logged.
- failure output is actionable and identifies the failing URL/check.
- workflow uses appropriate permissions, secrets, schedule, and failure behavior; do not add unnecessary credentials.
- monitoring script and workflow can run locally/CI as intended.

Run:
- SEO focused tests
- `npm run seo:check` (or the exact script introduced by the implementation; verify package scripts)
- relevant TypeScript/lint/build
- validate workflow syntax and dry-run/local checks where supported.

## C3. Commit, merge, push, deploy
- If SEO monitoring is not in `main`, commit only audited SEO monitoring files with a clear message.
- Merge into `main` after Stage A and Stage B release state is stable, unless dependencies require a different order; keep changes traceable.
- Push `main` normally, no force.
- Deploy production if the monitor requires application code/config to be deployed. If it is CI-only, ensure the workflow is active on the default branch and record the first successful run; do not claim a Vercel deploy is required if it is not.
- Confirm the scheduled/triggered workflow is enabled and run it once against production. Record the run URL/status and output.
- If workflow scheduling is unavailable or needs GitHub settings/manual enablement, state exactly what remains and do not claim monitoring is active.

## C4. SEO production validation
- Run the monitor against production after deployment.
- Verify expected known-good URLs pass and intentionally invalid/unknown/draft URLs follow expected status/noindex behavior.
- Confirm sitemap and robots endpoints return expected results.
- Check that no new false positives are caused by redirects or cache behavior.
- Save results in `report/seo-regression-monitoring-production-2026-11-28/`.

---

# Final report required
Provide one consolidated report with:

## Release
- Stage A merge SHA/method
- Stage A production deployment ID, deployed SHA, URL, status
- Stage A image smoke-test matrix: route, Sanity image status, 402 count, Sanity `/_next/image` count, visible/broken images

## Core Web Vitals
- Whether CWV commit was already included or separately merged/deployed
- Mobile/desktop route matrix for all six route types
- Lighthouse metrics: Performance, LCP, CLS, TBT, LCP element, CLS cause
- Field CWV availability and actual values if present; otherwise explicitly unavailable
- Conclusion: pass / partial / regression, with evidence and limitations

## SEO monitoring
- Commit/merge SHA if applicable
- Workflow name, trigger/schedule, latest run URL and status
- Production URLs/checks tested and results
- Known false positives or outstanding setup

## Safety and state
- Confirmation unrelated worktrees were untouched
- Confirmation no force-push/destructive operations occurred
- Any remaining issues, exact next steps, and whether production is healthy

Do not begin unrelated content strategy, article writing, or feature development in this task.
