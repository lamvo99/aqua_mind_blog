# AQUAMIND INTERNAL LINK — CURRENT STATE (WEB-03A)

**Phase:** WEB-03A — Existing Link Inventory (read-only)
**Date:** 2026-11-17
**Production:** https://www.aquamind.life
**Production commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** PASS (inventory complete; no changes made)

---

## 1. Execution metadata

| Item | Value |
|---|---|
| Repo path | `F:\AquaMind\aqua_mind_blog` |
| Code inspected | `tmp/core-impl-worktree` (clean checkout) |
| Branch | detached `HEAD` |
| HEAD | `56d3bde6e0fe0833dc134c3f62a62084e8907eec` |
| `origin/main` | `56d3bde6e0fe0833dc134c3f62a62084e8907eec` |
| Worktree status | **clean (0 entries)** before and after |
| Production baseline | confirmed: latest GitHub Production deployment = `56d3bde` (2026-11-16T05:05Z) |
| Instructions consulted | `AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md`, `AQUAMIND_WEB_02_INFORMATION_ARCHITECTURE_AUDIT.md`, `report/AQUA_BLOG_CURRENT_STATE.md`, SEO Phase 02 reports/checkpoints |
| `AGENTS.md` / `CLAUDE.md` | **not present** in repo root or worktree (documented; no contradictory instructions found) |
| Root checkout | dirty by design (pre-existing user work, 485 entries); **not used for code inspection and not modified** |

Sanity was read-only (published perspective; anonymous client for public counts). No secrets printed. No writes of any kind.

---

## 2. Executive summary

### 2.1 Already implemented (source-confirmed)

1. **Global navigation** — navbar with 9 primary destinations, 11 database destinations and 12 tool destinations; footer with 14 links (`lib/navigation.ts:6-53`, `app/components/footer.tsx:9-33`).
2. **Homepage hub grid** — 7 hub links plus articles/categories/finder CTAs (`app/page.tsx:141-147,184`).
3. **Start Here** — 14 curated links to articles, a problem, a tool, a database index and inspiration (`app/start-here/page.tsx:25-82`).
4. **Article contextual links** — Portable Text renders link marks from `markDefs` (`app/components/PortableText.tsx:14-26`); the public corpus contains **58 non-null link marks across 21 of 36 posts**: 54 internal article links, 3 malformed host-relative links (see G1) and 1 external EPA PDF.
5. **Article relationship modules** — explicit reverse entity/problem links (`RelatedDatabase`, limit 4), hub links (`KnowledgeHubLinks`), category-keyword resources (`RelatedResources`), category-derived related posts (`RelatedPosts`, 3) (`app/posts/[slug]/page.tsx:220-227`).
6. **Entity pages** — explicit related articles, related problems, suitable equipment, compatibility lists, parent species, hub links (`app/species/[slug]/page.tsx:173-179`; plants/corals/invertebrates/equipment equivalents).
7. **Problems** — related articles and related tools rendered as "Recommended"; diagnosis wizard links results to problem pages (`app/problems/[slug]/page.tsx:87-103`; `DiagnosisWizard.tsx:115`).
8. **Tools** — 10 calculator pages render "Related tools" and "Learn" links through a shared layout and a hardcoded map (`lib/related.ts:88-131`, `CalculatorLayout.tsx:56-79`).
9. **Learning paths** — 15 steps, 8 article + 7 tool references; every step has a working CTA (`app/learn/[slug]/page.tsx:26-30`; `LearningPathChecklist.tsx:97-138`).
10. **Breadcrumbs** — present on all inspected route families (`app/components/Breadcrumb.tsx`), with correct parent hubs for entities (`Home > Database > Type > Entity`), problems, tools, learn, collections, hubs.

### 2.2 Partially implemented

| Area | State |
|---|---|
| Article → Entity | Only reverse references (entity `relatedPosts` pointing at the article) via `RelatedDatabase`, capped at 4. No explicit article→entity field. |
| Article → Problem | Same reverse-reference path; no dedicated module. |
| Article → Tool | `RelatedResources` keyword rules only (generic); no explicit article→tool field. |
| Article → Learning Path | Only generic `/learn` link from `RelatedResources`; no article→specific path link. |
| Resource → Learning Path | Only tools (3 of 4 paths have tool reverse links); articles have no reverse path link; nitrogen-cycle path has no reverse link. |
| Inspiration → Plants/Equipment | Module code exists and is conditional, but **0 of 10** inspiration documents have plant/equipment references, so it never renders. |
| Category hub inbound links | Homepage/articles link `?category=` query URLs instead of `/category/<slug>`; category pages are only linked from sibling category pages + sitemap. |
| Entity contextual links | Entity `knowledgeBody` contains **0** contextual links across all 430 entity documents. |
| Tool data model | `tool.relatedPosts` is populated on 9/9 tool docs but **unused**; tool guides are hardcoded in `lib/related.ts`. |

