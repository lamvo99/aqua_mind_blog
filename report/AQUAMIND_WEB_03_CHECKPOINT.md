# AQUAMIND WEB-03 — CHECKPOINT

**Last updated:** 2026-11-18
**Baseline commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Production:** unchanged (`56d3bde` deployment)
**Worktree:** `tmp/core-impl-worktree` (uncommitted WEB-03C/D/E/F changes)

## Phase status

| Phase | Status | Deliverable |
|---|---|---|
| WEB-03A — Existing Link Inventory | **PASS** | `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md` |
| WEB-03B — Link Graph Matrix | **PASS** | `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` |
| WEB-03C — Relationship Model & Pure Selectors | **PASS** | `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md` |
| WEB-03D — Relationship Components | **PASS** | `report/AQUAMIND_WEB_03D_RELATIONSHIP_COMPONENTS.md` |
| WEB-03E — Hub Connectivity | **PASS** | `report/AQUAMIND_WEB_03E_HUB_CONNECTIVITY.md` |
| WEB-03F — Problem / Tool Loop | **PASS** | `report/AQUAMIND_WEB_03F_PROBLEM_TOOL_LOOP.md` |
| WEB-03G — Entity Connectivity | **PASS** | `report/AQUAMIND_WEB_03G_ENTITY_CONNECTIVITY.md` |
| WEB-03H — Orphan Detection | **PASS** | `report/AQUAMIND_WEB_03H_ORPHAN_DETECTION.md` |
| WEB-03I — Final QA | **PASS WITH FINDINGS** | `report/AQUAMIND_WEB_03I_FINAL_QA.md` |
| WEB-03I Batch 1 — Nitrate links + breadcrumb a11y | **PASS** | `report/AQUAMIND_WEB_03I_BATCH_1_REMEDIATION.md` |
| WEB-03I Consolidated Remediation | **PASS WITH FINDINGS** | `report/AQUAMIND_WEB_03I_CONSOLIDATED_REMEDIATION.md` |
| WEB-03I Policy Follow-up | **PASS WITH FINDINGS** | `report/AQUAMIND_WEB_03I_POLICY_FOLLOWUP.md` |

## WEB-03D summary

- Article page consolidated from **4 relationship blocks to 3**:
  1. **Related reading** — explicit `post.relatedPosts` first, category fallback only when empty (max 3) + `Part of this learning path` (real `collection.steps` membership, max 2).
  2. **Explore the database** — `Related entities` (max 4) and `Troubleshoot` (max 4), separately labelled.
  3. **Next steps** — tools from reverse `tool.relatedPosts` (max 3; static fallback limited to the 3 routes without a Sanity tool document) + knowledge hubs (max 2).
- Cross-module dedupe priority: entities → problems → tools → articles → paths → hubs.
- Added `lib/article-relationships.ts` (orchestrator), `lib/relationship-data.ts` (read-only queries), three server components; removed three legacy components.
- `getPostBySlug` now projects `relatedPosts` with `publishedAt`.
- Verification: 47/47 focused tests, 534 full-suite tests (529 pass; same 5 pre-existing failures + 1 suite), tsc/lint/build pass, 4 production-build pages inspected (3 blocks, 0 duplicates), mobile 390 px no overflow.
- Deferred: WEB-03E category URLs, WEB-03F Tool→Problem/tool→guide UI, WEB-03I broken links + breadcrumb a11y.

## WEB-03E summary

- Homepage category module renders **10** `/category/<slug>` links (was 40 `?category=` links, including 30 empty categories); zero query-style links.
- Article category chips link `/category/<slug>`; invalid/missing slugs render a non-link label.
- `getCategoriesWithCounts()` provides a single aggregated published-post count query (no N+1, drafts excluded).
- Verified: 10/10 category routes 200; canonical self; empty categories remain `noindex`; sitemap 10 categories matching homepage, 0 query URLs; legacy `/posts?category=` still 200 (no redirects added).
- Verification: 14/14 focused tests, 548 full-suite tests (543 pass; same 5 pre-existing failures + 1 suite), tsc/lint/build pass, mobile 390 px no overflow.
- Deferred: redirects from legacy query URLs, unknown-category soft-404 behaviour (pre-existing), category hierarchy UI.

