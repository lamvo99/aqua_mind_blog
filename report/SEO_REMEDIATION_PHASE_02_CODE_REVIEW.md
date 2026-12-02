# AQUAMIND — SEO REMEDIATION PHASE 02
## Post-Implementation Code Review (Read-Only)

**Review date:** 2026-11-15
**Target:** `tmp/core-impl-worktree`
**Baseline:** `bff3584fecd7c6ddd118adacefff618ba2fbc3e8`
**Mode:** read-only. No file modified, no commit, no push, no deploy.
**Scope:** 44 modified files, 7 new files, route behaviour, tests, schema, sitemap, metadata.

---

## 0. Review target note (important)

`git diff bff3584...HEAD` returns **0 lines** because the worktree HEAD **is** `bff3584` — the implementation is uncommitted. The review therefore covers `git diff` (working tree vs HEAD), which reports exactly:

```
modified: 44 files
untracked: 7 files
HEAD: bff3584 (detached)
```

This matches the expected state (baseline + uncommitted Phase 02 changes). No other divergence from baseline was found.

---

## 1. Verdict

**Approve with follow-ups.** The implementation is focused, consistent with the phase brief, and the claimed before/after behaviour is reproducible. Two issues should be fixed before any deployment:

- **CR-01 (P1):** 8-draft/unknown post responses are `200` — accepted deviation, but must stay documented and monitored.
- **CR-02 (P1):** the sitemap still emits an invalid `<loc>` containing a literal space.

Everything else is P2/P3/INFO.

| Severity | Count |
|---|---:|
| P0 | 0 |
| P1 | 2 |
| P2 | 5 |
| P3 | 6 |
| INFO | 6 |

---

## 2. Findings

### CR-01 — Missing and draft-only posts return HTTP 200 (soft 404) — **P1, accepted deviation**

- **Files:** `app/posts/[slug]/page.tsx:39-45`, `app/posts/[slug]/page.tsx:69`
- **Evidence:**
  - `GET /posts/zz-review-unknown` → `200`, `robots: noindex, follow`, canonical `/posts` (`tmp/review-http.out.txt`).
  - `GET /posts/nano-iwagumi-aquascape` → same.
  - Playwright final DOM: `<h1>404</h1>`, 0 article links, `robots: noindex, follow` (`tmp/phase02-soft404-playwright2.out.txt`).
  - Root cause is framework-level: `notFound()` after the `app/loading.tsx` Suspense boundary has flushed the shell keeps status 200 (Next.js documented behaviour; verified independently: `force-dynamic` still 200, removing the boundary breaks the build at `/tools/aquarium-calculator`).
- **Assessment:** SEO intent is met (not indexable, no self-canonical, no content). Status is not 404.
- **Action:** keep as accepted deviation for this phase; open a follow-up task for the loading-boundary refactor (remove/distribute `app/loading.tsx`, fix `/tools/aquarium-calculator` prerender) and then re-verify status 404. Monitor GSC "Soft 404" count.

### CR-02 — Sitemap contains an invalid URL with a literal space — **P1**

- **File:** `app/sitemap.ts:84-96` (URL is built from `doc.slug` without validation)
- **Evidence:** `https://www.aquamind.life/posts/Slug neocaridina-shrimp-reproduction-cycle` (`tmp/review-sitemap-urls.py`: 1 char issue; `tmp/phase02-sitemap-validate.py`: `SPACE_URLS`). XML is well-formed, but the `<loc>` value is not a valid URL and can be rejected by crawlers.
- **Assessment:** pre-existing data defect, but the phase introduced `lib/slug.ts` (`isValidSlugValue`) and did not apply it to URL generation.
- **Action:** either (a) skip documents whose slug fails `isValidSlugValue` before emitting them (code-only, no Sanity change), or (b) fix the published slug and add a 301 (needs editorial approval per §2.3). Recommended: do (a) now, (b) when approved. Do not leave an invalid URL in the sitemap.

