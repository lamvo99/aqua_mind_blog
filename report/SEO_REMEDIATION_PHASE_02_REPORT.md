# AQUAMIND — SEO REMEDIATION PHASE 02
## Controlled Technical Fixes — Report

**Status:** COMPLETE (SPEC-00 → SPEC-09), with one documented deviation on HTTP status.
**Date:** 2026-11-15
**Baseline:** `bff3584fecd7c6ddd118adacefff618ba2fbc3e8`
**Implementation worktree:** `tmp/core-impl-worktree` (clean checkout at baseline)
**Deployment:** none. Production remains `5e7k5CkmqVY32aWBGTXf6dHbghT4` (unverified this phase).
**Commit/push:** none.

---

## 1. Outcome summary

| Item | Before | After | Status |
|---|---|---|---|
| Unknown post slug | 200, `index, follow`, canonical → homepage, "Article not found" title | 200 (Next streaming), **404 UI**, **`noindex, follow`**, canonical `/posts`, 0 article links | **FIXED (SEO intent)**; HTTP 404 blocked by framework streaming |
| Draft-only post slug (8 posts) | Same as unknown | Same 404 UI + `noindex, follow` | **FIXED (SEO intent)**; Sanity untouched |
| Learn paths in sitemap | 1 of 5 (`/learn` only) | **5 of 5** | FIXED |
| Sitemap `lastmod` | 106 URLs stamped at generation time | 523 real timestamps (max `2026-11-15T03:04:09Z`), 56 omitted, 0 invalid, 0 duplicates | FIXED |
| Pagination | `?page=99` → 200, `index`, self-canonical, full listing (1,920 words) | `?page=99` → 200, `noindex`, canonical `/posts`, 404 UI, 0 listing; valid pages 2–4 → `noindex`, canonical `/posts` | FIXED (policy documented) |
| Post SEO metadata | `seo.metaDescription` ignored (excerpt used) | Authored `seo.metaTitle` / `seo.metaDescription` / `seo.ogImage` honored with fallbacks | FIXED |
| Duplicate brand in titles | 11 route families, e.g. `… — AquaMind \| AquaMind Blog` | Single brand suffix everywhere; homepage keeps an explicit one-time brand | FIXED |
| Malformed slug (published) | `Slug neocaridina-…` in sitemap with a space | Unchanged (Sanity data frozen); authoring validation now prevents new cases | PARTIAL — deferred, needs editorial approval |

**Build:** success. **TypeScript:** 0 errors. **ESLint:** 0 errors. **Tests:** 472 run, 467 pass, 5 pre-existing failures unchanged, 1 pre-existing suite-load failure unchanged.

---

## 2. SPEC-by-SPEC result

| SPEC | Result | Notes |
|---|---|---|
| SPEC-00 Baseline & safety | **PASS** | HEAD `bff3584`, clean worktree, versions recorded, baseline tests/lint/tsc captured |
| SPEC-01 Unknown post status | **PASS with documented deviation** | Missing slugs now render the 404 UI with `noindex` and no homepage/self canonical. True 404 is impossible while `app/loading.tsx` streams (Next documented behavior), and §2.5 forbids changing that boundary. User approved the deviation. |
| SPEC-02 Learn sitemap type | **PASS** | Query changed to `collection`; 4 paths added; regression test fails if it regresses to `learn` |
| SPEC-03 Sitemap `lastmod` | **PASS** | `_updatedAt` → `publishedAt` → omit; no generation timestamps |
| SPEC-04 Pagination policy | **PASS** | Policy documented + enforced server-side; out-of-range renders 404 UI with `noindex` |
| SPEC-05 Post SEO metadata | **PASS** | `resolvePostSeo` helper + tests; OG/Twitter aligned |
| SPEC-06 Duplicate brand titles | **PASS** | 63 title strings normalized across 27 files; regression test scans `app/` |
| SPEC-07 Malformed slug guard | **PASS (guard) / BLOCKED (existing record)** | Validation added to all 12 slug fields; existing document intentionally unchanged |
| SPEC-08 Integrated regression | **PASS** | See §5–§7 |
| SPEC-09 Reports & checkpoint | **PASS** | This report + checkpoint + current state |

No SPEC was skipped or reordered.

