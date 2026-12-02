# AQUAMIND WEB-03D — RELATIONSHIP COMPONENTS & ARTICLE-PAGE CONSOLIDATION

**Phase:** WEB-03D
**Date:** 2026-11-17
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS**
**Scope:** relationship components + article-page wiring/consolidation. No schema, Sanity, URL, SEO metadata or production changes.

---

## 1. Status and baseline

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Implementation worktree | `tmp/core-impl-worktree` |
| HEAD | `56d3bde` (matches `origin/main`) |
| Worktree before | clean except the two approved WEB-03C files (`lib/relationship-model.ts`, `tests/relationship-model.test.ts`) |
| Root checkout | `main` at `48148ac`, pre-existing dirty entries — untouched |
| Production | unchanged (`56d3bde` deployment) |
| Commit/push/deploy | none |

---

## 2. Preflight gate results

| Gate | Result | Evidence |
|---|---|---|
| 1. Repository instructions | PASS (documented absence) | No `AGENTS.md` / `CLAUDE.md` in root or worktree; specs enforced |
| 2. Specs + state read | PASS | WEB-03, WEB-02, WEB-03A, WEB-03B, WEB-03C, current state |
| 3. Baseline / worktree | PASS (with approved carry-over) | HEAD `56d3bde`; only the WEB-03C files were present, required by Gate 4 |
| 4. WEB-03C artifacts | PASS | `lib/relationship-model.ts`, 27 tests reviewed and reused |
| 5. Data/projection audit | PASS | See §3 |
| 6. Scope plan | PASS | All edits map to §0 allowed items; Tool→Problem and category URLs untouched |

The worktree was not "entity-clean" in the strictest sense because WEB-03C was approved but uncommitted (commit/push forbidden). Both files are the required predecessor artifacts, not user work; they were preserved and extended in place.

---

## 3. Source/query audit and route-to-tool mapping

### 3.1 `publishedAt` projections

- `lib/posts.ts:36-43` — `getPostBySlug` now projects
  `relatedPosts[]->{ _id, title, slug, excerpt, publishedAt }`, satisfying `selectRelatedArticles`.
- `lib/relationship-data.ts:26-45` — new read-only queries:
  - `getToolsReferencingPost(postId, limit)` → `_id, name, slug, toolUrl` (explicit reverse `tool.relatedPosts`).
  - `getLearningPathsForPost(postId)` → collection `_id, title, slug.current, steps[]{ post->{ slug } }` filtered by `steps[post._ref == $postId]`.

### 3.2 Explicit-vs-empty semantics

`selectRelatedArticles` uses explicit targets first and the category fallback only when explicit yields zero valid targets; lists are never concatenated. The schema cannot distinguish "unset" from "intentionally empty" `relatedPosts`; the fallback therefore runs for empty arrays. Documented, not changed.

### 3.3 Verified tool route ↔ document mapping (read-only, 2026-11-17)

| Sanity `tool` document | Route |
|---|---|
| aquarium-volume | `/tools/aquarium-volume` |
| co2 | `/tools/co2` |
| dosing | `/tools/dosing` |
| lighting | `/tools/lighting` |
| pump-flow | `/tools/pump-flow` |
| salt-mixing | `/tools/salt-mixing` |
| setup-planner | `/setup-planner` |
| stocking | `/tools/stocking` |
| water-change | `/tools/water-change` |

Routes **without** a Sanity tool document (static fallback allowed only here):
`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic`.

`STATIC_TOOL_ROUTES` in `lib/article-relationships.ts:26-30` encodes exactly these three.

### 3.4 Learning-path membership

`getLearningPathsForPost` returns only collections whose `steps` contain a reference to the article. Current data (measured earlier) has 6 articles in paths; the selector also re-verifies membership by slug, so non-members can never render.

### 3.5 Existing relationship blocks

Before: `RelatedDatabase` (mixed entities + problems, 4), `KnowledgeHubLinks`, `RelatedResources` (keyword tools/database/learn), `RelatedPosts` (category-derived), plus an outside-container `RelatedPosts` block — four contextual blocks.

---

## 4. Before/after relationship module map