### CR-03 — Out-of-range pagination keeps a "Page 99" title on a 404 body — **P2**

- **Files:** `app/posts/page.tsx:11-31` (metadata) vs `app/posts/page.tsx:46-48` (notFound)
- **Evidence:** `GET /posts?page=99` → title `All Articles — Page 99 | AquaMind Blog`, body is the 404 UI, `noindex`, canonical `/posts`.
- **Assessment:** the two parsers disagree: metadata computes the requested page without knowing `totalPages`; the page then renders not-found.
- **Action:** compute the post count in `generateMetadata` (or pass a shared helper that accepts `totalPages`) and, for out-of-range values, return a neutral title plus `noindex` instead of a page-specific title.

### CR-04 — Duplicate page-parameter parsing logic — **P2**

- **Files:** `app/posts/page.tsx:11-16` (`requestedPage`), `lib/pagination.ts:17-27` (`parsePageParam`)
- **Evidence:** two independent regex/number paths; CR-03 is the visible symptom. `requestedPage` also treats arrays/non-numeric differently from `parsePageParam` only by accident of duplication.
- **Action:** expose a single `parseRequestedPage(raw)` used by both metadata and the page, and keep `parsePageParam(raw, totalPages)` as the range check on top of it.

### CR-05 — Pagination canonical points to a smaller page than the rendered set — **P2 (policy)**

- **File:** `app/posts/page.tsx:26-31`
- **Evidence:** page 2 renders 19 links, page 4 renders 37, but both canonicalize to `/posts`, which lists 9. Combined with `noindex`, the signal is harmless today.
- **Assessment:** the policy is documented and defensible (cumulative listing = duplicates), but canonicalising a superset to a subset is unusual.
- **Action:** keep for now; if GSC shows `?page=` URLs being selected, switch to self-canonical + `noindex` (belt-and-braces). Record the decision in the phase report (already done) and revisit with GSC data.

### CR-06 — No automated regression for rendered post/pagination metadata — **P2**

- **Files:** `tests/pagination.test.ts`, `tests/post-metadata.test.ts` (unit level only)
- **Evidence:** nothing asserts the final `<meta name="robots">` / canonical for `/posts/<missing>` or `?page=99`; these were verified manually with curl + Playwright.
- **Assessment:** the most consequential behavioural changes (noindex/canonical) are untested in CI. A future refactor could silently restore `index, follow`.
- **Action:** add a route-level test (start the built server in CI, assert status/robots/canonical for valid, draft, unknown, `?page=2`, `?page=99`), or a Playwright e2e in `e2e/` (already present) with explicit assertions.

### CR-07 — Title regression test is over-broad and indirect — **P2**

- **File:** `tests/seo-titles.test.ts:20-25`
- **Evidence:** scans **every** `.tsx` under `app/` for the literal `— AquaMind`, including content/components. A future legitimate sentence containing that phrase would fail the suite, and the test does not prove the rendered `<title>`.
- **Action:** scope the scan to metadata blocks (`title:` / `openGraph.title` / `twitter.title`) in `app/**/page.tsx`, or assert rendered titles for representative routes (home, `/wiki`, `/tools`, `/learn`, a category, a tool).

### CR-08 — BOM added to `PostsPageClient.tsx` — **P3**

- **File:** `app/posts/PostsPageClient.tsx:1`
- **Evidence:** diff shows `-"use client"` → `+﻿"use client"` (U+FEFF); `tmp/review-bom.py` reports `BOM` for this file only.
- **Assessment:** harmless at runtime (Next tolerates it), but it is an unintended encoding change and adds noise to the diff.
- **Action:** rewrite the file without BOM so the only change is the `POSTS_PER_PAGE` import.

### CR-09 — Slug validation duplicated 12 times — **P3**