---

## 3. SPEC-01 deviation (HTTP status)

**Finding:** every dynamic detail route returns `200` for `notFound()` because the app streams through the root `app/loading.tsx` boundary.

**Evidence:**
- `notFound()` in `generateMetadata`: still 200.
- `export const dynamic = "force-dynamic"`: still 200 (`Cache-Control: private, no-cache…`).
- Removing `app/loading.tsx`: 200 disappears but the production build fails prerendering `/tools/aquarium-calculator`.
- Next.js documentation: "Before streaming starts, Next.js returns a 404 status code. After streaming starts, the status code remains 200 and the not-found UI renders in the response. Next.js injects a `<meta name="robots" content="noindex">`."

**Resolution (user-approved):** keep the streaming boundary (per §2.5) and make the missing-post response non-indexable and non-canonical. Implementation detail: metadata must **resolve** (not throw) for the robots/canonical to survive; throwing `notFound()` inside `generateMetadata` discards the robots directive (verified: `index, follow` returned).

**Verified result (Playwright, final DOM):**

| URL | HTTP | Final DOM robots | Canonical | Rendered |
|---|---:|---|---|---|
| `/posts/zz-unknown-phase02` | 200 | `noindex, follow` | `/posts` | 404 UI, 0 article links |
| `/posts/nano-iwagumi-aquascape` (draft) | 200 | `noindex, follow` | `/posts` | 404 UI, 0 article links |
| `/posts?page=99` | 200 | `noindex` | `/posts` | 404 UI, 0 article links |

**Residual risk:** non-JS crawlers see a 200 shell. Because it contains no article content and declares `noindex` after rendering, indexing risk is low; this is the framework's documented trade-off.

---

## 4. Changed files and rationale

### 4.1 Application code (43 files)

| File | Change | Why |
|---|---|---|
| `app/posts/[slug]/page.tsx` | Missing post returns explicit metadata (`noindex`, canonical `/posts`, "Article not found"); page still calls `notFound()`; authored SEO used | SPEC-01 + SPEC-05 |
| `lib/posts.ts` | `getPostBySlug` adds `defined(publishedAt)` and selects `seo` | SPEC-01 (public-only) + SPEC-05 |
| `lib/seo/post-metadata.ts` *(new)* | `resolvePostSeo` pure helper | Testable SEO fallback logic |
| `app/sitemap.ts` | `learn` → `collection`; `_updatedAt` lastmod; omit unknown timestamps; static rows lose synthetic dates | SPEC-02 + SPEC-03 |
| `app/posts/page.tsx` | Server-side page validation, 404 for out-of-range, `noindex` + canonical policy | SPEC-04 |
| `app/posts/PostsPageClient.tsx` | Imports shared `POSTS_PER_PAGE` | SPEC-04 |
| `lib/pagination.ts` *(new)* | `POSTS_PER_PAGE`, `parsePageParam` | SPEC-04 |
| `lib/slug.ts` *(new)* | `SLUG_PATTERN`, `isValidSlugValue`, `suggestSlug` | SPEC-07 |
| 26 × `app/**/page.tsx` | Removed hardcoded `— AquaMind` suffix from titles/OG/Twitter (includes an explicit single-brand homepage title) | SPEC-06 |
| 12 × `sanity/schemaTypes/*.ts` | Slug validation via `Rule.custom` | SPEC-07 |

### 4.2 Tests (5 files)

| File | Coverage |
|---|---|
| `tests/sitemap.test.ts` *(rewritten)* | Query-aware mock, collection paths, `lastmod` precedence/omission, robots |
| `tests/pagination.test.ts` *(new)* | Missing/valid/last/out-of-range/zero/negative/decimal/non-numeric/repeated/huge |
| `tests/slug-validation.test.ts` *(new)* | Valid, malformed, whitespace, uppercase, unsafe characters, suggestions |
| `tests/post-metadata.test.ts` *(new)* | Authored vs fallback vs blank vs image preference vs null |
| `tests/seo-titles.test.ts` *(new)* | Scans `app/` for `— AquaMind`; asserts root template |

### 4.3 Diff size

44 modified files + 7 new files, `+289 / −117` in modified files.

---

## 5. Commands and results

