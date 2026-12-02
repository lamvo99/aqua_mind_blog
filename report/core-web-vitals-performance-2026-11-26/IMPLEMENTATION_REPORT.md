# IMPLEMENTATION REPORT — Core Web Vitals

**Task:** `AQUAMIND_CORE_WEB_VITALS_PERFORMANCE_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **COMMITTED + PUSHED — PREVIEW DEPLOYED; PREVIEW LIGHTHOUSE BLOCKED BY VERCEL SSO; PRODUCTION NOT DEPLOYED**  
**Commit:** `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` — `fix: prevent footer layout shift`  
**Branch:** `feat/core-web-vitals-2026-11-26` → `origin/feat/core-web-vitals-2026-11-26`

---

## 1. Change applied

**File:** `app/layout.tsx`  
**Change:** one class on the shared `<main>` shell.

```diff
- <main id="main-content" className="flex-1">{children}</main>
+ <main id="main-content" className="flex-1 min-h-[calc(100vh-4rem)]">{children}</main>
```

**Purpose:** reserve at least the viewport height (minus the 4rem navbar) for streamed page content so the immediately-rendered footer starts below the fold and does not shift when content arrives.

**Evidence:** `FINDINGS.md` P0/P1, `BASELINE.md`, `evidence/experiments/` CDP diagnostic traces and Lighthouse `layout-shifts`.

**Risk:** low. Short pages now have a minimum main height, so a small scroll may be required to reach the footer. No content, metadata, canonical, robots, sitemap, route behavior or Sanity data changed.

---

## 2. Experiments tested and reverted

| Experiment | Result | Decision |
|---|---|---|
| `Inter({ display: "optional" })` | Did not remove footer CLS; small/noisy LCP/TBT changes | Reverted |
| First listing image eager + `priority`/preload | Mobile TBT/LCP regressed in experiment runs | Reverted |
| Main min-height shell | CLS 0.000–0.001 across measured routes; mobile scores improved | **Kept** |

The experiments are preserved under `evidence/experiments/` with their build logs and Lighthouse JSON.

---

## 3. Scope discipline

- No changes to the SEO regression monitoring files:
  - `package.json`
  - `.github/workflows/seo-regression.yml`
  - `scripts/seo/check-internal-links.mjs`
  - `scripts/seo/production-smoke.mjs`
  - `tests/seo-regression.test.ts`
- No dependency added. Lighthouse was invoked ephemerally via `npx`; it was not added to `package.json` or `package-lock.json`.
- No Sanity writes, content edits, article text changes, taxonomy changes, redirect changes or production deployment.
- No broad refactor; the committed candidate is a one-line layout class.

---

## 4. Verification

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit --incremental false` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Production build | `npx next build` (`NEXT_DIST_DIR=.next-cwv-final`) | exit 0 |
| Focused SEO tests | `npx vitest run tests/sitemap.test.ts tests/canonical-host.test.ts tests/gsc-p1-redirects.test.ts tests/wave1-redirects.test.ts` | 4 files / 32 tests pass |
| Full suite | `npm test -- --maxWorkers=2` | **650 passed / 5 failed test cases (655 total)**; 5 failed files |
| Existing rendered SEO smoke | `SEO_BASE_URL=http://localhost:3106 npm run verify:seo` | 6 stale 404 expectations failed; 0 CWV-related failures |

**Corrected baseline-failure accounting** (`evidence/full-tests.log`): `Test Files 5 failed | 52 passed (57)`, `Tests 5 failed | 650 passed (655)`.

- 5 failed test cases: `compare` 1, `compatibility` 1, `phase9-ux` 2, `spec10n-integration` 1.
- 1 failed file at import: `tests/search.test.ts` (`Cannot find package '@/lib/search'`, 0 tests).
- None are related to `app/layout.tsx`.

The existing `verify:seo` script expects unknown/draft posts to return 200, but the current app correctly returns 404/noindex; those 6 stale checks are not caused by the layout change.

**`npm run seo:check` note:** that script is not defined on `main`/this worktree because the SEO regression monitoring implementation is uncommitted in `tmp/seo-monitoring-worktree` and was not merged. That worktree was left untouched. The equivalent existing SEO tests were run instead (32/32).

---

## 5. Files changed

| File | Status |
|---|---|
| `app/layout.tsx` | Committed — one class (`5d7ea8f`) |
| `tsconfig.json` | Restored after build side effect; clean |
| `.next-cwv*` | Experiment build output removed; not committed |

No other source file is modified; the worktree is clean after the commit.

---

## 6. Commit, push and Preview

| Item | Value |
|---|---|
| Commit | `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` |
| Parent | `2af845c98b610daa340cd02fbb86e0c61db1ed25` |
| Staged | `app/layout.tsx` only |
| Push | `origin/feat/core-web-vitals-2026-11-26` (new branch, no force) |
| Vercel deployment | `8090420633`, environment `Preview`, SHA `5d7ea8f`, state `success` |
| Preview URL | `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app` |
| Preview Lighthouse | **Blocked** — Vercel SSO returns 302 on all six routes; no bypass token available |
| Production | **Not deployed** (still `2af845c`) |

Full detail: `PREVIEW_VALIDATION.md`.