- **Files:** `sanity/schemaTypes/*.ts:2` (import) and `:13-19` (rule), e.g. `post.ts:2,14-18`
- **Evidence:** identical 6-line `Rule.custom` block copy-pasted into 12 schemas.
- **Assessment:** works, but future rule changes (e.g., allow dots, enforce max length) must be applied 12 times.
- **Action:** extract a `slugRule` factory (e.g., `sanity/lib/slugRule.ts`) and call it from each schema.

### CR-10 — New validation blocks saving the existing malformed post until edited — **P3**

- **Files:** `sanity/schemaTypes/post.ts:14-18`, `lib/slug.ts:16-22`
- **Evidence:** the existing doc has `Slug neocaridina-shrimp-reproduction-cycle`; `suggestSlug` would propose `slug-neocaridina-shrimp-reproduction-cycle` (keeps the erroneous "slug" prefix).
- **Assessment:** intended fail-safe, but editors may be surprised, and the suggested value is not the ideal target.
- **Action:** document the exception in the Phase 02 report (done) and note the recommended manual value `neocaridina-shrimp-reproduction-cycle` when the data fix is approved.

### CR-11 — `getPostBySlug` now requires `publishedAt` — **P3**

- **File:** `lib/posts.ts:29`
- **Evidence:** `*[_type == "post" && slug.current == $slug && defined(publishedAt)][0]`.
- **Assessment:** correct for "public only"; a published document without `publishedAt` now 404s. Current data: 44 posts, 0 missing `publishedAt`.
- **Action:** keep; add an invariant check if the publishing workflow ever allows a post without a date.

### CR-12 — Homepage brand suffix differs from the template — **P3**

- **Files:** `app/page.tsx:14` (`… | AquaMind`), `app/layout.tsx:33` (`%s | AquaMind Blog`)
- **Evidence:** rendered homepage title `Aquascaping Blog & Beginner Aquarium Guides | AquaMind`; every other page uses `| AquaMind Blog`.
- **Assessment:** root page shares the layout segment, so the template cannot apply; the explicit absolute title is required, but the brand string is inconsistent.
- **Action:** pick one brand string and use it in both places.

### CR-13 — `/about` still reads "About AquaMind | AquaMind Blog" — **INFO**

- **File:** `app/about/page.tsx:8`
- **Assessment:** not a duplicated suffix (brand is the subject); acceptable. Recorded so it is not "fixed" by mistake later.

### CR-14 — `lastmod` uses `_updatedAt` (any edit) — **INFO**

- **File:** `app/sitemap.ts:92`
- **Assessment:** correct provenance (real timestamps), but metadata-only edits bump it. Acceptable; more accurate than `publishedAt` for "changed" signals.

### CR-15 — All 36 public posts have authored SEO; fallback path is unit-tested only — **INFO**

- **Files:** `lib/seo/post-metadata.ts:18-20`
- **Evidence:** `WITH_SEO 36 / WITHOUT_SEO 0` (`tmp/review-seo-data.cjs`).
- **Assessment:** no live data exercises the excerpt fallback; tests cover it.

### CR-16 — Sitemap test mock ignores `$types` — **INFO**

- **File:** `tests/sitemap.test.ts:18-28`
- **Assessment:** a document type removed from `TYPE_SEGMENTS` would still be returned by the mock, so that class of regression is not caught. Low risk.

### CR-17 — Parameterized duplicates (`?page=0`, `?page=abc`) are indexable — **INFO**

- **File:** `app/posts/page.tsx:26-31` + `lib/pagination.ts:21-24`
- **Assessment:** they render page 1 with `index, follow` and canonical `/posts`; consolidation handles them. No action required.

### CR-18 — Review environment dependency — **INFO**

- `.env.local` (gitignored) had to be copied into the worktree to build. It is not part of the diff; reviewers must provide their own env to reproduce the build.

---

## 3. Area-by-area verification

### 3.1 Post route 404 behaviour (request item 3)