```
# baseline
npx vitest run                        → 451 tests, 446 pass, 5 fail + 1 suite load fail
npx tsc --noEmit --incremental false  → exit 0
npm run lint                          → exit 0

# final
npm run build                         → exit 0 (production build)
npx tsc --noEmit --incremental false  → exit 0
npm run lint                          → exit 0
npx vitest run                        → 472 tests, 467 pass, 5 fail + 1 suite load fail
npx vitest run tests/sitemap.test.ts tests/pagination.test.ts \
  tests/slug-validation.test.ts tests/post-metadata.test.ts tests/seo-titles.test.ts
                                      → 5 files, 26 tests, all pass
```

**Pre-existing failures (unchanged, unrelated):** `tests/compare.test.ts` (1), `tests/compatibility.test.ts` (1), `tests/phase9-ux.test.ts` (2), `tests/spec10n-integration.test.ts` (1), plus `tests/search.test.ts` failing to resolve `@/lib/search`. No test was edited, skipped or weakened to obtain a pass.

**Build note:** the worktree needed `.env.local` (gitignored) copied from the root checkout to build; no tracked file changed.

---

## 6. Before / after verification

### 6.1 Posts

| URL | Before | After |
|---|---|---|
| `/posts/different-types-of-aquarium-filters-pros-and-cons` | 200, index, self-canonical, description = excerpt | 200, index, **self-canonical**, **description = authored `seo.metaDescription`** ("Sponge, HOB, internal and canister filters compared…") |
| `/posts/nano-iwagumi-aquascape` (draft) | 200, index, canonical home, "Article not found" | 200, **noindex, follow**, canonical `/posts`, 404 UI |
| `/posts/zz-unknown-phase02` | 200, index, canonical home | 200, **noindex, follow**, canonical `/posts`, 404 UI |

### 6.2 Pagination

| URL | Robots | Canonical | Content |
|---|---|---|---|
| `/posts` | `index, follow` | `/posts` | 11 article links |
| `/posts?page=1` | `index, follow` | `/posts` | 11 article links |
| `/posts?page=2` | `noindex, follow` | `/posts` | 19 links (cumulative) |
| `/posts?page=4` (last valid) | `noindex, follow` | `/posts` | 37 links |
| `/posts?page=99` | `noindex, follow` | `/posts` | 404 UI, 0 links |
| `?page=0`, `?page=abc`, `?page=1.5`, `?page=2&page=3` | `index, follow` | `/posts` | Normalized to page 1 |

**Policy:** pagination is cumulative (`slice(0, page × 9)`), so pages ≥2 repeat page 1 plus more — duplicates. They stay crawlable (`follow`) but are not indexed and consolidate to `/posts`. Out-of-range integers render the 404 UI instead of a full listing.

### 6.3 Sitemap

| Metric | Before | After |
|---|---:|---:|
| URLs | 575 | **579** |
| Learn URLs | 1 | **5** |
| Duplicates | 0 | 0 |
| `lastmod` present | 575 (106 synthetic) | **523** (all traceable) |
| `lastmod` omitted | 0 | **56** (static/list/hub/style/category) |
| Invalid date format | — | 0 |
| Newest `lastmod` | generation time | `2026-11-15T03:04:09Z` (real document update) |
| XML well-formed | yes | **yes** (parsed with ElementTree) |

### 6.4 Learn URLs

| URL | HTTP | Canonical | In sitemap |
|---|---:|---|---|
| `/learn` | 200 | self | yes |
| `/learn/beginner-s-first-freshwater-aquarium` | 200 | self | **yes (new)** |
| `/learn/understanding-and-managing-the-nitrogen-cycle` | 200 | self | **yes (new)** |
| `/learn/planted-tank-essentials` | 200 | self | **yes (new)** |
| `/learn/marine-and-reef-fundamentals` | 200 | self | **yes (new)** |

### 6.5 Titles

