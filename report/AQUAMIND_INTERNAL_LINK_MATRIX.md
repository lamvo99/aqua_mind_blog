# AQUAMIND INTERNAL LINK — LINK GRAPH MATRIX (WEB-03B)

**Phase:** WEB-03B — Link Graph Matrix (architecture/design, read-only)
**Date:** 2026-11-17
**Baseline commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Production:** https://www.aquamind.life (deployment of the baseline commit)
**Status:** PASS
**Inputs:** WEB-03 specification, WEB-02 IA audit, WEB-03A current-state report, current source/schema/GROQ
**Deliverable:** this report only

---

## 1. Executive summary

### 1.1 Status

WEB-03B is **PASS**. The current model **can support the Tier 1 and Tier 2 internal-link work without schema changes**. Three reverse relationships can be derived from existing fields:

1. Article → Tool, from `tool.relatedPosts` (9/9 tool documents populated, covering 8 articles).
2. Article → Learning Path, from `collection.steps[].post` (6 articles already in a path).
3. Tool → Problem, from `problem.relatedTools` (4 tools referenced across 16 problems).

The only genuinely missing relationship is **Problem → Entity/Parameter** (no field, and parameters are not modelled as documents). It is classified **PROPOSAL ONLY — NOT APPROVED** and is not required for WEB-03C.

### 1.2 Key architectural conclusions

1. **Hub connectivity is structurally sound** (navbar, footer, homepage, 4 knowledge hubs, 6 database hubs, breadcrumbs) but the **category layer is disconnected**: homepage and article chips link `?category=` query URLs, while `/category/<slug>` pages are only reachable from sibling categories and the sitemap.
2. **Two article→article mechanisms exist and a third is dormant**: editorial body links (54 internal), category-derived `RelatedPosts`, and the unused explicit `post.relatedPosts` (23/36 populated). The explicit field should become primary.
3. **Article→entity/problem works only as a reverse-reference side effect** (`RelatedDatabase`, max 4). It should be promoted to an explicit, labelled module group (Entities / Problems) without new fields.
4. **Tool relationships are hardcoded** in `lib/related.ts` although `tool.relatedPosts` already holds editorially chosen guides (9/9). The hardcoded map should become a fallback for non-Sanity tool routes only.
5. **Learning-path reverse links are derivable** from `collection.steps`; no new field needed.
6. **Inspiration entity links are data-empty** (0/10 plants/equipment), not code-missing. This is editorial data work, not architecture work.
7. **Entity body links are zero** across 430 entity documents; entity connectivity is module-based only. Gradual editorial linking is recommended, not automation.
8. **README of the link graph:** links must remain ordinary anchors, relative, non-query, draft-filtered and duplication-aware; the existing components already implement most of these behaviours.

### 1.3 Can implementation proceed without schema changes?

**Yes for WEB-03C–03I Tier 1/Tier 2 scope.** Proposed schema additions (Problem→Entity/Parameter, Inspiration→Livestock, optional Article→explicit entity/tool/path fields) are documented in §8.3 as **PROPOSAL ONLY**, to be decided only if the derived mechanisms prove insufficient after 03D–03G.

---

## 2. Scope, sources, and method

### 2.1 Baselines verified

| Item | Value |
|---|---|
| Repo | `F:\AquaMind\aqua_mind_blog` |
| Inspection target | `tmp/core-impl-worktree` (clean) |
| Worktree HEAD | `56d3bde6e0fe0833dc134c3f62a62084e8907eec` |
| `origin/main` | `56d3bde` (same) |
| Worktree status | **clean, 0 entries** before and after |
| Local root checkout | branch `main` at `48148ac` (stale), 489 pre-existing dirty entries — **not modified, not used for code inspection** |
| WEB-03A report | `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md` — exists, status **PASS** |
| `AGENTS.md` / `CLAUDE.md` | absent in root and worktree (documented; no conflicting instructions) |

**Gate note:** the prompt expects branch `main` and commit `56d3bde`. The commit requirement is met exactly in the clean worktree, which is the tip of `origin/main`. The local root checkout is intentionally stale/dirty (pre-existing user work across many phases) and was left untouched, consistent with WEB-03A.

### 2.2 Sources inspected

- `docs/AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md` (full)
- `docs/AQUAMIND_WEB_02_INFORMATION_ARCHITECTURE_AUDIT.md` (section map + IA/hub/breadcrumb rules)
- `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md` (full)
- `report/AQUA_BLOG_CURRENT_STATE.md` (internal-link/current-state sections)
- Source: `app/**` route pages and components, `lib/navigation.ts`, `lib/posts.ts`, `lib/hubs.ts`, `lib/related.ts`, `lib/database.ts`, `lib/article-links.ts`, `lib/relationships.ts`, `lib/seo/jsonld.tsx`
- Schemas: 12 files in `sanity/schemaTypes/*`
- Sanity dataset (anonymous/published perspective): counts and reference coverage; reverse-relation feasibility queries (§4.4)