### 2.3 Missing / not verifiable

- No explicit `article → problem`, `article → tool`, `article → entity`, or `article → learning-path` schema fields (only `post.relatedPosts`, which the post page does not use).
- No problem → entity/parameter relationship field; problems connect only to articles and tools.
- **3 malformed internal links** on one article (missing scheme) resolve to 404.
- Breadcrumb home icon link has no accessible name.
- Full orphan detection was **not measured by crawl**; conclusions about weak inbound links are source-based only.
- Direct Search Console / backlink data not used in this phase.

### 2.4 Source-confirmed vs historical claims

Everything in this report marked with a file/line is source- or data-confirmed. Older reports claiming "related posts implemented" and "breadcrumbs implemented" are correct but incomplete: `post.relatedPosts` exists in schema yet is unused; `tool.relatedPosts` exists and is unused; `category.parentCategory` exists (39/40) and is unused.

---

## 3. Route and relationship inventory

### 3.1 Route families

| Family | Route | Source file | Primary link sources |
|---|---|---|---|
| Home | `/` | `app/page.tsx` | hub grid, latest posts, categories (query URLs), finder |
| Articles list | `/posts` | `app/posts/page.tsx` + `PostsPageClient.tsx` | PostCard links, category modal (buttons) |
| Article detail | `/posts/[slug]` | `app/posts/[slug]/page.tsx` | body links, RelatedPosts, RelatedDatabase, KnowledgeHubLinks, RelatedResources |
| Category | `/category/[slug]` | `app/category/[slug]/page.tsx` | sibling categories, related database/tools, article cards |
| Start Here | `/start-here` | `app/start-here/page.tsx` | 14 curated links |
| Learn list/detail | `/learn`, `/learn/[slug]` | `app/learn/page.tsx`, `app/learn/[slug]/page.tsx` | path cards, step CTAs |
| Database hub | `/database` | `app/database/page.tsx` | search, finder, collections, wiki, hubs, 6 entity hubs |
| Wiki | `/wiki` | `app/wiki/page.tsx` + `WikiHub.tsx` | category/entry links (client-heavy) |
| Entity hubs | `/species`, `/plants`, `/corals`, `/invertebrates`, `/equipment` | `app/*/page.tsx` | entity cards, breadcrumbs |
| Entity detail | `/species/[slug]` etc. | `app/*/[slug]/page.tsx` | breadcrumbs, relation modules, hub links |
| Problems | `/problems`, `/problems/[slug]`, `/problems/diagnose` | respective pages | article/tool links, wizard results |
| Tools | `/tools/*`, `/setup-planner`, `/finder` | `app/tools/*/page.tsx` | related tools, learn links, entity results |
| Hubs | `/hubs`, `/hubs/[slug]` | `app/hubs/*` | articles, database links, next step |
| Collections | `/collections`, `/collections/[slug]` | `app/collections/*` | entity groups, tools, finder |
| Inspiration / styles | `/inspiration`, `/inspiration/[slug]`, `/styles/[slug]` | `app/inspiration/*`, `app/styles/*` | style cards, plants/equipment/posts (data-dependent) |

### 3.2 Data model and selection methods

| Method | Where | Notes |
|---|---|---|
| Explicit references | `post.relatedPosts` (schema 36), `species.relatedPosts/relatedProblems/...`, `problem.relatedPosts/relatedTools`, `tool.relatedPosts`, `collection.steps[].post/tool`, `inspiration.plants/equipment/relatedPosts` | Some fields are unused (see §2.2) |
| Reverse references | `getDatabaseItemsReferencingPost` — any entity/problem that references the post (`lib/database.ts:421-438`) | Drives article→entity/problem |
| Category-derived | `getRelatedPosts` — same category, newest 3 (`lib/posts.ts:101-124`) | Not tag-based; ignores `post.relatedPosts` |
| Tag/category hub matching | `HUB_DEFINITIONS` match functions (`lib/hubs.ts:84-206`) | Produces article→hub links |
| Keyword rules | `CATEGORY_RULES` for `RelatedResources` (`lib/related.ts:7-71`) | Produces generic article→tool/entity/learn |
| Hardcoded map | `TOOL_LEARN_LINKS` (`lib/related.ts:88-131`) | Produces tool→guide/path links |
| Editorial body links | Portable Text `markDefs[].href` | 58 links; article-only destinations |

