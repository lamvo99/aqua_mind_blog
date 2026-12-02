# AQUAMIND WEB-03I — FINAL INTERNAL-LINKING QA & REMEDIATION PLAN

**Phase:** WEB-03I
**Date:** 2026-11-18
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS WITH FINDINGS**
**Mode:** read-only QA. No application code, tests, configuration, routes, metadata, sitemap, content or Sanity data was changed. No commit, push or deployment.

---

## 1. Executive status

The accepted WEB-03A–03H implementation is intact and reproducible. Focused relationship tests pass, the full suite matches the historical baseline when run with bounded workers, and the production build succeeds. The WEB-03H crawl reproduced exactly: 597 resources, 566 indexable, 221 connected, 255 hub/index discoverable, 90 weakly connected, 0 true orphans, 0 sitemap-only.

Six findings require separately approved remediation: three malformed Sanity body links, missing collection sitemap entries, a missing `/styles` index, four cross-module duplicate links, breadcrumb/relationship accessibility issues, and the previously known weak-connectivity/content gaps. None is a blocker for the internal-linking architecture; none was fixed in this phase.

---

## 2. Preflight and baseline

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Root checkout | `main` at `48148ac`, pre-existing 505 dirty entries — untouched |
| Worktree | `tmp/core-impl-worktree` |
| Worktree HEAD | `56d3bde` (= `origin/main`) |
| Upstream | `origin/main` = `56d3bde` |
| Worktree entries before/after | **37 / 37** |
| Production | `56d3bde` deployment (unchanged) |
| Checkpoint before work | WEB-03A–03H **PASS**; WEB-03I Pending |
| Sanity access | published perspective, `useCdn:false`, read-only scripts only |

All WEB-03C/D/E/F/G carry-over changes were preserved. No file outside the three report deliverables was modified.

---

## 3. Regression and implementation integrity

### 3.1 Commands and outcomes

| Command | Result |
|---|---|
| `npx vitest run tests/relationship-model.test.ts tests/article-relationships.test.ts tests/article-relationship-components.test.tsx tests/category-links.test.ts tests/category-components.test.tsx tests/tool-relationships.test.ts tests/tool-relationship-components.test.tsx` | **77/77 pass**, 7 files, exit 0 |
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | success; production build generated |
| `npx vitest run` (first run) | 552 tests / 546 pass / 6 fail + 1 suite error — **environmental resource exhaustion**, not accepted as final |
| `npx vitest run --maxWorkers=2` (stable rerun) | **564 tests / 559 pass / 5 known failures + 1 known suite error**, 45 files, exit 1 |

The first full-suite run lost `tests/store-hooks.test.tsx` to a forks-worker startup timeout and timed out the 5-second security audit. A targeted rerun of `tests/security-audit.test.ts` + `tests/store-hooks.test.tsx` passed **15/15** in 28s. The bounded-worker rerun restored the exact historical totals. This is recorded as an environment/test-runner issue, **not** a code regression.

### 3.2 Known failures (unchanged)

| Test / suite | State |
|---|---|
| `tests/compare.test.ts > compare config > covers all four database types` | known failure |
| `tests/compatibility.test.ts > checkCompatibility > known compatible pair with no other issues → ok severity` | known failure |
| `tests/phase9-ux.test.ts > database hub > each category has a count` | known failure |
| `tests/phase9-ux.test.ts > navigation consistency > all databaseNav hrefs` | known failure |
| `tests/spec10n-integration.test.ts > compatibility-checker query` | known failure |
| `tests/search.test.ts` | known suite error: `Cannot find package '@/lib/search'` |

No test or production code was modified to make the suite green.

### 3.3 Architecture checks

- Article → Article: explicit `post.relatedPosts` remains primary; category fallback only when explicit yields zero valid targets; not additive.
- Article → Entity/Problem: reverse references render in separate labeled groups.
- Article → Tool: `tool.relatedPosts` remains the source; static fallback remains limited to the three routes without Sanity Tool documents.
- Article → Learning Path: actual `collection.steps[].post` membership.
- Tool → Problem: `problem.relatedTools`; Tool → Guide: `tool.relatedPosts` with the approved fallback policy.
- Cross-module dedupe and empty-module suppression remain intact.
- Category links remain `/category/<slug>`; empty categories remain suppressed/noindex.
- No new schema fields or unapproved relationship rules were found.

---

## 4. QA area 2.1 — three malformed nitrate links