### 2.3 Method limits

- No full-site crawl; orphan claims are source-based, not measured crawls.
- No Search Console data in this phase.
- No backlink tooling.
- Counts are anonymous-published perspective and may change as editors publish; they are dated 2026-11-17.

---

## 3. Validated WEB-03A findings

| # | WEB-03A finding | Validation | Evidence |
|---|---|---|---|
| 1 | 3 malformed contextual links on `why-is-my-aquarium-nitrate-always-high` | **CONFIRMED** | `www.aquamind.life/posts/…` hrefs in body markDefs (no scheme); production HTML; `/posts/www.aquamind.life/...` → 404 |
| 2 | `post.relatedPosts` exists but is not rendered | **CONFIRMED** | schema `sanity/schemaTypes/post.ts:36`; no projection in `lib/posts.ts`; no page/component reference |
| 3 | `RelatedPosts` uses category/newest selection | **CONFIRMED** | `lib/posts.ts:101-124` (`count(categories[]->slug.current[@ in $categories]) > 0`), `app/components/RelatedPosts.tsx:10` |
| 4 | `tool.relatedPosts` unused; tool guides hardcoded | **CONFIRMED** | schema `tool.ts:30`; 9/9 docs populated; zero code references; `lib/related.ts:88-131` hardcoded map |
| 5 | Article→entity/problem/tool/path coverage uneven/indirect | **CONFIRMED** | reverse refs only (`lib/database.ts:421-438`), keyword rules (`lib/related.ts:7-71`), generic `/learn` only |
| 6 | Entity related-article coverage uneven; `knowledgeBody` links absent | **CONFIRMED** | corals 0/48, invertebrates 3/56, equipment 21/46, plants 26/62, species 38/218; 0 body links across 430 docs |
| 7 | Inspiration plant/equipment modules exist but empty | **CONFIRMED** | `app/inspiration/[slug]/page.tsx:115,127`; 0/10 populated plants/equipment; 9/10 related posts |
| 8 | Category hub links mix canonical routes and query URLs | **CONFIRMED / refined** | `/category/` only at `app/category/[slug]/page.tsx:178` + sitemap; homepage `app/page.tsx:109` and post chips `app/posts/[slug]/page.tsx:147` use `?category=`; production home has 40 such links |
| 9 | Problem related-article/tool coverage uneven | **CONFIRMED** | 20/43 related posts; 16/43 related tools; `app/problems/[slug]/page.tsx:52,87-103` |
| 10 | Tool pages have related modules but semantics/consistency need review | **PARTIAL** | 10/11 calculator pages use `CalculatorLayout` + `TOOL_LEARN_LINKS`; `/tools/diagnostic` custom; `/setup-planner` and `/finder` use their own client modules |
| 11 | Breadcrumbs exist across route families | **CONFIRMED, with defect** | all route families inspected; home icon link has no accessible name (`app/components/Breadcrumb.tsx:11-13`) |