## WEB-03F summary

- Tool pages now render **Tool → Problem** from `problem.relatedTools` (published only, title-sorted, cap 5) and **Tool → Guide** from `tool.relatedPosts` (cap 3), in two labelled modules: "Troubleshoot related problems" and "Related guides".
- Static `TOOL_LEARN_LINKS` fallback is used **only** for the 3 routes without a Sanity tool document (`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic`); those render "Related resources". Sanity-backed tools never fall back, even with empty `relatedPosts`.
- New pure orchestrator `lib/tool-relationships.ts`, async `ToolRelationships` data wrapper, presentational `ToolRelationshipGroups`; `CalculatorLayout` is now async with an optional `toolSlug`; 8 calculator pages plus `/setup-planner` and `/tools/diagnostic` wired.
- Cross-module href dedupe; modules with no data render nothing; the legacy "Learn more" heading was removed.
- Verification: 16/16 focused tests; full suite 564 tests (559 pass, same 5 pre-existing failures + 1 suite); tsc/lint/build pass; 12 tool routes checked (problems 5/3/2/1, guides 1–2, 0 bad hrefs, 0 duplicates, 0 page errors); mobile 390 px no overflow.
- Deferred: Problem → Entity/Parameter, WEB-03G entity connectivity, WEB-03H orphan detection, WEB-03I QA.

## WEB-03G summary

- Audit plus authorized apply: **only the 38 approved Sanity relationship mutations** were made; no schema, URL, SEO or publication change. Worktree remains at 37 entries, HEAD `56d3bde`.
- Entity → Article coverage remeasured: species 38/218, plants 26/62, **corals 0/48**, invertebrates 3/56, equipment 21/46; 0 authored-empty arrays and 0 broken/draft/wrong-type/duplicate references across 3,289 resolved relation targets.
- Entity → Problem: equipment remains the gap at **3/46**; species 131/218, plants 52/62, corals 36/48, invertebrates 42/56.
- Entity ↔ Entity and Inspiration data audited; existing authored links are valid. Inspiration plants/equipment remain **0/10**; there are **0** internal Post links in 430 entity bodies.
- UI verified on 10 representative routes across all five entity types plus Inspiration: all 200, 0 bad hrefs, 0 duplicates, 0 undefined links, 0 page errors, 390 px no overflow; WEB-03D/F modules intact.
- Record-level manifest prepared: **45 candidates** (14 invertebrate→article, 11 plant→article, 2 species→article, 11 equipment→problem, 3 inspiration→plant, 4 body-link annotations). Coral→article has **0** defensible candidates because the corpus contains no coral/reef/marine article.
- Checks: tsc/lint/build pass; full suite **564 tests / 559 pass**, same 5 pre-existing failures + `search.test.ts` suite failure; no delta vs WEB-03F.
- **Applied (2026-11-18):** fresh preflight passed **38/38**; all 38 authorized rows were applied and verified — 22 `relatedPosts`, 11 `relatedProblems`, 3 Inspiration `plants`, and 2 Portable Text link annotations. Post-write verification passed 38/38 with no unmodified-field, order, duplicate or visible-text change.
- **Coverage after apply:** invertebrate article docs 3→**9/56**, plant 26→**37/62**, species 38→**40/218**, equipment problem docs 3→**9/46**, Inspiration plants 0→**2/10**, entity body links 0→**2/430**. Coral remains 0/48.
- **A1-06:** **SKIPPED — MALFORMED TARGET SLUG**. Post `29185395-aafd-44b6-bb37-3f489d604a56` has slug `"Slug neocaridina-shrimp-reproduction-cycle"`, not the approved slug; it was not substituted and its slug was not changed.
- Runtime: 22 affected routes returned 200 with expected links, 0 bad hrefs, 0 relation duplicates, 0 page errors; both body anchors render; 390 px no overflow.
- Deferred: coral article gap, 178 species / 47 invertebrate / 25 plant / 25 equipment article gaps, 37 equipment documents without a problem link, WEB-03H, WEB-03I (including 3 hardening items).