**Source:** `/posts/why-is-my-aquarium-nitrate-always-high` (post `_id` `eb448f6d-5721-47bc-ad91-ae72eb0f2785`).

The rendered page contains three hrefs that resolve to `/posts/www.aquamind.life/posts/...` and return **404**:

| Block key | markDef key | Stored href |
|---|---|---|
| `e8a716e87c53` | `ba0ec710e0df` | `www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter` |
| `ae1362f30201` | `8418662dc151` | `www.aquamind.life/posts/cloudy-aquarium-water` |
| `12d70026ccbb` | `3b3b20d22d50` | `www.aquamind.life/posts/new-tank-syndrome` |

- **Root cause: confirmed Sanity content.** The three markDef hrefs lack the `https://` scheme. The browser treats them as relative paths under `/posts/`.
- **Rendering path:** `app/components/PortableText.tsx` renders `def.href` directly. It does not call `sanitizeInternalHref`.
- **Sanitizer behavior:** `sanitizeInternalHref` (`lib/relationship-model.ts:134`) would reject a value without a leading `/` or approved absolute site URL; it is not on the article-body render path.
- **Minimum fix:** add `https://` to the three Sanity markDefs (row-level content edit). A code-side normalization would be a separate hardening decision and is not recommended as the first fix.
- **Approval:** row-level Sanity edit approval; no URL/redirect change.

---

## 5. QA area 2.2 — collection sitemap coverage

`/collections` and all eight child routes return **200**, are `index,follow`, and have self-canonical metadata:

| Route | Status | Canonical | Robots | In sitemap |
|---|---|---|---:|---|
| `/collections` | 200 | `https://www.aquamind.life/collections` | index, follow | no |
| `/collections/beginner-freshwater` | 200 | self | index, follow | no |
| `/collections/nano-aquarium` | 200 | self | index, follow | no |
| `/collections/low-tech-planted` | 200 | self | index, follow | no |
| `/collections/shrimp-aquarium` | 200 | self | index, follow | no |
| `/collections/beginner-reef` | 200 | self | index, follow | no |
| `/collections/soft-coral` | 200 | self | index, follow | no |
| `/collections/nano-marine` | 200 | self | index, follow | no |
| `/collections/beginner-invertebrates` | 200 | self | index, follow | no |

`app/sitemap.ts` explicitly lists static paths, Sanity type entries, hubs, non-empty categories, `/learn` paths and styles; it has no setup-collection source. `fowlr` remains intentionally unpublished in `lib/collections.ts` and has no route.

**Classification:** all nine are **should be included** from a technical/readability standpoint, but sitemap inclusion is an SEO policy decision. Recommendation: add `/collections` and its eight children to the sitemap after approval; keep `fowlr` excluded. No change was made.

---

## 6. QA area 2.3 — `/styles` route

| Item | Finding |
|---|---|
| `/styles` | **404**; no title/canonical/robots |
| `/styles/<slug>` (8 routes) | 200, self-canonical, `index,follow`, in sitemap |
| Inbound links to `/styles` | none found in the sampled index/navigation pages; it is not a stale internally-linked URL |
| Style detail discovery | reachable from `/inspiration` and its inspiration records; `/inspiration` is the de facto index |
| Sitemap | style detail routes are included; `/styles` index is not |

**Classification:** **missing hub/index route**, not a retired or stale route. Options, in order:

1. Add `app/styles/page.tsx` as a style index (code/route change; best discoverability; needs approval).
2. Leave detail pages discoverable through `/inspiration` and explicitly document that `/styles` is not a route.
3. Redirect `/styles` → `/inspiration` (URL-policy change; not recommended because it discards a natural style index).

No route, redirect or navigation change was made.

---

## 7. QA area 2.4 — duplicate link instances

All four duplicates are **cross-module**, not repeated anchors within one module:

| Source route | Target | Sections / components | Assessment |
|---|---|---|---|
| `/hubs/planted-tank` | `/collections/low-tech-planted` | “Explore the database” collection card + “Go deeper” link | Redundant promotion of the same collection in two modules |
| `/start-here` | `/setup-planner` | “Set up and cycle your tank” + “Short on time?” CTA | Intentional CTA repetition; low risk |
| `/tools/diagnostic` | `/problems/diagnose` | Intro “open it in Problems” + “Related resources” card | Cross-module repetition; likely reducible |
| `/hubs/aquarium-problems` | `/problems/diagnose` | “Explore the database” card + “Start with the symptoms” CTA | Cross-module repetition; intentional emphasis |

