# AQUAMIND WEB-03I — CONSOLIDATED REMEDIATION & FINAL VALIDATION

**Phase:** WEB-03I Consolidated Remediation
**Date:** 2026-11-19
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS WITH FINDINGS**
**Mode:** controlled remediation in `tmp/core-impl-worktree`. No Sanity write, content/schema mutation, commit, push, deploy or production release.

---

## 1. Overall result

All safe in-scope duplicate-link and accessibility defects were fixed. The remaining items are policy/editorial decisions (collection sitemap, `/styles` index, weak-link editorial work, malformed legacy slug, known test debt) and were deliberately left unchanged.

| Area | Result |
|---|---|
| Duplicate-link remediation | PASS — 2 genuine duplicates fixed, 2 intentional repeats retained and documented |
| Accessibility remediation | PASS — axe reports **0 violations** on the 8-route representative set |
| Crawl / link graph | PASS — 0 broken internal links, 0 true orphans; graph parity documented |
| Regression suite | PASS with known baseline failures — 568 tests / 563 pass; same 5 known failures + `search.test.ts` |
| Policy-dependent items | Documented, unchanged |

---

## 2. Baseline and safety

| Item | Value |
|---|---|
| Worktree | `tmp/core-impl-worktree` |
| Branch/HEAD | `main` at `56d3bde` (= `origin/main`) |
| Worktree entries before | **39** (WEB-03C–03I carry-over + Batch 1) |
| Worktree entries after | **53** |
| Root checkout | `main` at `48148ac`, pre-existing dirty state (505 entries) — untouched |
| Sanity writes this task | **none** |
| Commit / push / deploy | none |

All existing WEB-03C–03I work was preserved. The entry-count increase is explained in §8; no files were deleted, reset, stashed or cleaned.

---

## 3. Implemented fixes

### 3.1 Duplicate links (Scope A)

| Source | Duplicate target | Decision | Fix |
|---|---|---|---|
| `/hubs/planted-tank` | `/collections/low-tech-planted` | Genuine — same collection in “Explore the database” and “Go deeper” | Removed the database-link duplicate; collection remains once in “Go deeper” |
| `/tools/diagnostic` | `/problems/diagnose` | Genuine — page intro link plus static fallback card | Removed `/problems/diagnose` from `TOOL_LEARN_LINKS['/tools/diagnostic']`; intro link remains |
| `/start-here` | `/setup-planner` | Intentional — step CTA and “Short on time?” CTA in distinct contexts | Unchanged |
| `/hubs/aquarium-problems` | `/problems/diagnose` | Intentional — database card plus prominent symptom CTA | Unchanged |

Files:

- `lib/hubs.ts`
- `lib/related.ts`
- `tests/hub-data.test.ts` (new regression test: no duplicate href across planted-hub modules)
- `tests/related.test.ts` (new regression test: diagnostic fallback does not repeat the intro link)

### 3.2 Accessibility (Scope B)

| Issue | Root cause | Fix | Files |
|---|---|---|---|
| Breadcrumb home icon had no name | SVG-only anchor | Retained Batch 1 `aria-label="Home"` | `Breadcrumb.tsx` (Batch 1) |
| Footer newsletter submit button had no name | Icon-only `<button type="submit">` | Added `aria-label={strings.newsletter.submit}` | `footer.tsx` |
| Heading order: author/footer H4 after H2 | H4 used as first subsection | Author name → H3; footer section labels → H3 | `app/posts/[slug]/page.tsx`, `footer.tsx` |
| Metadata contrast: article dates | `text-gray-400` / `dark:text-slate-500` on light/dark cards | `text-gray-500` / `dark:text-slate-400` | `RelatedArticles.tsx`, `article/RelatedReading.tsx` |
| Metadata contrast: entity/tool labels | `text-aqua-600` / `text-amber-600` on white | `text-aqua-700` / `text-amber-700` | `EntityResources.tsx`, `article/RelatedDatabaseGroups.tsx` |
| Metadata contrast: article tags/bookmark | gray-500 on gray-100 | gray-600 | `app/posts/[slug]/page.tsx`, `LikeBookmark.tsx` |
| Footer link contrast | slate-500 text on slate-900 | slate-400 | `footer.tsx` |
| Cookie policy/link distinction | aqua-600 text and hover-only underline | aqua-700 + persistent underline | `CookieConsentBanner.tsx` |
| Hub/collection/diagnostic link contrast | aqua-600 on white; aqua-600 CTA background | aqua-700 links; aqua-700 CTA background | `app/hubs/[slug]/page.tsx`, `app/collections/[slug]/page.tsx`, `app/tools/diagnostic/page.tsx` |
| Decorative image alt duplication | Logo/thumbnail alt repeated adjacent text | `alt=""` on decorative logos and relationship thumbnails | `navbar.tsx`, `footer.tsx`, `database/RelationshipSection.tsx` |
| Footer heading test coverage | No component test | New footer test checks named submit button and H3 section headings | `tests/footer-component.test.tsx` |