### 3.3 Public data coverage (anonymous/published perspective)

| Type | Docs | With related posts | With problems | With equipment | Notes |
|---|---:|---:|---:|---:|---|
| Post | 36 | 23 (explicit, unused) | — | — | 180 link marks, 58 real links, 21 posts with links |
| Species | 218 | 38 | 131 | 131 | compatibility entries 2 |
| Plants | 62 | 26 | 52 | 52 | — |
| Corals | 48 | **0** | 36 | 36 | no article links |
| Invertebrates | 56 | 3 | 42 | 3 | sparse equipment |
| Equipment | 46 | 21 | 3 | 1 compatible | sparse problems/compat |
| Problems | 43 | 20 | — | — | relatedTools 16 |
| Tools | 9 | 9 (unused) | — | — | 12 tool routes total |
| Collections | 4 | — | — | 15 steps: 8 post + 7 tool | all 4 have resources |
| Inspiration | 10 | 9 | — | **0 plants / 0 equipment** | entity modules never render |

---

## 4. Link graph matrix

| From | To | Current | Evidence (file/schema/query) | Method | Gap / note |
|---|---|---|---|---|---|
| Homepage | Hub | **Yes** | `app/page.tsx:141-147` (database, collections, problems, tools, inspiration, learn, wiki) | Static grid | No direct entity hubs (`/species` etc.); routed via `/database` |
| Hub | Supporting content | **Yes** | `app/database/page.tsx:118`; `app/hubs/[slug]/page.tsx:111-131,176`; `app/tools/page.tsx:59`; `app/problems/page.tsx:60,70` | Static lists + definitions | Hubs exist only for water/planted/problems/equipment |
| Article | Hub | **Yes (match-based)** | `app/posts/[slug]/page.tsx:72,222`; `lib/hubs.ts:271-280` | Tag/category matching | Not explicit; a hub link can exist without the hub qualifying (all 4 currently 200) |
| Article | Article | **Yes** | `RelatedPosts` (`app/components/RelatedPosts.tsx:10`; `lib/posts.ts:101-124`), body links (`PortableText.tsx:14-26`) | Category-derived + editorial | Explicit `post.relatedPosts` (23/36 populated) unused; body links all target articles |
| Article | Entity | **Partial** | `RelatedDatabase` (`app/posts/[slug]/page.tsx:220`; `lib/database.ts:421-438`), `RelatedResources` rules | Reverse refs + keyword rules | No explicit article→entity field; capped at 4; only if entity references article |
| Article | Problem | **Partial** | Same reverse-ref module (problems included in query) | Reverse refs | No dedicated problem module; 20/43 problems reference articles |
| Article | Tool | **Partial** | `RelatedResources` (`app/posts/[slug]/page.tsx:224`; `lib/related.ts:7-71`) | Keyword rules | Generic (e.g. filters article → pump-flow/lighting); no explicit article→tool field |
| Article | Learning Path | **Weak** | `RelatedResources` only returns generic `/learn` | Keyword rules | No specific `/learn/<slug>` link; 0 contextual links to `/learn` |
| Entity | Article | **Yes** | `RelatedArticles` on all entity detail pages (`species:178`, `plants:127`, `corals:166`, `invertebrates:161`, `equipment:159`) | Explicit `relatedPosts` | Corals 0/48; invertebrates 3/56 |
| Entity | Entity | **Yes** | `RelationshipSection`/`CompatibilityList` (`species:173-175`, plants:124, corals:163, inv:158, equipment:157) | Explicit refs | Species compatibility structured entries only 2/218 |
| Entity | Problem | **Yes** | `RelationshipSection` (`species:176`, plants:125, corals:164, inv:159, equipment:156) | Explicit `relatedProblems` | Equipment only 3/46 |
| Problem | Article | **Yes** | `app/problems/[slug]/page.tsx:52,91-95` | Explicit `relatedPosts` | 20/43 |
| Problem | Entity / Parameter | **Partial** | No entity/parameter field; only via related articles | — | Parameters are not modeled as link targets |
| Problem | Tool | **Yes** | `app/problems/[slug]/page.tsx:96-100` | Explicit `relatedTools` | 16/43 |
| Tool | Article / Guide | **Yes** | `TOOL_LEARN_LINKS` (`lib/related.ts:88-131`); `CalculatorLayout.tsx:70-85` | Hardcoded map | 10/11 calculator pages; `tool.relatedPosts` unused |
| Learning Path | Resource | **Yes** | `app/learn/[slug]/page.tsx:26-30`; `LearningPathChecklist.tsx:131-138` | Explicit step refs | 15/15 steps linked (8 posts, 7 tools); no entity/problem steps |
| Resource | Learning Path | **Partial** | `TOOL_LEARN_LINKS` (3 paths) | Hardcoded | Nitrogen-cycle path has no reverse link; articles only link `/learn` |
| Inspiration | Entity / Setup Guide | **Weak** | `app/inspiration/[slug]/page.tsx:115,127,147` | Explicit refs | 0/10 have plants or equipment; only related articles (9/10) + style link |
| Breadcrumb | Parent hub | **Yes** | Entity: `species:92` etc.; problems: `problems/[slug]:62`; tools: `CalculatorLayout.tsx:39`; category: `category/[slug]:96-100` | Static per route | Breadcrumb home link lacks accessible name (`Breadcrumb.tsx:11-13`) |

