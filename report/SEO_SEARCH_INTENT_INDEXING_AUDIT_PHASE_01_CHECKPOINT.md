# AQUAMIND — SEO SEARCH INTENT & INDEXING AUDIT
## PHASE 01 — CHECKPOINT

**Phase ID:** SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01
**Status:** PASS — READ-ONLY AUDIT COMPLETE
**Date:** 2026-11-15
**Report:** `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md`

---

## 1. SPEC-by-SPEC result

| SPEC | Result | Note |
|---|---|---|
| SPEC-00 Baseline & read-only safety | **PASS** | Repo/branch/commit identified; baseline status captured before any action |
| SPEC-01 Verify GSC export & data integrity | **PASS** | Sheets, rows, totals, formats and date range validated; datetime-position defect isolated |
| SPEC-02 Query anomaly investigation | **PASS** | Taxonomy built and manually reviewed; page-query mapping documented as unavailable |
| SPEC-03 Aquarium Filters page source audit | **PASS** | Metadata, body, headings, links, JSON-LD, related content audited in Sanity and live HTML |
| SPEC-04 Sitewide metadata & rendering audit | **PASS** | 14-route probe + 8 spot checks; title/description/canonical/robots/JSON-LD recorded |
| SPEC-05 Indexability & canonical audit | **PASS** | Canonical/robots/404/soft-404/noindex behaviours verified on production |
| SPEC-06 Coverage buckets | **PASS with data gap** | Aggregate counts confirmed; per-URL classification **NOT AVAILABLE** (no URL list in export) |
| SPEC-07 Sitemap, robots & crawl discovery | **PASS** | 575-URL sitemap parsed, reconciled to Sanity; 3 defects found |
| SPEC-08 Internal linking & orphan discovery | **PASS** | Entity list link density measured; no widespread orphan risk |
| SPEC-09 Performance opportunity audit | **PASS** | Page/query opportunity tables built with caps and format caveats |
| SPEC-10 Technical regression checks | **PASS** | TypeScript 0 errors, ESLint 0 diagnostics, 16/16 SEO tests passed; working tree unchanged |
| SPEC-11 Root-cause matrix | **PASS** | 9-row matrix with evidence/confidence/impact/status |
| SPEC-12 Remediation plan (proposal only) | **PASS** | 14 proposals across 5 categories; none executed |
| SPEC-13 Final verification & no-change proof | **PASS** | Baseline and final status identical in both checkouts |
| SPEC-14 Checkpoint & current state | **PASS** | This file + report + current-state entry |

**No SPEC is FAIL or BLOCKED.** Two sub-tasks are marked `NOT AVAILABLE` due to export limitations (URL-level coverage, query-page pairs); the phase document explicitly permits `Unknown / insufficient evidence` where data does not exist.

---

## 2. Environment

| Item | Value |
|---|---|
| Root repo | `F:\AquaMind\aqua_mind_blog` |
| Branch / HEAD | `main` / `48148acf499714b04dcdb6af9fcee5649dd2b462` |
| Root working tree at baseline | **472 entries** (`tmp/audit-baseline-status.txt`) — pre-existing, not created by this audit |
| Clean audit checkout | `tmp/core-impl-worktree` |
| Audit checkout HEAD | `bff3584fecd7c6ddd118adacefff618ba2fbc3e8` (= production deployment `5e7k5CkmqVY32aWBGTXf6dHbghT4`) |
| Audit checkout status | 0 entries before and after (`tmp/worktree-status-before.txt`, `tmp/worktree-status-after.txt`) |
| Next.js | 15.5.22 |
| Sanity project / dataset | `zeohjejw` / `production` |
| Node / Python | v22.17.0 / Python 3.10 with openpyxl 3.1.5 |

Why the clean checkout was used: the root checkout is old (`48148ac`) and carries 472 uncommitted entries, so it cannot represent deployed code. `tmp/core-impl-worktree` is a clean checkout exactly at the deployed commit; all source reading and technical checks were run there.

---

## 3. Commands executed

### 3.1 GSC parsing