## WEB-03H summary

- Read-only orphan/link-opportunity audit; **no Sanity writes, code/schema/URL/SEO changes, commit, push or deployment**. Worktree remains 37 entries at HEAD `56d3bde`.
- Audited **597 resources** (566 indexable + 31 excluded) across 14 families by crawling 589 rendered pages from the production build.
- Classification: **221 connected**, **255 hub/index discoverable**, **90 weakly connected**, **0 true orphans**, **0 sitemap-only**; 31 excluded (1 malformed post + 30 empty `noindex` categories).
- All 566 indexable resources returned HTTP 200. Sitemap has 579 URLs; 558/566 resources included. The `/collections` index and its eight child collection pages are valid but absent from the sitemap.
- Key patterns: 145/218 species and 29/48 corals are index-only; all 10 Inspiration records are hub-only; corals have **0 stored inbound data refs** and 0 related article links; 5 style pages have exactly one inspiration source.
- Findings for WEB-03I review: 3 broken internal links on the nitrate article (`/posts/www.aquamind.life/...`, 404), 8 collection sitemap omissions (plus the `/collections` index), a missing `/styles` index (404), and 4 duplicate link instances. No links were added or changed.
- Validation: 14/14 family samples confirmed source→target hrefs; query-only 0, fragment-only 1,405, external 167; stored inbound 3,414 with 0 unresolved targets.

## WEB-03I summary — PASS WITH FINDINGS

- Read-only final QA; **no code, tests, config, route, sitemap, metadata or Sanity changes**, no commit/push/deploy. Worktree remains 37 entries at HEAD `56d3bde`.
- Preflight passed: HEAD `56d3bde` = `origin/main`; WEB-03A–03H all PASS; root checkout pre-existing dirty state untouched.
- Focused relationship tests **77/77 pass**; `tsc` exit 0; lint exit 0; production build success. Stable full suite **564 tests / 559 pass**, same five known failures plus `search.test.ts` suite error. An initial parallel run lost a forks worker and timed out the security audit; targeted rerun passed 15/15, and `--maxWorkers=2` restored the historical totals. No new code failure.
- Re-ran WEB-03H crawl unchanged: **597 resources, 566 indexable, 221 connected, 255 hub/index, 90 weak, 0 true orphans, 0 sitemap-only, 31 excluded**; 589 pages crawled; all 566 indexable routes 200; sitemap 579 URLs; 558/566 resources included; 3 broken links, 4 duplicate instances, 0 query-only, 1,405 fragment-only, 167 external; 3,414 stored refs / 0 unresolved.
- Six QA areas verified: (1) three malformed Sanity markDefs on the nitrate article; (2) `/collections` + 8 children indexable but absent from sitemap; (3) `/styles` 404, style detail routes 200/indexed; (4) four cross-module duplicate links; (5) breadcrumb home icon lacks accessible name and relation metadata contrast fails; (6) crawl parity with WEB-03H.
- Remediation register has 13 findings with separate code, Sanity, SEO/policy, editorial, and test-debt approval paths. No fix was applied.
- Reports updated: `report/AQUAMIND_WEB_03I_FINAL_QA.md`, this checkpoint, `report/AQUA_BLOG_CURRENT_STATE.md`.

## WEB-03I Batch 1 summary