| Before | After |
|---|---|
| `RelatedDatabase` — one ambiguous mixed list (`Explore the database`) | **Block 2 — Explore the database**: `Related entities` (max 4) and `Troubleshoot` (max 4), separately labelled |
| `KnowledgeHubLinks` — standalone `Continue learning` block | **Block 3 — Next steps → Knowledge hubs** (max 2) |
| `RelatedResources` — generic keyword cards (`Related resources`) | Removed; tools now come from explicit reverse references with a restricted static fallback |
| `RelatedPosts` — category-derived, rendered outside the content container | **Block 1 — Related reading** (explicit `post.relatedPosts` first, category fallback only if empty, max 3) |
| — | **Block 1 also carries** `Part of this learning path` (real `collection.steps` membership, max 2) |
| 4 contextual blocks | **3 contextual blocks** (all inside the article container) |

Server-rendered verification (Playwright, 4 articles): every page has at most 3 labelled blocks; the nitrate article correctly omits the database block when no reverse references exist.

---

## 5. Files changed and rationale

### Added

| File | Purpose |
|---|---|
| `app/components/article/RelatedReading.tsx` | Block 1: article links + path membership |
| `app/components/article/RelatedDatabaseGroups.tsx` | Block 2: entities + troubleshoot groups |
| `app/components/article/ArticleNextSteps.tsx` | Block 3: tools + knowledge hubs |
| `lib/article-relationships.ts` | Pure orchestrator: selector calls, static-tool allow-list, cross-module dedupe |
| `lib/relationship-data.ts` | Read-only Sanity fetchers for reverse tools and path membership |
| `tests/article-relationships.test.ts` | 11 orchestrator tests |
| `tests/article-relationship-components.test.tsx` | 9 component tests (labels, links, empty states) |

### Modified

| File | Change |
|---|---|
| `app/posts/[slug]/page.tsx` | Data wiring (`Promise.all`), orchestrator call, three new blocks; removed four legacy blocks |
| `lib/posts.ts` | `getPostBySlug` projects `relatedPosts` with `publishedAt` |
| `tests/seo-routes.test.ts` | Mock `getRelatedPosts` (new page dependency); test count unchanged |

### Deleted (unused after migration)

`app/components/RelatedPosts.tsx`, `app/components/RelatedDatabase.tsx`, `app/components/RelatedResources.tsx`.

---

## 6. Selector wiring and projections

```
page load:
  getPostBySlug(slug)                         → post + explicit relatedPosts
  Promise.all:
    getHubLinksForPost(post)                  → hubs
    getRelatedPosts(slug, categorySlugs)      → category fallback
    getDatabaseItemsReferencingPost(id, 16)   → entities + problems
    getToolsReferencingPost(id, 6)            → explicit reverse tools
    getLearningPathsForPost(id)               → path membership
  resourcesForCategory(slug, title)
    .filter(section === 'tool')               → keyword fallback candidates

buildArticleRelationships(...):
  entities  = selectRelatedEntities(databaseItems, 4)
  problems  = selectRelatedProblems(databaseItems, 4)
  tools     = selectRelatedTools({ explicit: reverseTools,
                                   fallback: static-only, limit: 3 })
  articles  = selectRelatedArticles({ explicit, fallback, currentSlug, limit: 3 })
  paths     = selectLearningPaths(learningPaths, slug, 2)
  hubs      = sanitize + dedupe + limit 2

render:
  <RelatedReading articles paths />
  <RelatedDatabaseGroups entities problems />
  <ArticleNextSteps tools hubs />
```

Notes:

- `getDatabaseItemsReferencingPost` limit raised from 4 to 16 so the two selectors (4 + 4) are not starved by one type.
- `selectRelatedTools` fallback is filtered to `STATIC_TOOL_ROUTES` **before** selection, so tools with a Sanity document are never suggested by keyword rules.
- Components are server components; no `"use client"` added; no `any` introduced.

---

## 7. Duplicate handling and empty states

- **Cross-module dedupe** in `buildArticleRelationships` uses one destination set with priority **entities → problems → tools → articles → paths → hubs**; first occurrence wins. Verified on 4 articles: 0 duplicate hrefs across blocks.
- Within-block dedupe/limits remain in the WEB-03C selectors.
- Each block returns `null` when its lists are empty; empty subgroups are omitted (`Troubleshoot` only when problems exist; hubs only when present).
- Verified: nitrate article has no `Explore the database` block (no reverse references) and still renders reading + next steps.
- Hub links are sanitized (`/search`, query URLs and malformed hosts rejected) and capped at 2.