---

## 5. Existing components and data model

### 5.1 Reusable components

| Component | Used by | Behaviour | Evidence |
|---|---|---|---|
| `RelatedPosts` | Article detail | Category-based, 3 newest; hides when empty | `app/components/RelatedPosts.tsx:10-13` |
| `RelatedArticles` | All entity types, problems | Explicit `relatedPosts`, filters drafts/missing/published, dedupes, max 3 | `app/components/RelatedArticles.tsx:17-20`; `lib/article-links.ts:82-110` |
| `RelatedDatabase` | Article detail | Reverse refs across species/plant/coral/equipment/invertebrate/problem, max 4 | `app/components/RelatedDatabase.tsx:6-8` |
| `KnowledgeHubLinks` | Articles, all entities, problems | Static hub definition links | `app/components/KnowledgeHubLinks.tsx:9-28` |
| `RelatedResources` | Article detail, category pages | Keyword-rule resources (database/tool/learn) | `lib/related.ts:77-86` |
| `RelationshipSection` | Entity detail | Explicit entity lists, hides when empty, filters drafts by slug | `app/components/database/RelationshipSection.tsx:31-44` |
| `CompatibilityList` | Species/invertebrates | Structured compatibility entries with conditions/confidence | `app/components/database/CompatibilityList.tsx:30-77` |
| `Breadcrumb` | ~30 routes | Home icon + crumbs, anchors | `app/components/Breadcrumb.tsx:9-27` |
| `PostCard` | Lists/related | Semantic anchor card to `/posts/<slug>` | `app/components/PostCard.tsx:19-20` |

### 5.2 Schema reference fields and usage

| Schema | Field | Target | Used in render? |
|---|---|---|---|
| `post` | `relatedPosts` | post | **No** (schema `post.ts:36`; post page uses category-derived instead) |
| `post` | `categories`, `author` | category/author | Yes (category chips, author box) |
| `species` | `relatedPosts`, `relatedProblems`, `compatiblePlants`, `compatibleInvertebrates`, `suitableEquipment`, `parentSpecies` | various | Yes |
| `species` | `compatibleSpecies[]` | species (object with ref) | Yes (only 2 docs populated) |
| `plant`/`coral`/`invertebrate` | `relatedPosts`, `relatedProblems`, `suitableEquipment` | post/problem/equipment | Yes |
| `equipment` | `relatedPosts`, `relatedProblems`, `compatibleEquipment` | post/problem/equipment | Yes |
| `problem` | `relatedPosts`, `relatedTools` | post/tool | Yes |
| `problem` | — | no entity/parameter field | Gap |
| `tool` | `relatedPosts` | post | **No** (hardcoded map used instead) |
| `collection` | `steps[].post`, `steps[].tool` | post/tool | Yes |
| `inspiration` | `plants`, `equipment`, `relatedPosts` | plant/equipment/post | Posts yes; plants/equipment 0 populated |
| `category` | `parentCategory` | category | **No** (39/40 populated, unused) |

### 5.3 Derived vs explicit vs editorial

- **Explicit:** entity/problem/article references, learning-path steps, inspiration links.
- **Derived:** article→article by category; article→hub by tag/category; article→tool/learn by keyword rules.
- **Editorial:** 58 body links (Portable Text), all article→article, authored as absolute `https://www.aquamind.life/posts/...` URLs.