- Implemented the authorized breadcrumb fix only: `app/components/Breadcrumb.tsx` home link now has `aria-label="Home"`; new `tests/breadcrumb-component.test.tsx` verifies the accessible name.
- Verification: focused breadcrumb test **1/1 pass**; axe `link-name` cleared on 8 representative routes; home name `Home`; no empty links, duplicate IDs or bad ARIA refs; keyboard focus visible; 390 px no overflow.
- Checks: `tsc` exit 0, lint exit 0, build success; full suite **565 tests / 560 pass** (46 files), same five known failures + `search.test.ts` suite error; +1 test/pass vs WEB-03I baseline.
- Sanity QA-I-01 applied and verified: post `eb448f6d-5721-47bc-ad91-ae72eb0f2785`, preflight `_rev iFLxaooKU28Qx1ZcCIKLOe` matched; 3-row `ifRevisionId` patch applied successfully; new `_rev l1ZTnnTQaeW4iYMqld6zxP`. All three hrefs are exact, visible text/block keys/markDef keys/publication unchanged, and all destinations return HTTP 200.
- Worktree now **39 entries** (37 carry-over + modified Breadcrumb + new test); HEAD `56d3bde` unchanged.
- Batch 1 **PASS**. No sitemap, `/styles`, duplicate, contrast, heading, editorial, malformed-slug or test-debt work started.

## WEB-03I Consolidated Remediation summary

- Fixed the two genuine duplicate-link cases: `/hubs/planted-tank` no longer repeats `/collections/low-tech-planted` across two modules; `/tools/diagnostic` no longer repeats `/problems/diagnose` in its static fallback. The `/start-here` and `/hubs/aquarium-problems` repeats remain intentional and documented.
- Accessibility: retained the breadcrumb `Home` name; named the footer newsletter submit; changed footer/author headings to H3; fixed metadata/footer/cookie/hub/collection contrast; underlined the cookie-policy link; made decorative logos/thumbnails `alt=""`. Axe now reports **0 violations** on 8 representative routes.
- Added regression tests for hub duplicates, diagnostic fallback, footer a11y; focused set **88/88 pass**.
- Checks: tsc/lint/build pass; full suite **568 tests / 563 pass**, 48 files, same 5 known failures + `search.test.ts` suite error (+3 tests/pass vs Batch 1).
- Recrawl: **0 broken internal links**; 597 resources, 566 indexable, 221 connected, 254 hub/index, 91 weak, 0 true orphan, 0 sitemap-only, 31 excluded. Sitemap unchanged at 579 URLs / 558 resources; 8 collection pages remain policy-pending; `/styles` remains 404 pending product decision.
- No Sanity write, schema/content/URL/robots/canonical/sitemap change, commit, push or deploy. Worktree is **53 entries**; HEAD remains `56d3bde`.

## WEB-03I Policy Follow-up summary

- **Collections sitemap (approved):** added `/collections` and the 8 published setup collection routes derived from `SETUP_COLLECTION_SLUGS`. Sitemap grew **579 → 588 URLs**; all 566 indexable resources are now included. `fowlr` remains excluded.
- **Styles index (approved):** created server-rendered `/styles` with one H1, source-backed cards and exactly 8 links to the existing style detail routes. `/inspiration` now links to `/styles`. `/styles` is not in the sitemap because only collections were approved.
- **Validation:** focused policy tests **23/23 pass**; tsc/lint/build pass; full suite **571 tests / 566 pass** (49 files), same 5 known failures + `search.test.ts` error. All 9 collection routes and 8 style routes return 200, are self-canonical and indexable; sitemap has no duplicates/query URLs.
- **Accessibility:** `/styles` and representative collection page: axe 0 violations; mobile 390 px no overflow; focus visible. Two style detail pages retain a pre-existing “Style guide” contrast node (detail pages not modified).
- No Sanity/schema/content/URL-policy change; no commit, push or deploy. Worktree is **59 entries**; HEAD remains `56d3bde`.

## Side effects

WEB-03H and WEB-03I QA were read-only. WEB-03I Batch 1 made only the authorized breadcrumb code/test change and applied the approved 3-row Sanity `href` patch (post `eb448f6d-5721-47bc-ad91-ae72eb0f2785`, new `_rev l1ZTnnTQaeW4iYMqld6zxP`). The consolidated remediation made code/test changes for duplicate links and accessibility. The policy follow-up made only the approved sitemap and `/styles` index code/test changes. No Sanity write, schema change, content/publication change, redirect or unrelated URL policy change, commit, push, deployment or production release was performed. The only Sanity mutations in the workstream remain the authorized WEB-03G batch (38 rows) and the Batch 1 3 hrefs. Root checkout untouched.