---

## 8. Tests, commands, results

| Command | Result |
|---|---|
| `npx vitest run tests/relationship-model.test.ts tests/article-relationships.test.ts tests/article-relationship-components.test.tsx` | **47/47 pass** (27 selector + 11 orchestrator + 9 component) |
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | **success** |
| `npx vitest run` (full) | **534 tests: 529 pass, 5 fail + 1 suite fail** — same pre-existing failures as the WEB-03C baseline (514/509/5+1); +20 new tests |

Focused coverage includes: explicit-over-fallback, no concatenation, fallback only when empty, entity/problem separation, draft/unpublished/invalid/duplicate/current filtering, tool precedence, static-fallback allow-list, path membership, cross-module dedupe, empty blocks, no input mutation, component labels/links/empty rendering.

Local runtime checks (Playwright against the production build on `localhost:3106`):

| Check | Result |
|---|---|
| 3 blocks max | PASS (filters/nitrate/keeping/how-often: 3, 2, 3, 3) |
| Duplicate relationship links | 0 on all four |
| SSR contains new headings | PASS (`Related reading`, `Explore the database`, `Related entities`, `Troubleshoot`, `Next steps`, `Knowledge hubs`) |
| Old headings removed | `Related Posts`, `Continue learning`, `Related resources` absent |
| Mobile 390 px | no horizontal overflow; entity grid single column |
| Page errors | none; two aborted Next.js prefetches (`/posts?_rsc=…`) in the local server, not page errors |
| Explicit precedence | nitrate article shows explicit first 3 in order; filters/category fallback where `relatedPosts` is null |
| Tool precedence | filters article shows only explicit `pump-flow`; keyword `lighting` not duplicated |

### Full-suite comparison

| Phase | Tests | Pass | Fail | Suites |
|---|---:|---:|---:|---:|
| WEB-03C baseline | 514 | 509 | 5 | 1 (`search.test.ts`) |
| WEB-03D | 534 | 529 | 5 | 1 |

Same failure names (`compare`, `compatibility`, `phase9-ux` ×2, `spec10n`, `search`); no new failures.

---

## 9. Out-of-scope items not changed

- Tool → Problem rendering (`selectProblemsForTool`) — WEB-03F.
- Tool → Guide UI (`selectToolGuides`) — not wired; deferred.
- Category URL/hub changes (`?category=` → `/category/`) — WEB-03E.
- Malformed Portable Text links and breadcrumb accessibility — WEB-03I.
- Sanity schema/content/references, metadata/canonical/sitemap/robots/redirects.
- Production, Vercel, DNS, Git commit/push.

---

## 10. Final Git status / diff summary

```
 D app/components/RelatedDatabase.tsx
 D app/components/RelatedPosts.tsx
 D app/components/RelatedResources.tsx
 M app/posts/[slug]/page.tsx
 M lib/posts.ts
 M tests/seo-routes.test.ts
?? app/components/article/ArticleNextSteps.tsx
?? app/components/article/RelatedDatabaseGroups.tsx
?? app/components/article/RelatedReading.tsx
?? lib/article-relationships.ts
?? lib/relationship-data.ts
?? lib/relationship-model.ts        (WEB-03C, carried)
?? tests/article-relationship-components.test.tsx
?? tests/article-relationships.test.ts
?? tests/relationship-model.test.ts (WEB-03C, carried)
```

Diff of tracked files: `52 insertions, 138 deletions` (legacy components removed).

Root repository: only report/checkpoint/current-state updates; no source changes.

---

## 11. Deferred issues and side-effect confirmation

| Item | Status |
|---|---|
| Tool→Problem | Deferred to WEB-03F (selector ready, not wired) |
| Tool→Guide (`selectToolGuides`) | Not wired; tool pages unchanged |
| Category/hub URLs | Deferred to WEB-03E |
| Malformed links / breadcrumb a11y | Deferred to WEB-03I |
| 3 tool routes without documents | Static fallback limited to them; documented |
| "Unset vs intentionally empty" `relatedPosts` | Schema limitation documented; fallback still runs on empty |

**No Sanity writes, content changes, schema changes, URL/metadata changes, commit, push, deployment or production mutation occurred.**

*End of WEB-03D. Await approval before WEB-03E.*