### 3.3 Accessibility result

Axe was run against 8 representative routes:

- `/posts/how-to-change-aquarium-water-without-stressing-fish`
- `/species/pterophyllum-scalare`
- `/tools/water-change`
- `/inspiration/low-tech-nature-aquarium`
- `/hubs/water-parameters`
- `/collections/low-tech-planted`
- `/tools/diagnostic`
- `/problems/diagnose`

**Before:** `button-name`, `color-contrast`, `heading-order`, `image-redundant-alt`, `link-in-text-block`, `link-name` violations across the set.

**After:** **0 violations on all 8 routes.** Breadcrumb home accessible name remains `Home`; no empty links, duplicate IDs or invalid `aria-labelledby` references were found. Keyboard focus remains visible; 390 px has no horizontal overflow.

---

## 4. Intentionally unchanged / policy-dependent

### 4.1 Collection sitemap (Scope D)

`/collections` and its eight child routes are **200**, self-canonical, `index,follow`, but absent from `sitemap.xml`. `app/sitemap.ts` has no setup-collection source; `fowlr` remains intentionally unpublished with no route.

**Recommendation:** include `/collections` and its eight children in the sitemap if SEO policy accepts generated collection pages. **Alternative:** document deliberate exclusion. **Not changed** — requires separate SEO approval.

### 4.2 `/styles` (Scope D)

- `/styles` returns **404**.
- 8 `/styles/<slug>` detail routes return 200, self-canonical, `index,follow`, and are in the sitemap.
- Style detail pages are linked from `/inspiration`; no stale internal link to `/styles` was found in sampled navigation/index pages.
- This is a **missing index route**, not a retired route.

**Options:** add a `/styles` index; keep `/inspiration` as the de facto index and document it; or redirect `/styles` (not recommended). **Not changed** — requires product/route approval.

### 4.3 Other remaining items

- 90 weakly connected resources / coral 0-article gap — editorial, not a code defect.
- Malformed Neocaridina slug `29185395-aafd-44b6-bb37-3f489d604a56` — excluded, not repaired.
- Five known test failures + `search.test.ts` suite error — pre-existing test debt.
- Absolute internal UTM link in the algae article (`?utm_source=chatgpt.com`) — query-only, not a route inbound; no content edit made.

---

## 5. Validation

| Command | Exit | Result |
|---|---:|---|
| Focused tests (11 files) with `--maxWorkers=1` | 0 | **88/88 pass** |
| `npx tsc --noEmit --incremental false` | 0 | pass |
| `npm run lint` | 0 | pass |
| `npm run build` | 0 | production build success |
| `npx vitest run --maxWorkers=2` | 1 | **568 tests / 563 pass**, 48 files |
| `git diff --check` | 0 | no whitespace errors; pre-existing LF/CRLF warnings only |

Known failures unchanged:

- `tests/compare.test.ts > compare config > covers all four database types`
- `tests/compatibility.test.ts > checkCompatibility > known compatible pair with no other issues → ok severity`
- `tests/phase9-ux.test.ts > database hub > each category has a count`
- `tests/phase9-ux.test.ts > navigation consistency > all databaseNav hrefs`
- `tests/spec10n-integration.test.ts > compatibility-checker query`
- `tests/search.test.ts` suite error (`Cannot find package '@/lib/search'`)

Delta vs WEB-03I Batch 1 baseline: +3 tests, +3 pass, +2 test files; no new failure signature.

---

## 6. Crawl and link-graph results

The WEB-03H crawl script was rerun against the current production build. The script now treats the canonical site origin `https://www.aquamind.life` as internal, in addition to localhost; this removes a methodology blind spot where absolute canonical links were counted as external.

| Metric | WEB-03I before | Consolidated after |
|---|---:|---:|
| Resources audited | 597 | 597 |
| Indexable resources | 566 | 566 |
| Connected | 221 | 221 |
| Hub/index discoverable | 255 | **254** |
| Weakly connected | 90 | **91** |
| True orphans | 0 | 0 |
| Sitemap-only | 0 | 0 |
| Excluded | 31 | 31 |
| Rendered pages crawled | 589 | 589 |
| Sitemap URLs | 579 | 579 |
| Resources in sitemap | 558 | 558 |
| Broken internal hrefs | 3 | **0** |
| Reported duplicate source-target cases | 4 | **2 intentional** |
| Query-only links | 0 | 1 (UTM absolute internal link) |
| Fragment-only links | 1,405 | 1,405 |
| External links | 167 | 109 (normalization; absolute canonical links now internal) |
| Stored inbound refs / unresolved | 3,414 / 0 | 3,414 / 0 |

The one classification movement is `/posts/cloudy-aquarium-water` moving hub-index → weak because the corrected Batch 1 link now gives it one contextual source. This is a connectivity improvement, not a regression.

Duplicate verification on the four WEB-03I source routes after fixes:

- `/hubs/planted-tank` → `/collections/low-tech-planted`: **1** occurrence (fixed)
- `/tools/diagnostic` → `/problems/diagnose`: **1** occurrence (fixed)
- `/start-here` → `/setup-planner`: **2** occurrences (intentional CTA repetition)
- `/hubs/aquarium-problems` → `/problems/diagnose`: **2** occurrences (intentional hub card + CTA)

The raw crawl still reports many repeated target instances across different modules/chrome; those are not equivalent to the four source-target duplicate cases and were not removed. No same-module duplicate remains on the four audited routes.

`/collections` and its eight children remain sitemap-absent; `/styles` remains 404; both are policy items in §4.

---

## 7. WEB-03C–03I behavior preservation

- Article → Article explicit `post.relatedPosts` primary; category fallback only with zero valid explicit targets; not additive.
- Article → Entity/Problem reverse groups preserved.
- Article → Tool precedence and static-fallback restrictions preserved.
- Learning-path membership and `/category/<slug>` behavior preserved.
- Cross-module/article deduplication untouched; focused relationship tests pass.
- Batch 1 breadcrumb and three Sanity nitrate hrefs remain valid.

---

## 8. Changed files / worktree

| File | Reason |
|---|---|
| `app/components/Breadcrumb.tsx` | Batch 1 `aria-label="Home"` retained |
| `app/components/footer.tsx` | Newsletter button name; H3 section headings; footer contrast; decorative logo alt |
| `app/components/navbar.tsx` | Decorative logo alt |
| `app/components/CookieConsentBanner.tsx` | Cookie link contrast/underline |
| `app/components/EntityResources.tsx` | Tool/Solve label contrast |
| `app/components/LikeBookmark.tsx` | Inactive control contrast |
| `app/components/RelatedArticles.tsx` | Date metadata contrast |
| `app/components/article/RelatedReading.tsx` | Date metadata contrast |
| `app/components/article/RelatedDatabaseGroups.tsx` | Entity label contrast |
| `app/components/database/RelationshipSection.tsx` | Decorative thumbnail alt |
| `app/posts/[slug]/page.tsx` | Author heading level; tag contrast |
| `app/hubs/[slug]/page.tsx` | Hub link/CTA contrast |
| `app/collections/[slug]/page.tsx` | Collection link/count contrast |
| `app/tools/diagnostic/page.tsx` | Intro link contrast |
| `lib/hubs.ts` | Remove duplicate planted-hub collection link |
| `lib/related.ts` | Remove diagnostic fallback duplicate |
| `tests/related.test.ts` | Diagnostic fallback regression test |
| `tests/hub-data.test.ts` | Hub duplicate regression test |
| `tests/footer-component.test.tsx` | Footer a11y regression test |
| `report/AQUAMIND_WEB_03I_CONSOLIDATED_REMEDIATION.md` | this report |
| `report/AQUAMIND_WEB_03I_FINAL_QA.md` | link to this remediation |
| `report/AQUAMIND_WEB_03_CHECKPOINT.md` | checkpoint update |
| `report/AQUA_BLOG_CURRENT_STATE.md` | current-state update |

Worktree entries: **39 before / 53 after**. The added entries are the new tests and the tracked-file modifications listed above; existing WEB-03C–03I carry-over is intact. No deletions beyond the previously accepted legacy component removals.

---

## 9. Git / release / Sanity state

- HEAD remains `56d3bde`; no branch change.
- No commit, push, merge, rebase, reset, clean, stash, deploy or production release.
- No Sanity writes, schema changes, content mutations, publication changes or URL/robots/canonical/sitemap changes in this task.
- The only Sanity mutations in the overall workstream remain the previously approved WEB-03G 38 rows and WEB-03I Batch 1 three hrefs.
- Root checkout untouched.

---

## 10. User decisions required

1. **Collection sitemap:** approve adding `/collections` + 8 children to `sitemap.xml`, or document deliberate exclusion. Recommended: include; low risk, pages are already indexable/self-canonical.
2. **`/styles`:** approve a new `/styles` index route, or keep `/inspiration` as the index and document it. Recommended: add a small index if style hubs remain a product surface.
3. **Editorial weak links/coral content:** decide whether to fund a second curated path for 91 weak resources and coral care content. No generic/keyword links were added.
4. **Malformed Neocaridina slug:** separate content/URL decision; not repaired.
5. **Test debt:** schedule a separate decision for the five known failures and `search.test.ts`.

## 11. Recommended next action

Treat the code remediation as complete. The single next step is a **policy/editorial decision meeting** on the collection sitemap and `/styles` index; after that, if approved, implement those two route/sitemap changes together and leave coral/weak-link work for an editorial content phase.

---

**Final status: PASS WITH FINDINGS** — all safe duplicate/a11y remediation completed; axe 0 violations on the representative route set; crawl shows 0 broken internal links; policy/editorial items remain explicitly unmodified.