```
python tmp/audit_gsc_inspect.py                → tmp/audit_gsc_inspect.out.txt
python tmp/audit_gsc_analyze.py                → tmp/audit_gsc_analyze.out.txt
python tmp/audit_gsc_taxonomy.py               → tmp/audit_gsc_taxonomy.out.txt
python tmp/audit-gsc-pages.py                  → stdout (page distribution)
```

### 3.2 Sanity / sitemap / production probes

```
node tmp/audit-filters-post.cjs                → tmp/audit-filters-post.out.json
node tmp/audit-filters-outline.cjs             → tmp/audit-filters-outline.out.json
node tmp/audit-production-seo.cjs              → tmp/audit-production-seo.out.txt
node tmp/parse-filters-links.cjs               → tmp/parse-filters-links.out.json
node tmp/parse-sitemap.cjs                     → sitemap segment counts
node tmp/audit-routes.cjs                      → tmp/audit-routes.out.txt
node tmp/audit-posts-sitemap.cjs               → tmp/audit-posts-sitemap.out.txt
node tmp/audit-sitemap-query.cjs               → tmp/audit-sitemap-query.out.txt
node tmp/audit-sitemap-data.cjs                → tmp/audit-sitemap-data.out.txt
node tmp/audit-draft-only.cjs                  → tmp/audit-draft-only.out.txt
node tmp/audit-anon-posts.cjs                  → tmp/audit-anon-posts.out.txt
node tmp/audit-post-dates.cjs                  → tmp/audit-post-dates.out.txt
node tmp/audit-neocaridina.cjs                 → tmp/audit-neocaridina.out.txt
node tmp/audit-soft404-post.cjs                → tmp/audit-soft404-post.out.txt
node tmp/audit-missing-posts.cjs               → tmp/audit-missing-posts.out.txt
node tmp/audit-misc-routes.cjs                 → tmp/audit-misc-routes.out.txt
node tmp/audit-404-slug.cjs                    → tmp/audit-404-slug.out.txt
python tmp/audit-sitemap-parse.py              → sitemap lastmod analysis
python tmp/audit-filters-terms.py              → body term/`vs` counts
curl -I https://aquamind.life/…                → 308 to www
```

### 3.3 Technical checks (clean checkout)

```
npx tsc --noEmit --incremental false           → exit 0, no output (tmp/tsc.out.txt)
npm run lint                                   → exit 0, no diagnostics (tmp/lint.out.txt)
npx vitest run tests/canonical-host.test.ts \
               tests/sitemap.test.ts \
               tests/species-seo-metadata.test.ts
                                               → 3 files / 16 tests passed (tmp/seo-tests.out.txt)
```

No build was run: it would overwrite `.next` and generate tracked build artifacts, which the phase forbids.

### 3.4 Git status checks

```
git status --porcelain=v1 -uall  (baseline, root)   → 472 lines
git status --porcelain=v1 -uall  (after checks, root) → 472 lines, zero diff
git status --porcelain=v1 -uall  (after reports, root) → 474 lines
                                                    (only M report/AQUA_BLOG_CURRENT_STATE.md
                                                     + 2 new report files)
git status --porcelain=v1 -uall  (baseline, wt)     → 0 lines
git status --porcelain=v1 -uall  (final, wt)        → 0 lines
```

---

## 4. Files inspected

### 4.1 Source (clean checkout, `bff3584`)