The WEB-03D dedupe rule applies to article relationship modules; these hub/CTA repetitions do not violate that rule. Recommendation: if removal is desired, add page-level dedupe or remove the secondary CTA; this is a UX/code decision, not an orphan issue. No links were removed.

---

## 8. QA area 2.5 — accessibility

Automated axe checks were run on eight routes: article, species detail, tool, inspiration, hub, setup collection, diagnostic and diagnose. Manual DOM checks covered landmark names, duplicate IDs, ARIA references, heading hierarchy, link names, empty modules, keyboard focus and 390px overflow.

### 8.1 Confirmed findings

| Finding | Evidence | Scope |
|---|---|---|
| Breadcrumb home icon link has no accessible name | `<nav aria-label="Breadcrumb">` exists, but its first `<a href="/">` contains only an SVG with no text/aria-label/title | Every audited page; `Breadcrumb` component |
| Relationship metadata contrast | axe `color-contrast` reports 6–19 nodes per page, including `RelatedArticles` dates and `EntityResources` “Tool” labels | Relationship/article/entity/tool modules; design token issue |
| Heading order | axe `heading-order` reports one node per page from the author card (`H4` after `H2`) and footer `H4` sections | Global page sections, not relation module headings |
| Global icon-only search submit | `<button type="submit" class="...rounded-r-lg">` has no text/aria-label; axe `button-name` critical | Global search chrome |
| Inline cookie-policy link | axe `link-in-text-block` on `/posts/...`, `/inspiration/...`, `/hubs/...` | Cookie banner, not content links |
| Redundant image alt on logos | axe `image-redundant-alt` | Global header/footer logo |

### 8.2 Relationship-component checks that passed

- `RelatedArticles`, the article relationship blocks, `RelationshipSection`, `EntityResources`, `ToolRelationshipGroups` render headings with valid `aria-labelledby` references; no duplicate IDs were found.
- Empty relationship modules are not rendered; no empty heading/card remained.
- Article relation sections use H2 with H3 subgroups (“Related entities”, “Troubleshoot”, “Tools”, “Knowledge hubs”).
- Entity relationship modules have H2 headings and native anchor lists/cards.
- Tool relationship module uses a `<section aria-label="Tool relationships">` with H2 group headings.
- Keyboard focus is visible on related-article links (browser outline) and on relationship cards (`focus-visible:ring-2`); breadcrumb icon also receives a visible outline, but its name is missing.
- Mobile 390px: `scrollWidth = 390`, no horizontal overflow.

Axe results per route (violation IDs: `button-name`, `color-contrast`, `heading-order`, `image-redundant-alt`, `link-in-text-block`, `link-name`): article 6 IDs / 25 nodes; species 5 / 17; water-change tool 5 / 11; inspiration 6 / 12; hub 6 / 15; collection 5 / 17; diagnostic 5 / 12; diagnose 5 / 11. No relationship module produced duplicate IDs or invalid ARIA references.

**No accessibility fix was applied in this phase.** The breadcrumb name is the highest-confidence relationship-specific fix; the rest are global/design-system issues.

---

## 9. QA area 2.6 — crawl and link-graph regression

The WEB-03H audit script was preserved in `tmp/` and rerun unchanged against a clean production build. Current outputs matched the saved WEB-03H baseline **exactly** for counts, families, classifications, unknown links, query/fragment/external totals and unresolved data references.

| Metric | WEB-03H | WEB-03I rerun | Change |
|---|---:|---:|---|
| Resources audited | 597 | 597 | 0 |
| Indexable | 566 | 566 | 0 |
| Connected (2+ contextual sources) | 221 | 221 | 0 |
| Hub/index discoverable | 255 | 255 | 0 |
| Weakly connected | 90 | 90 | 0 |
| True orphans | 0 | 0 | 0 |
| Sitemap-only | 0 | 0 | 0 |
| Excluded | 31 | 31 | 0 |
| Rendered pages crawled | 589 | 589 | 0 |
| Sitemap URLs | 579 | 579 | 0 |
| Indexable resources in sitemap | 558 | 558 | 0 |
| Broken internal hrefs | 3 | 3 | 0 |
| Duplicate link instances | 4 | 4 | 0 |
| Query-only / fragment-only / external | 0 / 1,405 / 167 | 0 / 1,405 / 167 | 0 |
| Stored inbound refs / unresolved | 3,414 / 0 | 3,414 / 0 | 0 |

