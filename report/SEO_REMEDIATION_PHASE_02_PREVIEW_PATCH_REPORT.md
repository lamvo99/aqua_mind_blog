# AQUAMIND — SEO REMEDIATION PHASE 02
## Pre-Preview Patch — Report

**Status:** COMPLETE — patch applied on top of the approved Phase 02 implementation, verified locally. Not committed, not deployed.
**Date:** 2026-11-15
**Baseline HEAD:** `bff3584fecd7c6ddd118adacefff618ba2fbc3e8`
**Worktree:** `tmp/core-impl-worktree`
**Pre-patch state:** 44 modified + 7 untracked (Phase 02, preserved)
**Post-patch state:** 45 modified + 8 untracked

---

## 1. SPEC results

| SPEC | Result | Summary |
|---|---|---|
| SPEC-00 Safety | **PASS** | HEAD unchanged, existing 44+7 preserved, no reset/checkout/stash |
| SPEC-01 CR-02 invalid sitemap slug | **PASS** | `isValidSlugValue()` applied to post URLs; malformed doc excluded; sitemap 579 → 578 |
| SPEC-02 CR-03/CR-04 pagination metadata | **PASS** | One shared parser; page 99 no longer titled "Page 99"; policy unchanged for pages 2–4 |
| SPEC-03 CR-06 route-level tests | **PASS** | 11 new route tests (metadata + not-found flow) + rendered-HTML verification script |
| SPEC-04 CR-07 title tests | **PASS** | Broad source scan removed; rendered `<title>` asserted for 7 routes (brand exactly once) |
| SPEC-05 CR-08 BOM | **PASS** | BOM removed, content/line endings preserved |
| CR-12 (optional) | **DONE** | Homepage brand aligned to the AquaMind Blog suffix |
| CR-09 factory refactor | **NOT DONE** | Explicitly excluded by the brief |

---

## 2. Changes made in this patch

| File | Type | Change |
|---|---|---|
| `app/sitemap.ts` | modified | Import `isValidSlugValue`; skip post documents whose slug is not URL-safe before emitting a URL |
| `app/posts/page.tsx` | modified | Replace local `requestedPage` with shared `parseRequestedPage`; fetch posts in metadata to detect out-of-range; out-of-range returns neutral title + `noindex` + canonical `/posts` |
| `lib/pagination.ts` | modified (untracked from Phase 02) | Add `parseRequestedPage`; `parsePageParam` now delegates to it |
| `app/posts/PostsPageClient.tsx` | modified | Remove UTF-8 BOM (content and CRLF preserved) |
| `app/page.tsx` | modified | Homepage absolute title aligned to the AquaMind Blog suffix |
| `package.json` | modified | Add `verify:seo` script (no dependency change) |
| `tests/sitemap.test.ts` | modified | +2 tests: invalid post slug excluded; all emitted URLs absolute/no-space |
| `tests/pagination.test.ts` | modified (untracked) | +4 tests for `parseRequestedPage` and parser consistency |
| `tests/seo-routes.test.ts` | **new** | 11 route-level tests for post + listing metadata and not-found flow |
| `tests/seo-titles.test.ts` | **deleted** | Broad source-wide string scan (replaced by rendered assertions) |
| `scripts/verify-rendered-seo.cjs` | **new** | 43 rendered checks against a running production build (titles, robots, canonicals, 404 cards, sitemap validity) |

No other files were touched. No Sanity writes, no content changes, no `app/loading.tsx` changes, no `/studio` changes.

---

## 3. Before / after

### 3.1 Sitemap (CR-02)

| Metric | Before patch | After patch |
|---|---:|---:|
| Sitemap URLs | 579 | **578** |
| Post detail URLs | 36 | **35** |
| URLs containing whitespace | 1 | **0** |
| Invalid `<loc>` format | 1 | **0** |
| Duplicates | 0 | 0 |
| URLs with `lastmod` | 523 | 522 |
| Learn URLs | 5 | 5 |

**Excluded document:** `_id 29185395-aafd-44b6-bb37-3f489d604a56` — *"The Neocaridina Shrimp Reproduction Cycle: Every Stage Explained"* — published slug `Slug neocaridina-shrimp-reproduction-cycle` (literal space + "Slug " prefix). Sanity data was **not** modified; the document remains published but no longer produces an invalid sitemap entry.

The other Neocaridina post (`how-to-set-up-a-neocaridina-shrimp-tank`) remains in the sitemap (valid slug).

### 3.2 Pagination metadata (CR-03 / CR-04)

| URL | Before patch | After patch |
|---|---|---|
| `/posts?page=2` | title `All Articles — Page 2`, `noindex, follow`, canonical `/posts` | unchanged (policy preserved) |
| `/posts?page=4` | title `All Articles — Page 4`, `noindex, follow`, canonical `/posts` | unchanged |
| `/posts?page=99` | title **`All Articles — Page 99`** on a 404 body | title **`All Articles`** (no number), `noindex, follow`, canonical `/posts`, 404 body |
| `/posts` | `index, follow`, canonical `/posts` | unchanged |

Implementation: `parseRequestedPage()` is the single source of truth for the requested value; `parsePageParam()` builds range handling on top of it; `generateMetadata` uses the same function plus `totalPages` from `getAllPosts()` to decide out-of-range.

### 3.3 Titles (CR-12)

| Route | Before patch | After patch |
|---|---|---|
| `/` | `Aquascaping Blog & Beginner Aquarium Guides` + AquaMind suffix | `Aquascaping Blog & Beginner Aquarium Guides` + AquaMind Blog suffix |
| `/wiki`, `/tools`, `/finder`, `/learn`, `/category/*`, `/setup-planner` | single brand (from Phase 02) | unchanged; asserted by rendered checks |