No WEB-03A finding was rejected. One was refined (#8), one marked partial (#10).

---

## 4. Current relationship inventory

### 4.1 Sources and rendering

| Relationship | Source of truth | Renderer | Condition |
|---|---|---|---|
| Homepage → hubs | Static array `app/page.tsx:141-147` | `<Link>` cards | always |
| Homepage → categories | `getAllCategories()` → `/posts?category=` (`app/page.tsx:109`) | `<Link>` | all 40 categories, incl. 30 with zero posts |
| Navbar/footer | `lib/navigation.ts:6-53`, `footer.tsx:9-33` | `<Link>` | always |
| Article → article (module) | category overlap, newest 3 (`lib/posts.ts:101-124`) | `RelatedPosts` → `PostCard` | when ≥1 match |
| Article → article (body) | editorial `markDefs[].href` | `PortableText` link marks (`PortableText.tsx:14-26`) | authored only |
| Article → entity/problem | reverse `references($postId)` across 6 types (`lib/database.ts:421-438`) | `RelatedDatabase` (limit 4) | when ≥1 reference |
| Article → hub | tag/category match against 4 hub definitions (`lib/hubs.ts:84-206,271-280`) | `KnowledgeHubLinks` | when hub matches |
| Article → tool/learn | keyword rules `lib/related.ts:7-71` | `RelatedResources` (max 4) | category keyword match |
| Entity → article | explicit `relatedPosts` | `RelatedArticles` (max 3) | published, slug present |
| Entity → entity | explicit compatibility/equipment fields | `RelationshipSection`, `CompatibilityList` | when populated |
| Entity → problem | explicit `relatedProblems` | `RelationshipSection` | when populated |
| Entity → hub | `getHubLinksForEntity(type)` (`lib/hubs.ts:259-267`) | `KnowledgeHubLinks` | always for mapped types |
| Problem → article | explicit `relatedPosts` | "Recommended" chips | when populated |
| Problem → tool | explicit `relatedTools` | "Recommended" chips | when populated |
| Tool → guide | hardcoded `TOOL_LEARN_LINKS` (`lib/related.ts:88-131`) | `CalculatorLayout` learn list | 10 calculator pages |
| Tool → related tools | hardcoded `related` prop per page | `CalculatorLayout` | 10 pages |
| Path → resource | `collection.steps[].post/tool` | checklist CTA | when step has reference |
| Inspiration → entity | explicit `plants`/`equipment` | chips | when populated (currently 0) |
| Inspiration → article | explicit `relatedPosts` | chips | when populated |
| Breadcrumb | hardcoded per route | `Breadcrumb` | always |

### 4.2 Reverse-relation feasibility (measured, anonymous, 2026-11-17)

| Reverse query | Result | Use |
|---|---|---|
| `tool.relatedPosts` → articles | 9 tools, **8 distinct articles** covered (incl. the filters article via `pump-flow`) | Article → Tool module without new fields |
| `collection.steps[].post` → articles | **6 articles** across 4 paths | Article → Learning Path module without new fields |
| `problem.relatedTools` → tools | **4 tools** referenced (water-change 10×, lighting 3×, dosing 2×, stocking 1×) | Tool → Problem module without new fields |
| Problem `references` → problems | 20/43 problems reference an article | Article → Problem module (existing `RelatedDatabase`) |

### 4.3 Gaps in the current inventory

- Article → entity/problem is rendered as a single mixed list capped at 4, so problems can be crowded out by entities (or vice versa).
- Article → tool has no explicit path; tools are suggested by keyword rules even when a tool document already names the article.
- Article → learning path is absent despite existing path data.
- Tool → problem is absent despite existing problem data.
- Category hubs are not part of the linked graph.
- Three malformed URLs; one icon-only link without an accessible name.

---

## 5. Target link graph

```mermaid
graph TD
  H[Homepage] --> HUB[Primary hubs]
  H --> CAT[Category hubs<br/>/category/slug]
  NAV[Navbar / Footer] --> HUB
  NAV --> TOOLS[Tools hub]
  NAV --> PROB[Problems hub]

  HUB --> ART[Articles]
  HUB --> ENT[Entities]
  HUB --> PROB
  HUB --> TOOLS
  HUB --> PATH[Learning paths]
  HUB --> INSP[Inspiration]

  ART --> HUB
  ART --> CAT
  ART --> ART
  ART --> ENT
  ART --> PROB
  ART --> TOOLS
  ART --> PATH

  ENT --> ART
  ENT --> ENT
  ENT --> PROB
  ENT --> HUB

  PROB --> ART
  PROB --> TOOLS
  PROB --> PROB

  TOOLS --> ART
  TOOLS --> PROB

  PATH --> ART
  PATH --> TOOLS
  PATH --> ENT
  PATH --> PROB
  ART --> PATH
  TOOLS --> PATH

  INSP --> STYLE
  STYLE --> PLANT
  STYLE --> EQUIP
  INSP --> ART

  BC[Breadcrumb] --> PARENT[Parent hub / route]
```

**Reading:** solid arrows are recommended in this phase. Article→Path, Path→Entity/Problem and Tool→Problem are **derived** from existing references; Inspiration→Livestock is not modelled (see §8.3).

---

## 6. Internal link matrix

Status labels: CONFIRMED / PARTIAL / MISSING / POSSIBLE / NOT VERIFIED.
Priority tiers: T1 critical, T2 important, T3 optional.

| # | From | To | Current | Desired | Relationship type | Proposed method | Phase | Tier |
|---|---|---|---|---|---|---|---|---|
| 1 | Homepage | Primary hubs | CONFIRMED | Yes | UI navigation | Keep static hub grid; ensure hub links use canonical routes | 03E | T1 |
| 2 | Primary hub | Supporting resources | CONFIRMED | Yes | Hub/curated | Keep database/hub/tool/problem lists; ensure every listed URL is indexable | 03E | T1 |
| 3 | Supporting resource | Primary hub | PARTIAL | Yes (relevant hub) | Derived module | Resolve only hubs that actually qualify; add hub link to article/entity/problem | 03E | T1 |
| 4 | Article | Article | PARTIAL | Yes | Explicit + editorial | Prefer `post.relatedPosts`; category fallback; body links editorial | 03C/03D | T2 |
| 5 | Article | Entity | PARTIAL | Relevant only | Explicit reverse | Split `RelatedDatabase` into Entities/Problems; keep reverse `references` query | 03D/03G | T1 |
| 6 | Article | Problem | PARTIAL | Relevant only | Explicit reverse | Same reverse query filtered by `_type == "problem"`; label "Troubleshoot" | 03D/03F | T1 |
| 7 | Article | Tool | PARTIAL | Relevant only | Explicit reverse | Derive from `tool.relatedPosts`; keyword rules only as fallback; dedupe | 03D/03F | T1 |
| 8 | Article | Learning Path | MISSING | Relevant only | Explicit reverse | Derive from `collection.steps[].post`; label "Part of this learning path" | 03D/03C | T2 |
| 9 | Entity | Article | PARTIAL | Yes | Explicit | Keep `relatedPosts` + `RelatedArticles`; fill coral/invertebrate data | 03G | T2 |
| 10 | Entity | Related Entity | CONFIRMED | Relevant only | Explicit | Keep compatibility/equipment lists; do not auto-generate from keywords | 03G | T2 |
| 11 | Entity | Problem | PARTIAL | Relevant only | Explicit | Keep `relatedProblems`; fill equipment coverage | 03G | T2 |
| 12 | Problem | Article / Guide | PARTIAL | Yes | Explicit | Keep `relatedPosts`; fill remaining problems where useful | 03F | T2 |
| 13 | Problem | Entity / Parameter | MISSING | No (for now) | — | No field; parameters are not entities. Defer; see §8.3 proposal | 03F (deferred) | T3 |
| 14 | Problem | Tool | PARTIAL | Relevant only | Explicit | Keep `relatedTools`; ensure only actionable tools | 03F | T1 |
| 15 | Tool | Article / Guide | CONFIRMED (hardcoded) | Yes | Explicit | Use `tool.relatedPosts` where the tool has a document; hardcode only for non-Sanity routes | 03C/03D | T2 |
| 16 | Tool | Problem | MISSING | Conditional | Explicit reverse | Derive from `problem.relatedTools`; show "Used when diagnosing…" | 03F | T2 |
| 17 | Learning Path | Article / Tool / Entity / Problem | PARTIAL (articles/tools) | Yes | Explicit | Keep steps; entity/problem steps optional later (data-only) | 03D | T2 |
| 18 | Article / Resource | Relevant Learning Path | PARTIAL (tools only) | Yes | Explicit reverse | Derive paths from `collection.steps`; never fabricate a "path" if not a member | 03D | T2 |
| 19 | Inspiration | Style / Plant / Equipment / Livestock | PARTIAL | Yes | Explicit | Populate plants/equipment; livestock not modelled (proposal only) | 03G (data) | T3 |
| 20 | Inspiration | Setup Guide / Article | CONFIRMED | Yes | Explicit | Keep `relatedPosts` (9/10); add setup guide where relevant | 03G (data) | T3 |
| 21 | Breadcrumb | Parent route / hub | CONFIRMED | Yes | UI navigation | Keep hierarchy; add accessible name to home link | 03I | T1 |
| 22 | Navigation / Footer | Primary destination | CONFIRMED | Yes | UI navigation | Keep; do not add top-level items to solve contextual discovery | — | T1 |

### 6.1 Row notes (evidence, benefit, risk)

**Rows 1–3 — hub layer.**
Evidence: `app/page.tsx:141-147`; `lib/navigation.ts`; `app/hubs/[slug]/page.tsx:95-176`; `lib/hubs.ts:214-220` (qualification), `271-280` (link generation).
Benefit: clear hierarchy and crawl depth.
Risk: hub link generated even if the hub page fails qualification (**POSSIBLE**, all 4 hubs currently 200). 03E should resolve links only for built hubs.
Dependency: 03E.

**Row 4 — article ↔ article.**
Evidence: `post.ts:36`; `lib/posts.ts:101-124`; `PortableText.tsx:14-26`.
Benefit: prerequisite/continuation reading.
Risk: explicit references can go stale (draft target); must filter by `publishedAt`/slug (already implemented in `prepareArticleLinks`). Do not auto-reciprocate.
Dependency: 03C (model), 03D (rendering).

**Rows 5–6 — article → entity/problem.**
Evidence: `lib/database.ts:421-438`; `app/components/RelatedDatabase.tsx:6-8`; `app/posts/[slug]/page.tsx:220`.
Benefit: connects explanation to the specific records and troubleshooting pages.
Risk: mixed list capped at 4 hides problems when many entities reference the article; splitting into two labelled modules fixes it. Reverse references must exclude drafts/missing slugs (already done).
Dependency: 03D/03F/03G.

**Rows 7–8 — article → tool/path.**
Evidence: `tool.ts:30` + measured 8 covered articles; `collection.ts:31` steps + 6 covered articles.
Benefit: converts reading into calculation or a structured learning sequence.
Risk: a tool may be referenced by many articles; show max 2–3, dedupe with `RelatedResources`; paths should show only membership, not "recommended" inference.
Dependency: 03C/03D.

**Rows 9–11 — entity layer.**
Evidence: `species.ts:201`, `plant.ts:151`, `coral.ts:129`, `invertebrate.ts:132`, `equipment.ts:64`; renderers at `species:178`, etc.; coverage measured §3.
Benefit: care-page exploration.
Risk: empty modules (already `return null`), uneven data (corals 0 articles), and equipment problems 3/46. Data work, not schema.
Dependency: 03G.

**Rows 12–14 — problem layer.**
Evidence: `problem.ts:53,57`; `app/problems/[slug]/page.tsx:52,91-100`.
Benefit: diagnosis → solution path.
Risk: parameter/entity linking is not modelled; do not invent it. Tools must be actionable.
Dependency: 03F.

**Rows 15–16 — tool layer.**
Evidence: `tool.ts:30`, measured 9/9; `lib/related.ts:88-131`; `problem.relatedTools` reverse counts.
Benefit: tools stop being utility dead-ends; users see the explanatory guide and the diagnosis that uses the tool.
Risk: duplicate guide links (hardcoded map + `tool.relatedPosts`); choose one source, hardcode only for routes without a tool document (`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic` — verify during 03C).
Dependency: 03C/03D, 03F.

**Rows 17–18 — learning paths.**
Evidence: `collection.ts:31`; `app/learn/[slug]/page.tsx:26-30`; `LearningPathChecklist.tsx:131-138`; measured 15 steps, 6 articles, 7 tool steps.
Benefit: path as orchestration surface; articles/tools gain "part of path" context.
Risk: path membership is editorial; never infer from category. Reverse derived links must only render for actual steps.
Dependency: 03D.

**Rows 19–20 — inspiration.**
Evidence: `inspiration.ts:37,43,50`; `app/inspiration/[slug]/page.tsx:115,127,147`; 0/10 plants/equipment.
Benefit: gallery → actionable setup.
Risk: empty modules (already hidden); livestock not modelled. Data-first.
Dependency: 03G (editorial data).

**Row 21 — breadcrumbs.**
Evidence: `Breadcrumb.tsx`; per-route items listed in WEB-03A §3.
Benefit: hierarchy and orientation; not a substitute for contextual linking.
Risk: home icon link has no accessible name; category breadcrumb group label points to `/posts` (duplicate destination).
Dependency: 03I.

**Row 22 — navigation.**
Evidence: `lib/navigation.ts`, `footer.tsx`.
Benefit: global discovery.
Risk: adding nav items is not a solution for contextual gaps (WEB-03 §22).
Dependency: none.

---

## 7. Priority and directionality rules

### 7.1 Tier definitions applied

| Tier | Links | Rule |
|---|---|---|
| **T1 — Critical** | Hub↔resources (1–3), article→entity/problem/tool (5–7), problem→tool (14), breadcrumbs (21), global nav (22) | Must work on every applicable page; failures are defects |
| **T2 — Important** | article↔article (4), article→path (8), entity→article (9), entity→entity (10), entity→problem (11), problem→article (12), tool→guide (15), tool→problem (16), path→resource (17), resource→path (18) | Relevant-only; render when data exists |
| **T3 — Optional** | problem→entity/parameter (13), inspiration entity links (19–20) | Only where content supports; no engineering push |

### 7.2 Mandatory / relevant / conditional / discouraged

| Link | Rule | Placement | Selection | Suppress when |
|---|---|---|---|---|
| Hub ↔ resource | Mandatory (hub→resource); resource→hub when a hub matches | Hub page + resource module | Derived from hub definitions | Hub not qualified; resource not matching; duplicate |
| Article → entity/problem | Relevant-only | Dedicated modules | Explicit reverse references | No references; draft/missing; duplicate |
| Article → tool | Relevant-only | Tool CTA module | Explicit `tool.relatedPosts` reverse, fallback rules | Already shown in `RelatedResources`; no tool |
| Article → learning path | Relevant-only | Small module | Derived from steps | Not a path member |
| Article ↔ article | Relevant-only | Related module + body | Explicit first, category fallback | <1 valid; duplicate |
| Entity → article | Relevant-only | Related module | Explicit | Unpublished; coral 0-data (hide) |
| Entity ↔ entity | Relevant-only | Relationship lists | Explicit | Empty; unsupported type |
| Entity → problem | Relevant-only | Relationship list | Explicit | Empty |
| Problem → article/tool | Relevant-only | Recommended chips | Explicit | Empty |
| Problem → entity/parameter | **Discouraged this phase** | — | — | No model |
| Tool → guide | Mandatory where a guide exists | Learn list | Explicit `tool.relatedPosts`; static fallback | No guide; duplicate with related tools |
| Tool → problem | Conditional | Small module | Derived reverse from `relatedTools` | Tool not used in any problem |
| Path → resource | Mandatory | Checklist | Explicit steps | Step without reference (text-only) |
| Resource → path | Conditional | Small module | Derived | Not a member |
| Inspiration → entity | Conditional | Chips | Explicit | Empty (current state) |
| Breadcrumb | Mandatory | Every route family | Static IA | None (except 404/utility) |
| Nav/footer | Mandatory | Global | Static | None |

### 7.3 Directionality and reciprocity

| Pair | Direction | Reciprocal? | Note |
|---|---|---|---|
| Hub ↔ resource | Both | **Yes** | Hub lists resource; resource shows hub module |
| Article ↔ article | One-way (A→B, B→A editorial) | **No automatic** | Prevent circular "related" loops |
| Article ↔ entity | Both when reference exists | **Yes, data-driven** | Entity's `relatedPosts` is the source; article renders reverse |
| Article ↔ problem | Both when reference exists | **Yes, data-driven** | Same mechanism as entity |
| Article → tool | One-way from article | **No** (tool shows guide, not every article) | Avoid tool pages listing dozens of articles |
| Tool → problem | One-way from tool | **No** (problem already links tool) | Derived from opposite side; do not duplicate on both if it clutters |
| Article ↔ path | Both when membership exists | **Yes, data-driven** | Path→article is explicit; article→path is derived |
| Entity ↔ entity | Both when data exists | **Data-driven** | Compatibility may be asymmetric; render what exists |
| Inspiration → entity | One-way | **No** | Entity pages do not need to list inspiration |
| Breadcrumb → parent | One-way | **No** | Navigation only |

---

## 8. Relationship source-of-truth decision

### 8.1 Preferred source per relationship

| Relationship | Preferred source | Alternative | Avoid |
|---|---|---|---|
| Article → article | `post.relatedPosts` (explicit) | category overlap fallback | tag-only inference |
| Article → entity | reverse `references(postId)` (existing) | editorial body links | keyword/entity auto-linking |
| Article → problem | reverse `references(postId)` filtered by type | — | guessing from tags |
| Article → tool | reverse `tool.relatedPosts` (existing) | `TOOL_LEARN_LINKS` for non-Sanity tools | category keyword rules when explicit exists |
| Article → path | reverse `collection.steps` | — | category inference |
| Entity → article | entity `relatedPosts` | — | auto-linking all articles |
| Entity → entity | explicit compatibility/equipment fields | — | auto-similarity |
| Entity → problem | `relatedProblems` | — | problem title matching |
| Problem → article | `relatedPosts` | — | shared-tag matching |
| Problem → tool | `relatedTools` | reverse derive for tool page | linking every tool |
| Tool → article | `tool.relatedPosts` (9/9) | hardcoded map for non-Sanity routes | duplicate both sources |
| Tool → problem | reverse `relatedTools` | — | infer from tool name |
| Path → resource | `collection.steps` | — | duplicates of content |
| Inspiration → entity | `plants`/`equipment` | — | keyword detection |
| Inspiration → article | `relatedPosts` | — | — |
| Hierarchy | breadcrumbs + hub definitions | — | nav overloading |

### 8.2 Duplicate/overlap decisions

1. **Article→tool**: `RelatedResources` (keyword) and the proposed derived tool module overlap. Decision: derived `tool.relatedPosts` wins; keyword rules remain only for articles with no explicit tool reference, and the page must dedupe by href.
2. **Article→article**: explicit `post.relatedPosts` wins; `RelatedPosts` category logic becomes fallback when the field is empty (<1 valid) — not additive.
3. **Tool→guide**: `tool.relatedPosts` wins; `TOOL_LEARN_LINKS` only for routes without a tool document.
4. **Article→entity/problem**: keep one query (`getDatabaseItemsReferencingPost`) but present two labelled groups instead of one mixed list.
5. **Path membership**: one source only (`collection.steps`); do not add reverse fields.

### 8.3 Schema changes — PROPOSAL ONLY, NOT APPROVED

| Proposal | Why it might be needed | Current alternative | Recommendation |
|---|---|---|---|
| `problem.relatedEntities[]` / `relatedParameters[]` | Problem→entity/parameter flow in WEB-03 §11 | None (parameters not modelled) | Defer until 03F proves user need; parameters would need a new document type first |
| `post.relatedEntities[]`, `relatedProblems[]`, `relatedTools[]`, `learningPaths[]` | Explicit article mapping | Reverse references + `tool.relatedPosts` + `collection.steps` already cover the cases | **Do not add**; evidence shows existing fields suffice for Tier 1/2 |
| `inspiration.livestock[]` | Inspiration→livestock | None | Defer; plants/equipment are empty already |
| Category hierarchy rendering | `parentCategory` unused | Flat category list | No schema change; UI/route decision belongs to WEB-02 governance |

---

## 9. Linking safeguards and rendering rules

### 9.1 URL validation

- Internal links must start with `/` (relative) or use `https://www.aquamind.life` **only** when an absolute URL is required (JSON-LD, canonical). Authored body links should be relative; add a content-workflow check rejecting `www.` without scheme and `http://` internal hosts.
- Reuse `lib/slug.ts` (`isValidSlugValue`) before constructing entity/post URLs; reject empty/malformed slugs.
- No links to `/search`, `/studio`, draft previews, or query-parameter filter states from SEO-facing modules.
- `/posts?category=` remains a filter UI; category **hub** links use `/category/<slug>`.

### 9.2 Draft/missing/invalid targets

- Existing modules already filter: `prepareArticleLinks` (slug + title + `publishedAt` + drafts), `prepareEntityLinks` (type/slug/name + drafts), `filterNavigableItems` (slug), `getDatabaseItemsReferencingPost` (`defined(slug.current)`, not draft).
- Formalize one shared selector (`isNavigableEntity`) used by all new modules; no module should render a raw reference without it.
- Hub links: resolve only hubs returned by `getAllHubs()` (qualified), not all definitions.

### 9.3 Duplicate prevention

- Page-level link registry: when composing multiple modules, suppress a href already rendered by a higher-priority module (e.g. article→tool vs keyword tool), except nav/footer.
- Do not render the same destination twice within one module (already deduped per module).
- Do not add "related articles" both from explicit references and category fallback.

### 9.4 Empty modules and density

- Every module returns `null` when empty (current behaviour; keep and test).
- Contextual link guidance: add a link only when the reader benefits; no hard density quota; avoid >1 link per paragraph or keyword-stuffed lists (WEB-03 §7).
- Article page currently renders up to four relationship blocks plus comments/newsletter; 03D must consolidate rather than add more blocks.

### 9.5 Accessibility

- Icon-only links need an accessible name (breadcrumb home `aria-label="Home"`).
- Anchor text must describe the destination; no "click here".
- Internal links must not use `target="_blank"` (external sources already use `rel="noopener noreferrer"`).
- Cards are semantic `<a>` elements (verified `PostCard`, `RelationshipSection`, `RelatedDatabase`).

### 9.6 SEO rules

- Link only to canonical, indexable destinations.
- Category hubs are canonical `/category/<slug>`; query URLs are not SEO destinations.
- Do not link to empty category pages (count 0) or draft-only content.
- Keep canonical/robots behaviour unchanged in this phase.

---

## 10. WEB-03C–03I implementation roadmap

| Phase | Priority | Task | Dependencies | Files/areas | Existing fields sufficient? | Risk | Acceptance criteria | Approval |
|---|---|---|---|---|---|---|---|---|
| **03C** | P0 | Relationship model: adopt the source-of-truth table (§8), relative-URL rule, dedupe policy, and reverse-derivation queries | 03B approval | `lib/article-links.ts`, `lib/related.ts`, `lib/hubs.ts`, `lib/database.ts` | Yes | Low | Documented model; no schema change; unit tests for selectors | No (code only) |
| **03C** | P1 | Define selector API (`selectRelatedEntities`, `selectRelatedProblems`, `selectRelatedTools`, `selectLearningPaths`) | 03C model | new lib helpers | Yes | Low | Pure functions with tests | No |
| **03D** | P1 | Components: `RelatedProblems`, `RelatedTools` (derived), `LearningPathLinks` (derived), keep `RelatedArticles`/`RelatedDatabase` | 03C | `app/components/*` | Yes | Medium (page composition) | Modules render only with valid data; no duplicates; empty → null | No |
| **03D** | P2 | Consolidate article page relationship blocks (avoid 5+ stacked modules) | 03D | `app/posts/[slug]/page.tsx` | Yes | Medium | Max 3 relationship blocks + nav | No |
| **03E** | P1 | Category/hub connectivity: homepage + article chips → `/category/<slug>`; skip zero-post categories; add category module to article/hub where relevant | 03C | `app/page.tsx`, `app/posts/[slug]/page.tsx`, `app/category/[slug]/page.tsx` | Yes | Medium (URL change) | 10 indexable categories have ≥1 inbound link besides sitemap; no `?category=` in SEO modules | Yes (URL behaviour) |
| **03E** | P2 | Hub links: resolve only qualified hubs; add hub link to pages that currently lack one | 03E | `lib/hubs.ts`, entity pages | Yes | Low | No link to non-existent hub | No |
| **03F** | P1 | Problem/tool loop: tool→problem derived module; keep problem→tool; ensure tool pages show guide + diagnosis | 03D | `app/tools/*`, `app/problems/[slug]` | Yes | Low–medium | Water-change/lighting/dosing/stocking show related problems; no duplicates | No |
| **03F** | P3 | Problem→entity/parameter: decide after evidence; no schema without approval | — | — | No | High | Proposal reviewed separately | Yes (schema) |
| **03G** | P2 | Entity connectivity data: fill coral related posts, invertebrate/equipment relations, inspiration plants/equipment | Editorial | Sanity content | Yes | Medium (editorial) | Modules render for ≥50% of high-traffic entities; no empty blocks | Yes (content) |
| **03G** | P3 | Entity body editorial links: add contextual links to care guides where natural | Editorial | Sanity body | Yes | Medium | No auto-linking; link density respected | Yes (content) |
| **03H** | P2 | Orphan detection script: build sitemap URL list, extract internal hrefs from built HTML for key templates, report inbound counts and zero-inbound pages | 03C–03G | `scripts/` (read-only script) | Yes | Low | Script outputs CSV; no writes | No |
| **03I** | P0 | QA: fix 3 malformed links (content), add href validation, accessible breadcrumb name, duplicate-module check, build/tests | 03C–03G | content + `Breadcrumb.tsx` + tests | Yes | Low | No broken internal links in sampled corpus; a11y check passes; build green | Yes (content fix) |
| **03I** | P1 | Verification: run link-integrity check across sitemap + sampled templates; confirm no query URLs in SEO modules; confirm no empty modules | 03I | tests/scripts | Yes | Low | Report with counts | No |

### 10.1 Recommended execution order

1. **03C** model + selectors (no UI change).
2. **03D** components (derived modules), then article-page consolidation.
3. **03E** category/hub connectivity (the only URL-behaviour change; needs approval).
4. **03F** tool/problem loop.
5. **03G** data + editorial links (approval).
6. **03H** orphan script.
7. **03I** QA + broken-link fixes.

### 10.2 Implementation boundary

Only 03C–03I tasks listed may be started, one phase at a time, with explicit approval. No later phase starts automatically.

---

## 11. Risks, open questions, and not-verified items

| Item | Status | Note |
|---|---|---|
| Broken links (3) | CONFIRMED | Fix in 03I; do not fix during 03B |
| Hub link to unqualified hub | POSSIBLE | All 4 hubs currently 200; resolve from qualified list in 03E |
| Orphan pages | NOT VERIFIED | Requires crawl/script (03H) |
| Mobile module crowding | NOT VERIFIED | Source shows up to 4 relation blocks; needs visual check in 03D |
| Query-URL category links | CONFIRMED | Change requires URL-behaviour approval (03E) |
| Inspiration livestock | MISSING | Not modelled; defer |
| Problem→parameter | MISSING | Defer; would need a new document type |
| Category hierarchy | CONFIRMED (data) / unused (code) | `parentCategory` 39/40; no UI decision yet |
| Tool document coverage | PARTIAL | 9 tool docs vs 12 tool routes; 03C must map route↔document explicitly |
| Data counts | Dated 2026-11-17 | May change as content is published |

Open questions for review:

1. Approve `/category/<slug>` as the canonical category link in homepage/article chips (changes URL behaviour)?
2. Approve using `post.relatedPosts` as primary (with category fallback)?
3. Approve splitting the article entity/problem module into two labelled groups?
4. Approve `tool.relatedPosts` as the tool→guide source (hardcode only for 3 non-Sanity tools)?
5. Is "part of a learning path" desirable on articles/tools, or only path→resource?

---

## 12. WEB-03B acceptance checklist

| Criterion | Result | Evidence |
|---|---|---|
| Preflight gates passed in order | PASS | §2.1; AGENTS absent documented; WEB-03A PASS |
| Exact baseline commit verified | PASS | worktree HEAD = `56d3bde` = `origin/main` |
| Worktree clean before work | PASS | 0 entries (worktree); root dirty pre-existing and untouched |
| WEB-03A read and findings validated | PASS | §3 (11 findings; 9 confirmed, 1 refined, 1 partial) |
| Matrix covers all required directions | PASS | §6 (22 rows) |
| Every current-state claim has evidence | PASS | file/line refs throughout; limitations marked |
| Current vs desired separated | PASS | §6 columns |
| Priorities and directionality explicit | PASS | §7 |
| Data model evaluated before schema proposals | PASS | §8.1–8.2 before §8.3 |
| Roadmap dependency-ordered 03C–03I | PASS | §10 |
| No implementation/remote mutation | PASS | §13 |
| Only the designated report created | PASS | §13 |

---

## 13. No-change / Git verification

- **Created:** `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` only.
- **Not modified:** application source, tests, scripts, configuration, schemas, content, `report/AQUA_BLOG_CURRENT_STATE.md`, WEB-03A report, checkpoints, package files.
- **No Sanity writes**, no GSC/Vercel/DNS/redirect action, no deployment.
- **No Git** add/commit/push/checkout/reset/stash.
- Baseline worktree remains clean at `56d3bde`.

```
Baseline (before): root 489 pre-existing dirty entries; worktree 0
After:            root = same 489 entries + report/AQUAMIND_INTERNAL_LINK_MATRIX.md (untracked)
                  worktree = 0
```

*End of WEB-03B. Await review and explicit approval before WEB-03C.*