All 566 indexable routes returned 200. Empty categories remain noindex. The malformed Neocaridina post remains excluded and unmodified. No material regression from WEB-03H was found.

---

## 10. Prioritized remediation register

| ID | Finding | Evidence / affected routes | Root cause | User / SEO / a11y impact | Minimal remediation | Surface | Risk | Approval | Dependencies | Verification | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **QA-I-01** | 3 malformed article links (404) | `/posts/why-is-my-aquarium-nitrate-always-high`; three markDefs listed in §4 | Confirmed: Sanity hrefs lack `https://` | Readers hit 404; lost article journey | Prefix the 3 markDefs with `https://` | Sanity content | Low | Row-level Sanity edit approval | None | Rendered hrefs return 200; body text unchanged | **P1** |
| **QA-I-02** | `/collections` + 8 children absent from sitemap | §5 table; `app/sitemap.ts` | Confirmed: sitemap has no collection source | SEO discovery gap; pages already indexable | Add index + 8 routes to sitemap | Sitemap/policy | Low | SEO approval | Confirm collection indexation policy | Sitemap includes 9 URLs; no duplicate/query URLs | **P1** |
| **QA-I-03** | `/styles` returns 404 | §6; 8 detail routes 200 and indexed | Likely: missing index page; no stale links | No style overview; discoverability depends on `/inspiration` | Add `/styles` index or document inspiration-only path | Code/route/policy | Medium | Route/UX approval | Decide whether a style index is strategic | `/styles` 200 with 8 style links, or documented exemption | **P2** |
| **QA-I-04** | 4 cross-module duplicate links | §7 four source/target pairs | Confirmed: hub/CTA modules repeat targets | Minor redundancy; analytics noise | Dedupe at page level or remove secondary CTA | Code/UI | Low | UX approval | None | Each target once per page; no lost navigation | **P3** |
| **QA-I-05** | Breadcrumb home icon has no accessible name | `Breadcrumb` first link; all audited routes | Confirmed: SVG-only anchor | Screen-reader navigation ambiguity | Add `aria-label="Home"` (or visually hidden text) | Code | Low | Code approval | None | Axe `link-name` clears; accessible name present | **P1** |
| **QA-I-06** | Relationship metadata contrast failures | `RelatedArticles` dates, `EntityResources` labels; 6–19 nodes/page | Likely design tokens | Low-vision readability | Adjust text color tokens/contrast in relationship components | Code/design | Low–medium | Design approval | Token review | Axe `color-contrast` clears on affected nodes | **P2** |
| **QA-I-07** | Heading order violations | Author card H4 after H2; footer H4 sections | Confirmed markup | Minor screen-reader structure issue | Change author/footer headings to valid levels | Code | Low | Code approval | None | `heading-order` clears; visual hierarchy preserved | **P3** |
| **QA-I-08** | All 10 Inspiration records hub-only; 5 style hubs one-sourced | §9 / WEB-03H: style↔inspiration pairs | Confirmed missing reverse links | Readers cannot move from style guide to real example | Add reciprocal style → inspiration links for 5 exact pairs | Editorial/content | Low | Editorial approval | None | Inspiration gets content inbound; styles ≥2 sources | **P2** |
| **QA-I-09** | 90 weak resources; 47 species, 9 corals, 10 invertebrates, 14 equipment hub-only patterns | WEB-03H inventory | Confirmed single-source dependency | Weak reader journeys, not orphan crawl failures | Add one second curated path per cluster, not mass links | Editorial/data | Medium | Editorial approval per batch | Collection/hub ownership | Weak count drops; no keyword-only links | **P2** |
| **QA-I-10** | Coral content gap: 0/48 article links, 0 stored inbound refs | WEB-03G/03H | Confirmed missing marine content | No next-step care path for corals | Publish coral/reef care content; do not add freshwater links | Editorial/content | Medium | Editorial approval | Content plan | Coral pages gain relevant article/data paths | **P2** |
| **QA-I-11** | Malformed post slug excluded | Post `29185395-aafd-44b6-bb37-3f489d604a56` | Confirmed malformed slug | One post non-canonical/not in sitemap | Separate slug/content decision; do not repair here | Sanity/URL policy | Medium | Explicit content/URL approval | Editorial decision | Canonical route and sitemap policy decided | **P3** |
| **QA-I-12** | Global search submit has no name; inline cookie link contrast | axe `button-name`, `link-in-text-block` | Confirmed global chrome | Screen-reader/keyboard ambiguity | Add accessible name; style inline link | Code/design | Low | Code/design approval | None | Axe critical/serious findings clear | **P3** |
| **QA-I-13** | Known test failures + search suite error | §3.2 exact names | Pre-existing/technical debt | CI signal noise | Dedicated test-remediation phase | Tests/code | Low | Separate approval | None | Suite green or known failures explicitly accepted | **P3** |

