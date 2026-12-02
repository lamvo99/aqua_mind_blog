# CHECKPOINT — Core Web Vitals Performance

**Task:** `AQUAMIND_CORE_WEB_VITALS_PERFORMANCE_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **COMMITTED + PUSHED · PREVIEW DEPLOYED · PREVIEW LIGHTHOUSE BLOCKED BY VERCEL SSO · PRODUCTION NOT DEPLOYED**  
**Base:** `origin/main` `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Commit:** `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` — `fix: prevent footer layout shift`  
**Preview:** `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app` (GitHub deployment `8090420633`, state `success`)  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-web-vitals-worktree` (clean)  
**Branch:** `feat/core-web-vitals-2026-11-26` → `origin/feat/core-web-vitals-2026-11-26`

---

## 1. Source change

The commit contains exactly one file:

```text
app/layout.tsx
```

```diff
- <main id="main-content" className="flex-1">{children}</main>
+ <main id="main-content" className="flex-1 min-h-[calc(100vh-4rem)]">{children}</main>
```

Commit `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` (parent `2af845c`), 1 file changed, 1 insertion(+), 1 deletion(-). No report, evidence, or unrelated file was staged.

No other source file changed. `tsconfig.json` was restored after a build side effect; `.next-cwv*` experiment builds were removed.

---

## 2. Results

| Route/mode | Before | After |
|---|---|---|
| Home mobile | 81 / LCP 2.998 s / CLS 0.122 / TBT 387 ms | 90.5 / 2.574 s / **0.001** / 298.5 ms |
| Post mobile | 62 / 3.974 s / 0.122 / 839 ms | 81 / 3.058 s / **0** / 598 ms |
| Category mobile | 68 / 4.826 s / 0.088 / 441 ms | 78 / 3.287 s / **0** / 540 ms |
| Search mobile | 57 / 2.187 s / 0.676 / 737 ms | 95 / 2.429 s / **0** / 168 ms |
| Tool mobile | 80 / 3.112 s / 0.122 / 385 ms | 94 / 2.281 s / **0** / 224 ms |
| Posts mobile | 86 / 3.068 s / 0.122 / 211 ms | 88 / 3.337 s / **0** / 217 ms |
| Home desktop | 91 / 0.869 s / 0.132 / 20 ms | 100 / 0.694 s / **0.001** / 37 ms |
| Post desktop | 92 / 0.810 s / 0.131 / 38 ms | 99 / 0.742 s / **0** / 47 ms |
| Category desktop | 98 / 1.089 s / 0.045 / 44 ms | 95 / 1.389 s / **0** / 86 ms |
| Search desktop | 75 / 0.743 s / 0.947 / 15 ms | 99 / 0.898 s / **0** / 26 ms |
| Tool desktop | 100 / 0.544 s / 0 / 24 ms | 100 / 0.636 s / **0** / 38 ms |
| Posts desktop | 95 / 1.035 s / 0.104 / 38 ms | 97 / 1.074 s / **0** / 88 ms |

**Primary validated outcome:** CLS reduced from 0.088–0.947 to **0.000–0.001** across all measured routes. Mobile/desktop Lighthouse scores improved on most routes; LCP and TBT are mixed due to lab variance. No field INP claim.

Search mobile after-state had fewer requests (30 vs 51) and may not have completed the client-side results fetch; the desktop search after-run did load results (51 requests) and measured CLS 0. Search LCP remains the cookie-consent paragraph (residual).

---

## 3. Checks

| Check | Result |
|---|---|
| TypeScript | exit 0 (`evidence/tsc.log`) |
| Lint | exit 0 (`evidence/lint.log`) |
| Production build | exit 0 (`evidence/build-final.log`, `build-desktop-final.log`) |
| Focused SEO tests | 4 files / 32 tests pass (`evidence/focused-seo-tests.log`) |
| Full suite | **650 passed / 5 failed test cases (655 total)** (`evidence/full-tests.log`) |
| Existing `verify:seo` | 6 stale 404 expectations failed; not caused by this change (`evidence/verify-seo.log`) |
| Lighthouse (local build) | 12 routes before, 12+ after; raw JSON in `evidence/` |
| Preview Lighthouse | **Not run — Vercel SSO protection returned 302 on all six routes** (`PREVIEW_VALIDATION.md`) |
| No dependencies added | Lighthouse used ephemerally via `npx` |

**Corrected full-suite accounting** (`evidence/full-tests.log`): `Test Files 5 failed | 52 passed (57)`, `Tests 5 failed | 650 passed (655)`.

- 5 failed test **cases**: `compare` 1, `compatibility` 1, `phase9-ux` 2, `spec10n-integration` 1.
- 1 failed test **file** at import time: `tests/search.test.ts` (`Cannot find package '@/lib/search'`, 0 tests run).
- The earlier "5 failures but 6 items" wording conflated the failed test cases with the failed import suite. Actual counts are above.

The `verify:seo` script expects unknown/draft posts to return 200, while the app now correctly returns 404/noindex; those 6 stale checks are unrelated to the layout class.

**`npm run seo:check`:** not available on this base because the SEO regression monitoring implementation is uncommitted in `tmp/seo-monitoring-worktree` and was not merged. That worktree was left untouched; the equivalent existing SEO tests pass 32/32.

---

## 4. Git / worktree safety

| Location | State |
|---|---|
| Active implementation worktree `tmp/core-impl-worktree` | **74 entries, untouched** |
| SEO monitoring worktree `tmp/seo-monitoring-worktree` | **5 entries, untouched** |
| Wave 1 release worktree `tmp/wave1-release-worktree` | clean |
| Core Web Vitals worktree `tmp/core-web-vitals-worktree` | **clean — commit `5d7ea8f` pushed** |
| Root checkout | 810 before commit task; **817 after this task's report/evidence writes** |

- Commit `5d7ea8f` and push to `origin/feat/core-web-vitals-2026-11-26` only; no merge, no production deploy.
- Preview deployment `8090420633` was created automatically by Vercel for this branch/commit; deployment configuration was not changed.
- No reset, clean, stash, force push or overwrite of user work.
- No Sanity/content/schema/production write.
- No changes to the SEO regression monitoring files or package dependencies.

---

## 5. Evidence

Root: `F:\AquaMind\aqua_mind_blog\report\core-web-vitals-performance-2026-11-26\`

- `BASELINE.md`
- `FINDINGS.md`
- `IMPLEMENTATION_REPORT.md`
- `BEFORE_AFTER.md`
- `PREVIEW_VALIDATION.md`
- `CHECKPOINT.md`
- `before-after-summary.json` / `.csv`
- `evidence/before-*.json`, `evidence/after-*.json`
- `evidence/baseline-summary.json` / `.csv`
- `evidence/build-before.log`, `build-final.log`, `build-desktop-final.log`
- `evidence/tsc.log`, `lint.log`, `focused-seo-tests.log`, `full-tests.log`, `verify-seo.log`
- `evidence/preview-github-deployment.json`, `preview-github-deployment-status.json`, `preview-github-combined-status.json`
- `evidence/preview-headers.txt`, `preview-route-status.txt`
- `evidence/experiments/` — rejected font and image-eager experiments + CDP diagnostic artifacts
- `evidence/server-*.log`

---

## 6. Next safe action

1. **Unblock Preview validation:** provide a Vercel Protection Bypass for Automation secret (`VERCEL_AUTOMATION_BYPASS_SECRET`), or have an authorized person temporarily allow the preview host / provide a logged-in `VERCEL_TOKEN`. Details in `PREVIEW_VALIDATION.md`.
2. Re-run Lighthouse mobile + desktop for Home, Post, Category, Search, Tool, Posts against `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app`, confirm results are fully loaded before measuring, and append to `PREVIEW_VALIDATION.md`.
3. Only then decide on production release; **production deployment is not approved** by this task.
4. Decide separately on the cookie-consent presentation (compact/deferred bar) for search LCP; that requires product/legal approval.