| File | Purpose | Key lines |
|---|---|---|
| `app/sitemap.ts` | Sitemap composition | 72/78/96/105/118/125/134/143 (`new Date()`, `updatedAt`, `_type == "learn"`) |
| `app/robots.ts` | robots rules | `Disallow: /studio`, sitemap reference |
| `app/posts/[slug]/page.tsx` | Post metadata/render | 27–50 (`generateStaticParams`, `generateMetadata`, `post.seo` unused), 52–54 (`notFound()`) |
| `lib/posts.ts` | Post GROQ | `getPostBySlug` `*[_type == "post" && slug.current == $slug][0]` |
| `app/layout.tsx` | Root metadata | 31-33 (`template: "%s \| AquaMind Blog"`), 46 (`robots`) |
| `app/studio/[[...tool]]/page.tsx` | Studio route | 1–10 (client component, no metadata/noindex) |
| `proxy.ts` | Intended Basic Auth | `export function proxy(...)` — not `middleware.ts`, not executed by Next 15 |
| `app/learn/page.tsx` | Learn list | title hardcodes "— AquaMind"; queries `_type == "collection"` |
| `app/learn/[slug]/page.tsx` | Learn detail | 24 (`_type == "collection"`) |
| `app/wiki/page.tsx`, `app/tools/page.tsx`, `app/finder/page.tsx` | Hub metadata | hardcoded "— AquaMind" titles |
| `app/search/page.tsx` | Search noindex | `robots: { index: false }` |
| `app/category/[slug]/page.tsx` | Empty-category noindex | `robots: posts.length === 0 ? { index: false } : undefined` |
| `next.config.js` | Redirects | single rule `/tools/setup-planner` → `/setup-planner` (308) |
| `lib/sanity.ts` | Sanity client | `useCdn: true`, apiVersion `2023-05-03`, no token |

### 4.2 Docs

- `report/AQUA_BLOG_CURRENT_STATE.md` (bff3584 version, 97,996 bytes)
- `docs/AQUAMIND_WEB_01_TECHNICAL_SEO_INDEXATION.md`
- `docs/AQUAMIND_WEB_04_DATABASE_ENTITY_SEO.md`
- No `CLAUDE.md` / `AGENTS.md` exists at root or in the worktree (checked).

### 4.3 Data

- `C:\Users\lam72\Downloads\aquamind.life-Performance-on-Search-2026-11-15.xlsx`
- `C:\Users\lam72\Downloads\aquamind.life-Coverage-2026-11-15.xlsx`
- Live `https://www.aquamind.life/sitemap.xml` (575 URLs), `robots.txt`
- Sanity `production` read-only GROQ (`*[_type in …]`, `drafts.*` comparison)

---

## 5. Evidence index

| Claim | Evidence file |
|---|---|
| Workbook structure, 1,000/200 rows, 125/20 datetime positions | `tmp/audit_gsc_inspect.out.txt`, `tmp/audit_gsc_analyze.out.txt` |
| Query totals 3/6,355; page totals 31/9,467 | `tmp/audit_gsc_analyze.out.txt` |
| 398 `vs` / 4,480 impressions / 0 clicks | `tmp/audit_gsc_analyze.out.txt` |
| Cross-intent 389 → 394 after manual review | `tmp/audit_gsc_taxonomy.out.txt` |
| Filters page 4,757 impressions / 1 click / 7.61 | `tmp/audit_gsc_analyze.out.txt` |
| Filters body 1,565 words, 2 `vs`, 0 unrelated nouns | `tmp/audit-filters-terms.py` output, `tmp/audit-filters-post.out.json` |
| Filters headings (11 H2) and 0 body links | `tmp/audit-filters-outline.out.json`, `tmp/parse-filters-links.out.json` |
| Production metadata/robots/canonical probe (14 routes) | `tmp/audit-production-seo.out.txt` |
| 575 sitemap URLs, 0 dupes, 0 query params, segment counts | `tmp/sitemap-live.xml`, `tmp/audit-sitemap-parse.py` |
| 106 URLs stamped at generation; 0 docs have `updatedAt` | `tmp/audit-sitemap-parse.py`, `tmp/audit-sitemap-data.out.txt` |
| 36 public posts vs 44 total; 8 draft-only | `tmp/audit-anon-posts.out.txt`, `tmp/audit-draft-only.out.txt` |
| Draft-only URL returns 200 "Article not found" | `tmp/audit-soft404-post.out.txt`, `tmp/audit-missing-posts.out.txt` |
| Malformed slug `Slug neocaridina-…` and unencoded sitemap URL | `tmp/audit-neocaridina.out.txt`, `tmp/audit-404-slug.out.txt` |
| 4 `collection` docs, 0 `learn` docs | `tmp/audit-posts-sitemap.out.txt` |
| `?page=99` 200/index/self-canonical | `tmp/audit-misc-routes.out.txt` |
| Empty category noindex; global 404 = 404/noindex | `tmp/audit-misc-routes.out.txt`, `tmp/audit-404-slug.out.txt` |
| Apex → www 308 | `curl -I` output (Section 3.2) |
| TypeScript/ESLint/tests green | `tmp/tsc.out.txt`, `tmp/lint.out.txt`, `tmp/seo-tests.out.txt` |
| No working-tree change | `tmp/audit-baseline-status.txt` vs `tmp/audit-final-status.txt`; worktree before/after |