| Check | Result |
|---|---|
| `notFound()` present in page | yes — `app/posts/[slug]/page.tsx:69` |
| Metadata resolves for missing post | yes — `:39-45` returns noindex + canonical `/posts` |
| HTTP status | **200** (framework streaming) — CR-01 |
| Robots after render | `noindex, follow` |
| Canonical | `/posts` (not homepage, not self) |
| Body | 404 UI, 0 article links |
| Valid post unaffected | 200, `index, follow`, self-canonical, authored description |
| Draft documents fetched? | no — published perspective + `defined(publishedAt)` |

Note: throwing `notFound()` **inside** `generateMetadata` discards robots/canonical (verified earlier: `index, follow` returned). The current "resolve metadata + throw in page" pattern is the correct one for this constraint.

### 3.2 Pagination (request item 4)

- Policy implemented server-side (`app/posts/page.tsx:46-48`) and unit-tested (`tests/pagination.test.ts`, 8 cases).
- Valid pages 2..4: `noindex, follow`, canonical `/posts`, cumulative content (19 and 37 links).
- Out-of-range: 404 UI, 0 links, `noindex`.
- Invalid values (0, negative, decimal, non-numeric, repeated): normalized to page 1, indexable, canonical `/posts`.
- Findings: CR-03 (title mismatch), CR-04 (duplicate parser), CR-05 (canonical superset→subset), CR-17 (indexable duplicates).

### 3.3 Sitemap validity (request item 5)

- 579 URLs, 0 duplicates, 0 non-ASCII, 0 trailing-slash variants, 0 invalid date formats; XML parses with ElementTree.
- 5 Learn URLs present; 4 have real `_updatedAt`; hub omitted `lastmod` (no trustworthy date).
- **1 invalid URL** (space) — CR-02.
- Routes not in sitemap: `/search` and `/studio` (intentional).

### 3.4 `lastmod` provenance (request item 6)

- `_updatedAt` → `publishedAt` → omit (`app/sitemap.ts:92-95,131`).
- 523 emitted, 56 omitted, newest `2026-11-15T03:04:09Z` (a real document update, ~16h before the review), so no generation-time stamps remain.
- Tests assert all three branches (`tests/sitemap.test.ts:100-125`).
- CR-14 (semantics) noted.

### 3.5 Post SEO metadata (request item 7)

- `resolvePostSeo` (`lib/seo/post-metadata.ts:16-22`): author value → trimmed → fallback → fallback → image preference.
- Tests cover populated, absent, blank, image preference and null (`tests/post-metadata.test.ts`, 5 tests).
- Live check: Filters post now renders the authored description, OG and Twitter aligned.
- CR-15 noted (no live fallback case).

### 3.6 Sanity slug validations (request item 8)

- 12/12 slug fields updated with identical rule; import path `../../lib/slug` resolves from every schema file.
- Rule allows empty values through (`if (!current) return true`) so `required()` still owns that message.
- Audited data: 587 documents with slug, **1 invalid** (the known post) — so no other document is blocked.
- Findings: CR-09 (duplication), CR-10 (editor experience/suggestion).

### 3.7 Titles (request item 9)

- 26 files changed; **every changed line in those files is a `title` line** except the explanatory comment in `app/page.tsx` (`tmp/review-titles.py`).
- Rendered verification: `/wiki`, `/tools`, `/finder`, `/learn`, `/category/reviews`, `/setup-planner`, `/tools/co2`, home all carry the brand once.
- `/about` intentionally unchanged (CR-13).
- Findings: CR-12 (brand string consistency), CR-07 (test breadth).

### 3.8 Test integrity (request item 10)

