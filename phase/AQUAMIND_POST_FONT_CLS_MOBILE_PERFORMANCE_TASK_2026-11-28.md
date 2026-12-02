# AQUAMIND — Post Font CLS Fix + Mobile Performance Profiling
Date: 2026-11-28
Project: AquaMind Blog (`aquamind.life`)
Repository root: `F:\\AquaMind\\aqua_mind_blog\\`

## Objective
Resolve intermittent post-page font-swap CLS and investigate the worst mobile performance bottlenecks, prioritizing `/posts`. Validate in Preview with repeatable measurements. Also complete the pending first end-to-end SEO production-smoke workflow run if GitHub auth is available.

Diagnosis-first and narrowly scoped. No broad redesign or unrelated optimization.

## Baseline (from latest release report; verify before testing)
Production main: `7febefb79865ab9a6e3d8de76e732a143fc11ec4`

Mobile Lighthouse 12.8.2 reported:
- Home: score 71, LCP 2,568 ms, CLS 0, TBT 960 ms
- Post: score 58, LCP 3,927 ms, CLS median 0; 2/5 runs 0.145, TBT 1,179 ms
- Category: score 61, LCP 4,110 ms, CLS 0, TBT 1,021 ms
- Search: score 67, LCP 2,941 ms, CLS 0, TBT 1,688 ms
- Tool: score 72, LCP 2,322 ms, CLS 0, TBT 1,406 ms
- Posts: score 43, LCP 5,363 ms, CLS 0, TBT 1,969 ms

Desktop reported good overall. Footer CLS fix is deployed, with 0 footer shifts reported. Intermittent post CLS cause: Lighthouse “Web font loaded”, affected node `p.text-lg` (article excerpt), 2/5 mobile runs. Search LCP element was cookie-consent text. TBT is a lab metric, not INP. No field CWV data available in latest report.

Sanity CDN image fix is live. Preserve direct Sanity CDN URLs and exact-width `srcSet`; never route Sanity images back through `/_next/image`.

## Authorization and scope
User asks to address:
1. Post-page font-swap CLS.
2. Mobile LCP/TBT profiling, starting with `/posts`.
3. Search LCP caused by cookie consent — investigate and propose safe options, but legal copy, consent behavior, or significant product/UI changes require separate approval.
4. Verify pending end-to-end SEO production-smoke run if authorized GitHub access is available.

**Do not merge or deploy production changes in this task.** Create/validate Preview and report for review.

## Safety
1. Start with `git status --short --branch`, `git worktree list`, fetch latest, inspect `origin/main`, production deployment, and relevant reports.
2. Preserve all user changes/worktrees. No reset, clean, delete, or overwrite.
3. Work in an isolated feature branch/worktree based on current production `main`. Do not alter active/core implementation, SEO, CWV, or release worktrees.
4. No force-push, history rewrite, destructive Git command, unrelated refactor, or dependency addition.
5. Do not change Sanity content/schema, env vars, Vercel protection/billing, consent/legal copy, or consent behavior without approval.
6. If state/conflicts are unexpected, stop and report.
7. Never claim metrics/tests without saved evidence.

## Stage 0 — Baseline and reproduction
- Confirm production commit/deployment; update baseline if different.
- Inspect:
  - `report/production-cwv-validation-2026-11-28/PRODUCTION_CWV_VALIDATION_REPORT.md`
  - `report/production-release-2026-11-28/FINAL_RELEASE_REPORT.md`
  - SEO production report and evidence.
- Record exact URLs for `/posts`, representative TDS post (`ph-gh-kh-tds-and-ammonia-explained-simply`), search, category.
- Run mobile Lighthouse at least 5 times each on `/posts` and the representative post with consistent device/throttling/browser/version.
- Capture Lighthouse JSON/HTML, trace, screenshots, LCP element, CLS source, long tasks, date/time and exact URL.
- Establish reproducibility; one clean run is not proof.

## Stage 1 — Post font-swap CLS
### Investigate
Audit font imports/definitions, CSS usage, preloads, network waterfall:
- Which fonts download on post page?
- Is Playfair or another unused font loaded?
- Does `p.text-lg` switch after first paint?
- Are fallback and final font metrics significantly different?
- Are preload links missing, duplicated, or incorrectly prioritized?

### Implement only evidence-backed option
Possible narrow fixes:
- Remove truly unused font import/preload if confirmed.
- Test `font-display: optional` for the specific font if acceptable.
- Use metric-compatible fallback (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) only when measured and consistent with project conventions.
- Adjust preload only if needed above the fold and proven beneficial.
Keep typography visually close; no global redesign.