---

## 6. Test and check results

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit --incremental false` | exit 0, no diagnostics |
| ESLint | `npm run lint` | exit 0, no diagnostics |
| SEO tests | `npx vitest run tests/canonical-host.test.ts tests/sitemap.test.ts tests/species-seo-metadata.test.ts` | 3 files, 16 tests, all passed (4.27 s) |
| Build | not run | would overwrite `.next`/tracked artifacts — disallowed by phase |

Note: the existing sitemap suite passes while the production sitemap has the `learn` defect — `tests/sitemap.test.ts:56,63` mocks the learn query result (`{ slug: 'first-tank' }`) instead of exercising the real `_type` filter, so a 0-row `learn` query is invisible to the test. `lastmod` semantics are not asserted at all. Both are test-coverage gaps for the remediation phase.

---

## 7. Baseline vs final git state

```
ROOT REPO
  HEAD      48148acf499714b04dcdb6af9fcee5649dd2b462
  branch    main
  baseline  472 porcelain entries (incl. pre-existing "D report/AQUA_BLOG_CURRENT_STATE.md")
  final     474 porcelain entries = same 472-pattern tree + 3 report deliverables
  diff      only: M report/AQUA_BLOG_CURRENT_STATE.md,
                  ?? report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md,
                  ?? report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md

AUDIT CHECKOUT  tmp/core-impl-worktree
  HEAD      bff3584fecd7c6ddd118adacefff618ba2fbc3e8
  baseline  0 entries
  final     0 entries
```

New files created by this audit:

- `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md` (new)
- `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md` (new)
- `report/AQUA_BLOG_CURRENT_STATE.md` (restored from the bff3584 version + Phase 01 entry)
- scratch scripts/outputs under `tmp/` (git-ignored)

---

## 8. Explicit no-change statement

- **No code change.** No `.ts`, `.tsx`, `.js`, `.json`, config or style file was edited.
- **No content change.** No Sanity document, block, slug, field or asset was created, patched, published or deleted.
- **No schema change.** `sanity/` untouched.
- **No SEO metadata change.** Titles, descriptions, canonicals, robots and JSON-LD untouched.
- **No sitemap/robots/redirect change.** `app/sitemap.ts`, `app/robots.ts`, `next.config.js` untouched.
- **No deployment.** No Vercel action; production deployment remains `5e7k5CkmqVY32aWBGTXf6dHbghT4`.
- **No GSC action.** No indexing request, validation, removal, disavow or property change.
- **No commit, no push, no branch change, no stash, no reset, no checkout of user work.**
- **The only three entries this audit added to the working tree are report deliverables** (`report/AQUA_BLOG_CURRENT_STATE.md` restored+updated, plus the two new report files). Nothing under `app/`, `lib/`, `sanity/`, `public/`, `docs/`, `tests/` or config was touched.

---

## 9. Limitations carried into the report

1. Coverage export has aggregate counts only → per-URL classification **NOT AVAILABLE**.
2. Performance export has no query↔page dimension → attribution **LIKELY**, not CONFIRMED.
3. Position stored as datetime in 125 query rows and 20 page rows → those positions **NOT AVAILABLE**.
4. Top-1,000 / top-200 caps → no long-tail analysis.
5. Indexed URL count not exported → the "≤37 sitemap URLs indexed" figure is an inference.
6. No URL Inspection data → no per-URL crawl verdicts.

---

## 10. Next phase inputs required

- GSC Page-indexing export **with URL column** (all 5 buckets).
- GSC Performance export filtered to the filters URL (queries tab) and filtered to `vs` (pages tab).
- Indexed page count for 2026-11-15.
- Editorial decision on the 8 draft-only posts and the malformed Neocaridina slug.
- Confirmation that `STUDIO_USERNAME` / `STUDIO_PASSWORD` exist in Vercel before any Studio-auth change.

*Read-only phase complete. No remediation implemented.*


---

## 11. Addendum — Learn Final Verification (2026-11-15)

Pre-Phase-02 verification of the Learn route family on local build `bff3584` (`http://localhost:3106`). Read-only.