| Check | Result |
|---|---|
| Baseline failures | 5 tests + 1 suite |
| Final failures | **byte-identical set** (compare, compatibility, phase9 ×2, spec10n, search suite) |
| Failures related to changed files? | no — they import untouched modules (`lib/compare`, `lib/calculators/compatibility`, `lib/species-facts`, database nav sources) or fail on the missing `@/lib/search` module |
| Tests deleted? | no — only `tests/sitemap.test.ts` modified (+76/−15, mock restructuring); 4 new files |
| Tests skipped/`.only`/`todo`? | none (`Select-String` over `tests/*` → 0 matches) |
| Assertions weakened? | no — all original sitemap assertions retained; new assertions added |
| Test count | 451 → 472 (+21); new file breakdown: pagination 8, slug 4, post-metadata 5, seo-titles 2, sitemap +2 |

### 3.9 Diff hygiene

- 44 modified + 7 untracked; no changes to `next.config.js`, `app/robots.ts`, `app/loading.tsx`, `proxy.ts`, `package.json`, `package-lock.json`, `sanity.config.ts`, `app/layout.tsx`.
- Two files carry an LF→CRLF working-copy warning (`app/posts/page.tsx`, `tests/sitemap.test.ts`); content is unaffected.
- One unintended encoding artefact: BOM in `PostsPageClient.tsx` (CR-08).

---

## 4. Recommended actions before deployment

| Priority | Action | Finding |
|---|---|---|
| P1 | Filter invalid slugs out of sitemap URL generation (or fix the data with approval) | CR-02 |
| P1 | Keep the 200-status deviation documented; plan the loading-boundary follow-up | CR-01 |
| P2 | Align pagination metadata for out-of-range pages; remove duplicate parser | CR-03, CR-04 |
| P2 | Add route-level tests for robots/canonical on post + pagination | CR-06 |
| P2 | Narrow the title test to metadata/rendered titles | CR-07 |
| P3 | Remove BOM; extract the shared slug rule; align homepage brand string | CR-08, CR-09, CR-12 |
| — | Decide canonical policy for pages ≥2 after first GSC data | CR-05 |

No blocking correctness defect was found in the implemented logic itself: the crawler-visible metadata, sitemap composition and fallback behaviour match the phase specification.

---

## 5. Reproducibility appendix

| Artifact | Purpose |
|---|---|
| `tmp/review-http.out.txt` | Status/title/robots/canonical for post + pagination + home |
| `tmp/phase02-soft404-playwright2.out.txt` | Final DOM for unknown/draft/out-of-range |
| `tmp/review-sitemap-urls.py` | URL validity scan (1 space URL, 0 dupes, 0 non-ASCII) |
| `tmp/phase02-sitemap-validate.py` | XML well-formedness, counts, lastmod coverage |
| `tmp/review-titles.py` | Confirms title-only diffs across 26 files |
| `tmp/review-bom.py` | BOM scan |
| `tmp/review-test-failures.py` + baseline/final logs | Failure-set comparison |
| `tmp/review-seo-data.cjs` | 36/36 posts with authored SEO |
| `tmp/phase02-baseline-tests.out.txt`, `tmp/phase02-tests-final.out.txt` | Test results before/after |

Commands:

```
git -C tmp/core-impl-worktree diff --stat
node tmp/review-http.cjs
node tmp/phase02-soft404-playwright.cjs
python tmp/review-sitemap-urls.py
python tmp/phase02-sitemap-validate.py
python tmp/review-titles.py
python tmp/review-bom.py
```

---

## 6. Conclusion

The Phase 02 change set is coherent, minimal in scope, and reproduces every claimed before/after result. Test integrity is preserved (identical pre-existing failures, no skipped or weakened tests), and the diff is confined to the intended routes, library helpers, schemas, and tests.

Two items must be resolved before a production deployment: the invalid sitemap URL (CR-02) and an explicit decision to accept the 200-status soft 404 (CR-01). The remaining P2/P3 items are hygiene and regression-coverage improvements.

**Review status: APPROVED WITH FOLLOW-UPS. No files were modified during this review.**