### 3.4 BOM (CR-08)

`app/posts/PostsPageClient.tsx` no longer starts with `EF BB BF`; the diff is now limited to the `POSTS_PER_PAGE` import/constant. CRLF count unchanged (344).

---

## 4. Verification

### 4.1 Commands and results

```
npx vitest run tests/sitemap.test.ts tests/pagination.test.ts tests/seo-routes.test.ts \
  tests/slug-validation.test.ts tests/post-metadata.test.ts
   → 5 files, 41 tests, all pass

npx tsc --noEmit --incremental false   → exit 0 (no errors)
npm run lint                           → exit 0 (no diagnostics)
npm run build                          → exit 0 (production build)

npx vitest run                         → 487 tests: 482 pass, 5 fail + 1 suite fail
node scripts/verify-rendered-seo.cjs   → ALL CHECKS PASSED (43 checks)
```

### 4.2 Test counts

| Metric | Phase 02 | Patch | Delta |
|---|---:|---:|---:|
| Test files | 38 | 38 | 0 (one removed, one added) |
| Tests | 472 | **487** | **+15** |
| Passed | 467 | 482 | +15 |
| Failed | 5 | 5 | 0 |
| Suite failures | 1 (`search.test.ts`) | 1 | 0 |

New/changed coverage:

- `tests/seo-routes.test.ts` (11): valid post metadata/canonical; unknown post `noindex` + canonical `/posts`; draft-only post same; unknown post triggers `notFound()`; valid post does not; pages 1/2/99 metadata; page 99 not-found; invalid page values do not trigger not-found.
- `tests/sitemap.test.ts` (+2): invalid post slug excluded and no whitespace URLs; every emitted URL absolute `https://www.aquamind.life…`.
- `tests/pagination.test.ts` (+4): `parseRequestedPage` accepts positive integers, rejects missing/array/zero/negative/decimal/non-numeric/unsafe; consistency with `parsePageParam`.
- `tests/seo-titles.test.ts` removed (broad scan) — replaced by rendered title assertions in `scripts/verify-rendered-seo.cjs`.

### 4.3 Failure parity with baseline

The 5 failing tests and the 1 failing suite are **byte-identical** to the Phase 02 baseline:

- `tests/compare.test.ts` — covers all four database types
- `tests/compatibility.test.ts` — known compatible pair
- `tests/phase9-ux.test.ts` — each category has a count; all databaseNav hrefs
- `tests/spec10n-integration.test.ts` — compatibility-checker query
- `tests/search.test.ts` — suite fails to resolve the `@/lib/search` module

No test was skipped, deleted for convenience, or weakened.

### 4.4 Rendered checks (`scripts/verify-rendered-seo.cjs`)

| Group | Checks |
|---|---|
| Titles (7 routes: `/`, `/wiki`, `/tools`, `/finder`, `/learn`, `/category/beginner-guides`, `/setup-planner`) | status 200, brand exactly once, brand suffix |
| Metadata (5 cases) | status, robots, canonical; no article cards on 404 cases |
| Page 99 | title contains no page number |
| Sitemap | has URLs, all `<loc>` absolute https without whitespace, 5 Learn URLs |

Result: **ALL CHECKS PASSED**.

---

## 5. Remaining issues / deferred

| Item | Status | Note |
|---|---|---|
| CR-01 — 200 status for missing posts | Open (accepted deviation) | Requires `app/loading.tsx` refactor; forbidden in this phase |
| CR-05 — canonical of page ≥2 to `/posts` | Open (policy) | Revisit with GSC data |
| CR-09 — slug rule duplication | Deferred | Explicitly excluded from this patch |
| CR-10 — existing malformed slug | Blocked on editorial approval | The URL now renders a 404 and is no longer in the sitemap; data still contains the invalid value |
| CR-11 — `defined(publishedAt)` requirement | Accepted | 0 documents affected |
| CR-14 — `_updatedAt` semantics | Accepted | Real timestamps |
| CR-15 — SEO fallback not exercised by live data | Accepted | Unit-tested |
| CR-16 — sitemap mock ignores `$types` | Open (low) | Not addressed |
| `/studio` auth, `/wiki` SSR, GSC inspection | Deferred | Out of scope |

---

## 6. Compliance

- **Sanity:** no writes, no publish/unpublish, no slug edit.
- **Database V1:** untouched.
- **Content:** no article or image change.
- **`app/loading.tsx`:** unchanged.
- **`/studio` / `proxy.ts`:** unchanged.
- **Deployment:** none.
- **Git:** no commit, no push, no reset/checkout/stash. HEAD remains `bff3584`.
- **Existing Phase 02 work:** preserved (44 modified + 7 untracked at start; the patch only adds/modifies the files listed in §2).

---

## 7. Evidence index

| Artifact | Content |
|---|---|
| `tmp/patch-targeted-tests.out.txt` | 5 files / 41 tests pass |
| `tmp/patch-tests-final.out.txt` | Full suite: 487 tests, 5 pre-existing failures |
| `tmp/patch-tsc-final.out.txt` | TypeScript clean |
| `tmp/patch-lint-final.out.txt` | ESLint clean |
| `tmp/patch-build.out.txt` | Production build success |
| `tmp/patch-rendered-seo2.out.txt` | 43 rendered checks, all pass |
| `tmp/patch-sitemap-check.py` | 578 URLs, 0 whitespace, 35 posts, 5 Learn, 522 lastmod |

*Patch complete. Awaiting preview-deployment approval.*