**Result: PASS.** Report: `report/SEO_FINAL_VERIFICATION_LEARN.md`.

### 11.1 SPEC status

| SPEC | Result | Note |
|---|---|---|
| SPEC-00 Verify all Learn routes | **PASS** | All 5 Learn URLs checked (hub + 4 paths); premise corrected: dataset has 4 paths, not 5 |
| SPEC-01 Browser rendering | **PASS** | Playwright raw-vs-DOM comparison on all 5 URLs; 0 console errors |
| SPEC-02 Sitemap consistency | **PASS** | 4 detail URLs live but absent from sitemap; hub present; no edit made |
| SPEC-03 Final report | **PASS** | `report/SEO_FINAL_VERIFICATION_LEARN.md` |

### 11.2 Findings

- **Premise correction:** Sanity has **4** `collection` documents and **0** `learn` documents. The Learn set is 5 URLs total (1 hub + 4 paths), not 6. All were verified.
- All 5 URLs: **200**, unique titles (41–75 chars), unique meta descriptions (90–129 chars), absolute self-canonicals on `https://www.aquamind.life`, `index, follow`, exactly one H1.
- Content words (excluding nav/footer): hub 151; paths 202 / 166 / 164 / 190. All 15 step links return 200; no broken links.
- **Content is fully server-rendered** (prerendered `.html` files 45,912–48,123 bytes). It is emitted in a hidden streamed segment while `<main>` initially holds the `app/loading.tsx` skeleton (sr-only "Loading...", 1 word). JavaScript only relocates the segment; DOM word counts match within 1–2 words. No prose is added after hydration.
- This skeleton-first delivery is **app-wide** (`/species`, `/posts`, article pages show the same 1-word `<main>`), not Learn-specific.
- Sitemap: 575 URLs, exactly 1 Learn URL (`/learn`); the 4 detail URLs are missing although linked, 200 and self-canonical (`app/sitemap.ts:118` uses `_type == "learn"`).

### 11.3 Effect on remediation priorities

- **R-T2 (sitemap `collection`): keep P1.** One-line fix, zero URL changes, all targets verified 200.
- **R-T8 (server-render hubs): re-scope, downgrade to verify-first.** Learn content is already server-rendered; do not rewrite for word count. Run GSC URL Inspection first; only if rendering issues appear, address the app-level `loading.tsx` boundary. `/wiki` remains a separate open case (its directory counts/categories are genuinely client-only).

### 11.4 Correction to Phase 01 F-09 wording

Phase 01 described `/learn` as a "thin SSR shell (271 words)". The 271 figure was the whole-body word count; main content is 149–202 words and **is present in the HTML response**. The accurate statement is: "content is server-rendered but delivered behind an app-level loading boundary, so `<main>` in the raw HTML contains only a skeleton." `/wiki` is unaffected by this correction (its directory is client-only).

### 11.5 No-change proof (addendum)

- `tmp/core-impl-worktree`: HEAD `bff3584`, 0 porcelain entries.
- Root repo: only report deliverables added (`?? report/SEO_FINAL_VERIFICATION_LEARN.md`, plus the two Phase 01 reports and the updated current-state copy).
- No source, Sanity, sitemap, metadata, deploy, commit or push change. Database V1 untouched.