### Acceptance
- At least 5 repeat mobile Lighthouse runs after change.
- No font-related CLS in trace; target CLS <= 0.02 each run (prefer 0).
- Confirm excerpt `p.text-lg` no longer shifts due to font swap.
- Compare visual rendering; avoid mismatch/clipping.
- Add focused regression test if deterministic behavior can be tested.
- If a safe fix requires design approval, present options and stop before broad typography changes.

## Stage 2 — `/posts` mobile LCP/TBT
### Diagnose first
Use existing Lighthouse trace, Performance panel, Coverage and bundle analysis; no new dependency without approval. Identify:
- Actual LCP element and critical request chain.
- Main-thread long tasks responsible for TBT.
- Hydration/client JS cost.
- Render-blocking CSS/font/script.
- Image dimensions, priority, responsive candidate and cache behavior.
- Client fetching/layout delays.

Preserve Sanity CDN direct URLs and exact `srcSet`. Do not optimize from score alone.

### Implement
- Make only the smallest evidence-backed change(s) improving `/posts` mobile.
- Prefer removing unnecessary client work, deferring noncritical work, or correcting image loading only when trace proves the cause.
- No dependency addition, content strategy changes, article edits, or unrelated layout changes.
- Do not modify consent UI in this stage.

### Acceptance
- At least 5 mobile Lighthouse runs before and after with same settings.
- Report median and range for Performance, LCP, CLS, TBT.
- Improve median LCP and TBT without CLS regression or material desktop regression.
- If improvement is unclear or variance dominates, revert experimental code in the feature branch only (keep evidence) and report diagnosis rather than shipping ineffective code.
- Re-test post, home, category and search for shared-component regressions.

## Stage 3 — Search consent LCP (investigation only)
- Confirm from trace whether cookie-consent text is still search LCP.
- Identify why it is largest/slowest and whether it competes with main content.
- Explore non-invasive CSS/layout options that preserve visibility, accessibility, timing and behavior.
- Do not hide, delay, materially shrink, rewrite, or alter consent behavior/copy without explicit approval.
- If meaningful improvement requires product/legal decision, document options, screenshots and impact; request approval, do not implement.

## Stage 4 — SEO monitoring end-to-end run
Known prior state:
- `SEO regression` workflow exists; fast job succeeded.
- `production-smoke` skipped on push; intended for schedule or `workflow_dispatch`.
- Local equivalent passed 84/84, sitemap 589 URLs, internal links 96/96.
- GitHub `workflow_dispatch` was not run due missing auth; scheduled first production smoke was pending.

Actions:
1. Check recent GitHub Actions runs and workflow state.
2. If scheduled smoke ran, inspect result and save run URL/log summary.
3. If not, and authorized GitHub auth exists, trigger `workflow_dispatch` and verify production-smoke success.
4. Do not request or expose tokens in chat. If auth unavailable, provide exact manual UI steps.
5. Do not modify workflow/secrets without a concrete failure.
6. Monitoring is “active end-to-end” only after a successful production-smoke run, not merely local tests.

## Stage 5 — Preview validation
- Push isolated feature branch normally and obtain Preview.
- Use authenticated browser if Vercel protection blocks CLI Lighthouse.
- Verify post font CLS criteria and `/posts` mobile LCP/TBT improvement.
- Search consent behavior unchanged.
- Sanity images still direct from `cdn.sanity.io`, no 402 and no Sanity `/_next/image`.
- Regression-check home/category/post/search.
- Run focused tests, TypeScript, lint, build.
- Full suite may retain baseline 5 failures + `tests/search.test.ts` import error; compare to baseline.
- Save evidence and before/after metrics.

## Deliverables
Create:
`report/post-font-cls-mobile-performance-2026-11-28/POST_FONT_CLS_MOBILE_PERFORMANCE_REPORT.md`
and `evidence/` with Lighthouse JSON/HTML, traces, screenshots, test logs and metric summary.

Final report:
1. Baseline and reproduction.
2. Font audit and exact fix, or reason no safe code change.
3. Before/after mobile Lighthouse median + range for post and `/posts` (Performance, LCP, CLS, TBT).
4. `/posts` LCP element and main-thread bottleneck.
5. Search consent findings and whether product/legal approval is needed.
6. SEO workflow production-smoke status/URL or exact manual step.
7. Tests, tsc, lint, build; distinguish baseline failures.
8. Preview URL/deployment/commit.
9. Recommendation: ready for review / needs product approval / no measurable improvement.
10. Confirm no production merge/deploy and unrelated worktrees untouched.

## Stop conditions
Stop/report if repo/worktree state is unexpected or user changes at risk; fix requires consent/legal change; broad redesign/dependency is needed; Preview cannot be measured reliably; or production/monitoring state differs materially.

No production merge or deployment in this task.