### 5.4 Duplicate functionality

- Two article→article mechanisms: editorial body links and category-derived RelatedPosts; explicit `post.relatedPosts` is a third, unused.
- Two tool→article mechanisms: hardcoded `TOOL_LEARN_LINKS` and unused `tool.relatedPosts`.
- Article page renders four relationship blocks (`RelatedDatabase`, `KnowledgeHubLinks`, `RelatedResources`, `RelatedPosts`) that can repeat the same destination (e.g. `/equipment` appears via RelatedResources and elsewhere); no block-level dedupe exists between modules.

---

## 6. Risk and gap register

| ID | Risk | Evidence | Confidence |
|---|---|---|---|
| G1 | **3 broken internal links** on `/posts/why-is-my-aquarium-nitrate-always-high` — hrefs lack `https://` and resolve to `/posts/www.aquamind.life/...` → 404 | Sanity markDefs `www.aquamind.life/posts/{mini-cycle…, cloudy-aquarium-water, new-tank-syndrome}`; production HTML; 404 verified | **CONFIRMED** |
| G2 | Homepage links **40 query-param URLs** (`/posts?category=…`), including ~30 categories with zero posts; category hub pages are not linked instead | `app/page.tsx:109`; production home 40 links; anonymous category counts (10 with posts, 30 empty) | **CONFIRMED** |
| G3 | `/category/<slug>` pages have **no inbound links** outside sibling categories + sitemap | `/category/` literal only in `app/category/[slug]/page.tsx:178` and sitemap; post/home use `?category=` | **CONFIRMED (source-level)** |
| G4 | `post.relatedPosts` and `tool.relatedPosts` are populated but **never rendered** | 23/36 posts, 9/9 tools populated; no projection/usage | **CONFIRMED** |
| G5 | Article→learning-path is **generic only**; nitrogen-cycle path has no reverse link | `lib/related.ts` rules (`/learn` generic); `TOOL_LEARN_LINKS` lacks nitrogen path | **CONFIRMED** |
| G6 | **Corals have zero related articles**; invertebrates 3/56; equipment problems 3/46 | Sanity counts (§3.3) | **CONFIRMED** |
| G7 | **Inspiration entity links never render** (0 plants, 0 equipment) although code supports them | `app/inspiration/[slug]/page.tsx:115,127`; data counts 0/10 | **CONFIRMED** |
| G8 | Entity pages have **no contextual body links** (0 across 436 docs) | Sanity `knowledgeBody` scan | **CONFIRMED** |
| G9 | Breadcrumb home icon link has **no accessible name** | `Breadcrumb.tsx:11-13`; production HTML `<a href="/"><svg aria-hidden=…>` | **CONFIRMED** |
| G10 | `category.parentCategory` (39/40) is unused; category hierarchy not rendered | schema `category.ts:24`; zero code refs | **CONFIRMED** |
| G11 | `getHubLinksForPost`/`getHubLinksForEntity` can emit a hub link even if that hub fails the ≥3-article qualification and its page does not exist | `lib/hubs.ts:271-280`; qualification in `buildHub` 214-220 | **POSSIBLE** (all 4 hubs currently 200) |
| G12 | Article page carries 4 relationship modules + comments + newsletter; mobile length may be heavy | `app/posts/[slug]/page.tsx:214-227` | **NOT VERIFIED** (no visual audit) |
| G13 | Orphan pages cannot be confirmed without a crawl; only sampled inbound evidence | Source-level links; no crawl performed | **NOT VERIFIED** |
| G14 | `/database` links to `/search` (noindex utility page) in a primary card | `app/database/page.tsx:75` | **CONFIRMED (minor)** |
| G15 | Body links are authored as absolute URLs; inconsistent with the rest of the app (relative links) and fragile if the host changes | 54/58 body links; e.g. `why-is-my-aquarium-nitrate…` malformed variants | **CONFIRMED (hygiene)** |

No evidence of any page being a true orphan was established; sitemap inclusion is present for all indexable routes.

---

## 7. WEB-03B–03I recommendations (proposal only)

Ordered by dependency and risk. Nothing implemented in this phase.

### 7.1 Minimal, existing-field fixes