### 10.1 Safe code-only candidates (later phase)

QA-I-03 (route/index), QA-I-04 (dedupe), QA-I-05 (breadcrumb name), QA-I-06 (contrast), QA-I-07 (heading order), QA-I-12 (global search name). None were implemented here.

### 10.2 Sanity/content changes requiring explicit row-level approval

QA-I-01 (3 hrefs), QA-I-11 (malformed slug decision), and any future editorial link/data additions. Do not batch these with code approvals.

### 10.3 URL / redirect / canonical / sitemap / indexability decisions

QA-I-02 (collection sitemap), QA-I-03 (style index or documented exemption), QA-I-11 (malformed slug). Each needs a separate policy decision.

### 10.4 Editorial/content opportunities

QA-I-08 (style ↔ inspiration), QA-I-09 (90 weak resources), QA-I-10 (coral content). These are reader-journey recommendations; no mass linking and no keyword-only inference.

### 10.5 Known pre-existing failures / unrelated debt

QA-I-13: five known test failures and `search.test.ts`; QA-I-12 global chrome accessibility. Not caused by WEB-03A–03H.

---

## 11. Actions not taken

- Did not edit the three Sanity hrefs, the malformed post slug, or any relationship/content record.
- Did not add `/collections` or its children to the sitemap.
- Did not create, redirect or modify `/styles`.
- Did not remove duplicate links or change hub/CTA modules.
- Did not apply accessibility fixes.
- Did not change tests, application code, configuration, routes, metadata, sitemap generation or content.
- Did not commit, push, merge, rebase, reset, clean, stash, deploy or run a mutating production request.
- Did not start a remediation phase.

---

## 12. Evidence gaps and limitations

- Search is client-side; `/search` results are not crawlable. `/search` is treated as an index page, not an orphan target.
- The crawl counts stored data relationships separately from rendered links; a stored reference is not assumed to render.
- Sitemap inclusion for generated setup collections is a policy decision; technical indexability is verified, policy intent is not.
- `/styles` product intent is unknown; the audit distinguishes the missing index from a stale-link claim.
- Axe covered eight representative routes; manual checks covered landmarks, IDs, ARIA refs, headings, focus and mobile. No screen-reader session was performed.
- The first full-suite run hit a forks-worker timeout and a 5-second security-audit timeout under load; the stable bounded-worker rerun matched the historical baseline. Treat the first run as environmental, not a code regression.
- No source or Sanity mutation occurred, so no post-change crawl comparison exists by design.

---

## 13. Recommendation for the next separately approved phase

Approve remediation in small, separate batches:

1. **P1 content:** fix the three Sanity markDefs in the nitrate post.
2. **P1 accessibility:** add the breadcrumb home accessible name.
3. **P1/P2 SEO:** decide and, if approved, add `/collections` + eight children to the sitemap.
4. **P2 product:** decide whether to add a `/styles` index.
5. **P2/P3 editorial:** approve the five style ↔ inspiration pairs and the coral content plan before any weak-link batch.
6. **P3 cleanup:** dedupe the four cross-module links, fix heading order, and address global search/cookie accessibility.
7. **P3 test debt:** schedule a separate test-remediation decision for the five known failures and `search.test.ts`.

WEB-03I stops here. No remediation is started automatically.

---

**Final status: PASS WITH FINDINGS** — accepted implementation verified; six QA areas rechecked; crawl parity with WEB-03H; no code, Sanity, route, sitemap or deployment changes.

---

## Consolidated remediation (2026-11-19)

A separately authorized consolidated remediation completed the safe in-scope duplicate-link and accessibility fixes. Axe reports **0 violations** on the 8-route representative set, and the recrawl reports **0 broken internal links**. Policy-dependent collection sitemap and `/styles` decisions remain unmodified.

See `report/AQUAMIND_WEB_03I_CONSOLIDATED_REMEDIATION.md` for implemented changes, validation, crawl comparison and required decisions.