| Route | Before | After |
|---|---|---|
| `/wiki` | `Aquarium Wiki — … — AquaMind \| AquaMind Blog` | `Aquarium Wiki — Fish, Invertebrates, Plants, Corals & Equipment \| AquaMind Blog` |
| `/tools` | `Aquarium Tools & Calculators — AquaMind \| AquaMind Blog` | `Aquarium Tools & Calculators \| AquaMind Blog` |
| `/finder` | `Find Your Perfect Match — AquaMind \| AquaMind Blog` | `Find Your Perfect Match \| AquaMind Blog` |
| `/learn` | `Learning Paths — AquaMind \| AquaMind Blog` | `Learning Paths \| AquaMind Blog` |
| `/category/reviews` | `Reviews — AquaMind \| AquaMind Blog` | `Reviews \| AquaMind Blog` |
| `/setup-planner` | `Aquarium Setup Planner — AquaMind \| AquaMind Blog` | `Aquarium Setup Planner \| AquaMind Blog` |
| `/tools/co2` | `CO₂ Estimator — AquaMind \| AquaMind Blog` | `CO₂ Estimator \| AquaMind Blog` |
| `/` | `Aquascaping Blog & Beginner Aquarium Guides — AquaMind \| AquaMind Blog` | `Aquascaping Blog & Beginner Aquarium Guides \| AquaMind` |
| `/about` | `About AquaMind \| AquaMind Blog` | unchanged (brand is the subject, not a suffix) |

### 6.6 Unaffected behaviour confirmed

- `/search` → `noindex` (unchanged).
- `/category/reviews` (empty) → `noindex` (unchanged).
- Filters post remains indexable with self-canonical.
- Entity/listing routes keep their canonicals (spot-checked `/wiki`, `/tools`, `/learn`, `/setup-planner`).

---

## 7. Remaining blockers and deferred risks

| Item | State | Next step |
|---|---|---|
| True HTTP 404 for missing posts | BLOCKED by Next streaming + §2.5 | Either remove/distribute `app/loading.tsx` (needs approval; also requires fixing `/tools/aquarium-calculator` prerender) or accept 200 + `noindex` |
| Existing malformed published slug (`Slug neocaridina-…`) | Unchanged (data frozen) | Editorial approval: set `neocaridina-shrimp-reproduction-cycle` + 301; the URL currently renders 404 UI |
| Malformed URL still in sitemap | Unchanged | Could be filtered by `isValidSlugValue` once the slug is fixed |
| `/studio` access | Out of scope | Verify `STUDIO_USERNAME`/`STUDIO_PASSWORD`; separate security phase |
| `/wiki` client-only directory | Deferred | Separate SSR/content assessment |
| Learn GSC rendering/indexing | Deferred | URL Inspection for 4 paths |
| `vs` query anomaly | Monitoring | GSC query-page exports |
| Vercel edge behaviour | Not verified | Preview deployment after approval |

---

## 8. Compliance statement

- **Sanity data:** no writes, no publish/unpublish, no slug edits, no document mutations. All access was read-only.
- **Database V1:** untouched (no schema/data change in `sanity/schemaTypes` for entity types beyond adding slug validation; no content change).
- **Content:** no article rewriting, no image changes.
- **Deployment:** none. No Vercel action.
- **Git:** no commit, no push. Worktree left with the changes for review.
- **`app/loading.tsx`:** unchanged.
- **`proxy.ts` / Studio auth:** unchanged.

---

## 9. Evidence index

| Artifact | Content |
|---|---|
| `tmp/phase02-baseline-tests.out.txt` | Baseline suite (5 failures + 1 suite) |
| `tmp/phase02-tests-final.out.txt` | Final suite (same failures, 467 pass) |
| `tmp/phase02-tsc-final.out.txt`, `tmp/phase02-lint-final.out.txt` | Clean typecheck/lint |
| `tmp/phase02-build-final2.out.txt` | Production build output |
| `tmp/phase02-verify2.out.txt` | Full route matrix (status/robots/canonical/title/description) |
| `tmp/phase02-soft404-playwright2.out.txt` | Final DOM for unknown/draft/out-of-range (404 UI + noindex) |
| `tmp/phase02-sitemap-validate.py` output | 579 URLs, 0 dupes, 523 lastmod, 56 omitted, XML valid |
| `tmp/phase02-exp-noloading-build.out.txt` | Proof removing the loading boundary breaks the build |
| `tmp/phase02-slug-audit.cjs` | 587 docs with slug, 1 invalid |

*Implementation complete. Deployment requires separate approval.*