| Step | Action | Uses existing fields? | Risk |
|---|---|---|---|
| 1 (03I) | Fix the 3 malformed hrefs on the nitrate article (editorial) and add an href-validation check to the content workflow | Yes (body markDefs) | Low |
| 2 (03E) | Replace homepage/article `?category=` links with `/category/<slug>` where a public category page exists; keep query links only for filters without hubs | Yes | Low–medium (URL change) |
| 3 (03G) | Use `post.relatedPosts` in `RelatedPosts` when populated, falling back to category logic; same for `tool.relatedPosts` | Yes (already populated) | Low |
| 4 (03B) | Publish the matrix from §4 as the approved target state, marking derived vs explicit relationships | — | None |
| 5 (03C) | Decide which relationships become explicit: article→entity/problem/tool/path; tool→article; problem→entity | Needs schema decision | Medium |
| 6 (03D) | Only then add components (`RelatedEntities`, `RelatedTools`, `RelatedProblems`) if explicit fields are approved | — | Medium |
| 7 (03F) | Add problem→parameter/entity surface (new field needed) and a clear "next action" link | New schema field | Medium |
| 8 (03H) | Add a build-time audit script that counts inbound links per indexable route (uses sitemap + source/HTML) | New script only | Low |
| 9 (03G) | Fill coral/invertebrate/equipment relation data and inspiration plants/equipment, or hide the modules (already conditional) and document the gaps | Data/editorial | Medium |
| 10 (03I) | Add `aria-label="Home"` to the breadcrumb home link; verify focus states on card links | Yes | Low |

### 7.2 Schema changes (proposals only)

- `post`: `relatedProblems[]`, `relatedTools[]`, `relatedEntities[]`, `learningPaths[]` (only if 03C confirms explicit relationships are needed).
- `problem`: `relatedEntities[]`, `relatedParameters[]`.
- `inspiration`: keep `plants`/`equipment`; populate them before adding more fields.
- Do **not** add fields until steps 2–4 prove the existing ones are insufficient.

### 7.3 Recommended sequence

`03I quick fixes → 03B matrix approval → 03E hub/category connectivity → 03G explicit-reference rendering → 03C model decisions → 03D components → 03F problem loop → 03H orphan audit`

### 7.4 WEB-03B readiness

WEB-03B (link graph matrix) can begin safely: baseline is clean, the inventory is complete, and the target matrix can be agreed without schema changes. Implementation must wait for approval.

---

## 8. QA and no-change statement

### 8.1 Checks executed

| Check | Result |
|---|---|
| Repository/branch/HEAD/origin | `56d3bde` = `origin/main`; detached HEAD |
| Worktree status | clean (0 entries) before/after |
| Production deployment | latest Production deployment `56d3bde` (GitHub API) |
| Source inventory | 15 route families (listed in §3.1); components and libs listed in §5 |
| Sanity counts (anonymous) | 36 posts, 218 species, 62 plants, 48 corals, 56 invertebrates, 46 equipment, 43 problems, 9 tools, 4 collections, 10 inspiration, 40 categories |
| Schema reference audit | 12 schema files; reference fields listed in §5.2 |
| Production link counts | 10 representative URLs fetched; 28–90 anchors each, 0 external except editorial, 0 empty hrefs |
| Broken-link spot check | 3 malformed hrefs confirmed → 404 |
| Build/tests | not run — no code change was made in this phase |

### 8.2 Limited / unavailable

- No crawl of the full site; no complete inbound-link count per URL.
- No Search Console data used for this phase.
- Sanity history/backlink tooling not required.
- `AGENTS.md` absent (repo relies on specs + current-state docs).

### 8.3 No-change statement

- No source, configuration, schema, content, test, lockfile or generated file was modified.
- No Sanity create/patch/publish/delete; all queries read-only and anonymous unless noted.
- No commit, push, branch, deployment, rollback, redirect, DNS or environment change.
- Worktree remains clean at `56d3bde`; the only new file is this report.

---

## 9. Evidence files

| Artifact | Content |
|---|---|
| `tmp/w03a-data-counts-anon.out.txt` | Public document/relationship counts |
| `tmp/w03a-link-targets2.out.txt` | 58 body links, destination classification |
| `tmp/w03a-other-hrefs.cjs` output | Malformed/external href list |
| `tmp/w03a-prod-links.json` | Anchor counts for 10 production URLs |
| `tmp/w03a-nitrate.html` | Production page containing the 3 malformed links |
| `tmp/w03a-species.html`, `tmp/w03a-filters.html` | Rendered module/breadcrumb evidence |
| `tmp/w03a-sitemap.xml` | 578-URL sitemap, hub/category membership |
| `tmp/w03a-cats.out.txt` | Category counts (token) and published-only comparison |
| `tmp/w03a-field-usage.out.txt` | Field/component usage map |
