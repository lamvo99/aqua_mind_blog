# AQUAMIND WEB-03C — RELATIONSHIP MODEL & PURE SELECTORS

**Phase:** WEB-03C (implementation)
**Date:** 2026-11-17
**Baseline commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** PASS
**Scope:** relationship model + pure selectors + focused unit tests. No UI, schema, Sanity, URL or production changes.

---

## 1. Status and baseline

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Implementation worktree | `tmp/core-impl-worktree` |
| Worktree HEAD | `56d3bde6e0fe0833dc134c3f62a62084e8907eec` |
| `origin/main` | `56d3bde` (same) |
| Worktree status before | clean (0 entries) |
| Worktree status after | 2 new untracked files only |
| Production baseline | deployment of `56d3bde` (2026-11-16) |
| Root checkout | `main` at `48148ac`, 489 pre-existing dirty entries — untouched, not used |

---

## 2. Preflight / SPEC gate results

| Gate | Result | Evidence |
|---|---|---|
| Repository instructions (`AGENTS.md`, `CLAUDE.md`, nested) | PASS (documented absence) | No such file in root or worktree; specs + current-state used |
| Current state + checkpoints read | PASS | `report/AQUA_BLOG_CURRENT_STATE.md`, SEO Phase 02 reports |
| WEB-02 / WEB-03 read | PASS | relationship directionality, link types, Definition of Done |
| WEB-03A report read | PASS | `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md` (status PASS) |
| WEB-03B report read | PASS | `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` (status PASS) |
| Branch / HEAD / worktree | PASS | detached HEAD at required commit; 0 entries |
| `origin/main` | PASS | `56d3bde` |
| Scope requires no schema/UI/URL/Sanity/Production change | PASS | New pure module + tests only |
| Safe read-only data access | PASS | Anonymous Sanity queries during analysis; none used at runtime by selectors |

No gate failed. The stale/dirty root checkout was not modified.

---

## 3. Source-of-truth decisions implemented

| Relationship | Implemented source | Function |
|---|---|---|
| Article → Article | explicit `post.relatedPosts`; category fallback only when no valid explicit target; never concatenated | `selectRelatedArticles` |
| Article → Entity | reverse `references(postId)` (caller query); problems excluded | `selectRelatedEntities` |
| Article → Problem | reverse `references(postId)` filtered to `problem` | `selectRelatedProblems` |
| Article → Tool | reverse `tool.relatedPosts`; static/keyword fallback only when empty | `selectRelatedTools` |
| Article → Learning Path | reverse `collection.steps[].post` membership | `selectLearningPaths` |
| Tool → Problem | reverse `problem.relatedTools` | `selectProblemsForTool` |
| Tool → Guide | `tool.relatedPosts`; static fallback only for routes without a tool document | `selectToolGuides` |
| Editorial body links | unchanged; Portable Text remains the editorial layer | (not modified) |

Deferred by approval: no schema fields, no `problem.relatedEntities/relatedParameters`, no `inspiration.livestock`, no URL change, no content repairs.

---

## 4. Current code and data-flow map

| Layer | File | Role in the model |
|---|---|---|
| Data fetch | `lib/posts.ts:101-124` (`getRelatedPosts`) | Category fallback candidates (Sanity query) |
| Data fetch | `lib/database.ts:421-438` (`getDatabaseItemsReferencingPost`) | Raw reverse references (entities + problems) |
| Data fetch | `lib/hubs.ts:259-280` | Hub links (unchanged) |
| Data fetch | `app/learn/[slug]/page.tsx:24-34` | Path steps with post/tool projections |
| Data fetch | `lib/database.ts:343-367` | Entity projections used for related lists |
| Normalization (legacy) | `lib/article-links.ts:50-110` | `prepareEntityLinks` (mixed entities+problems), `prepareArticleLinks` |
| Validation helpers | `lib/slug.ts` (`isValidSlugValue`), `lib/relationships.ts` (`readSlug`, `entityHref`) | Reused, not duplicated |
| New model | `lib/relationship-model.ts` | Pure selectors + `sanitizeInternalHref` |
| Presentation (unchanged) | `app/components/RelatedPosts.tsx`, `RelatedArticles.tsx`, `RelatedDatabase.tsx`, `CalculatorLayout.tsx` | Still consume legacy helpers until WEB-03D |

**Legacy-helper mapping (documented, not removed):**

- `prepareArticleLinks(items, currentSlug, limit)` ≈ `selectRelatedArticles({ explicit: items, currentSlug, limit })` **but** legacy does not require the strict slug pattern and has no fallback semantics. It remains for current UI; WEB-03D will migrate consumers.
- `prepareEntityLinks(items, limit)` returns a mixed entity + problem list (used by `RelatedDatabase`). The new model intentionally splits it into `selectRelatedEntities` / `selectRelatedProblems`; `RelatedDatabase` stays unchanged until 03D.
- `TOOL_LEARN_LINKS` remains the static fallback data; it is no longer the architecture’s primary tool→guide source.

No duplicate selector API is introduced: the new module is the single selection layer for 03D; the legacy helpers are presentation normalizers slated for consolidation during 03D.

---

## 5. Files changed and rationale

| File | Change | Rationale |
|---|---|---|
| `lib/relationship-model.ts` | **New** (14,043 bytes) | Typed relationship model + pure selectors implementing WEB-03B decisions |
| `tests/relationship-model.test.ts` | **New** (12,611 bytes, 27 tests) | Focused coverage for precedence, fallback, validation, dedupe, ordering, purity |

No existing file was modified. No UI/page/component imports the new module yet, so runtime behaviour is unchanged.

---

## 6. Selector API

### 6.1 `sanitizeInternalHref(value: unknown): string | null`

- Accepts relative `/path` and `https://www.aquamind.life/path` (normalized to `/path`).
- Rejects external URLs, protocol-relative URLs, queries (`?`), fragments (`#`), whitespace, malformed host-only values (`www.aquamind.life/...`), and utility routes (`/search`, `/studio`).
- Used by every selector that constructs or accepts a destination.

### 6.2 `selectRelatedArticles({ explicit, fallback, currentSlug, limit = 3 }): ArticleTarget[]`

- **Precedence:** explicit list first; fallback only when explicit yields zero valid targets. Never concatenated.
- **Validation:** rejects drafts (`_id` starts with `drafts.`), missing/blank title, missing `publishedAt`, invalid slug (project slug rule), current slug.
- **Dedupe:** by canonical href.
- **Order:** input order preserved (editorial order).
- **Types:** input `RawPost[]`, output `{ href, slug, title, excerpt?, publishedAt? }`.

### 6.3 `selectRelatedEntities(items, limit = 4): EntityTarget[]`

- Accepts only `species | invertebrate | plant | coral | equipment`; **excludes problems**.
- Validates slug (strict), draft id, and label (`name` or `title`).
- Dedupe by `type:href`; order by entity type order then label.
- Output `{ kind: 'entity', type, href, label, excerpt? }`.

### 6.4 `selectRelatedProblems(items, limit = 4): EntityTarget[]`

- Accepts only `_type === 'problem'`.
- Same validation/dedupe; sorted by label.
- Output `{ kind: 'problem', type: 'problem', href, label }`.

### 6.5 `selectRelatedTools({ explicit, fallback, limit = 3 }): ToolTarget[]`

- **Explicit** = tools whose `relatedPosts` reference the article (reverse lookup supplied by caller).
- href = `toolUrl` when it is a valid internal path, otherwise `/tools/<slug>`.
- **Fallback** = static/keyword tool links; used only when no valid explicit tool remains.
- Dedupe by href; input order preserved; never merged.

### 6.6 `selectLearningPaths(paths, postSlug, limit = 4): LearningPathTarget[]`

- Membership only from `collection.steps[].post.slug === postSlug`.
- Rejects draft paths, invalid path slug, missing title, non-member paths.
- href `/learn/<slug>`; input order preserved; dedupe by href.

### 6.7 `selectProblemsForTool(problems, toolSlug, limit = 5): EntityTarget[]`

- Derived only from `problem.relatedTools` containing `toolSlug`.
- Rejects draft/invalid problems; href `/problems/<slug>`; sorted by title.

### 6.8 `selectToolGuides({ explicit, fallback, limit = 4 }): ToolGuideTarget[]`

- `explicit` = `tool.relatedPosts` (Sanity-backed tools), requiring `publishedAt`, producing `kind: 'article'`.
- `fallback` = static links for routes without a tool document (`TOOL_LEARN_LINKS`), producing `kind: 'resource'`.
- Explicit wins; never merged; malformed/query fallbacks dropped.

### 6.9 Purity guarantees

- No network, Sanity client, filesystem, environment, browser or global state.
- No time/randomness; identical input → identical output.
- No mutation of input arrays/objects (verified with deep-frozen fixtures).
- Stable ordering documented per selector.

---

## 7. Test coverage (`tests/relationship-model.test.ts`, 27 tests)

| Group | Tests |
|---|---|
| `sanitizeInternalHref` | accepts relative/absolute site URLs; rejects malformed host, query, fragment, external, protocol-relative, `/search`, `/studio`, empty |
| `selectRelatedArticles` | explicit wins; fallback only when explicit empty/invalid; never concatenated; filters draft/unpublished/missing-title/invalid-slug/current; dedupe; order; limit; empty input |
| Entities/problems | separation; type+label ordering; dedupe; draft/invalid/label-less filtering; empty inputs |
| `selectRelatedTools` | toolUrl vs slug href; fallback only when explicit invalid; malformed/query/duplicate fallback dropped; dedupe/limit |
| `selectLearningPaths` | membership from steps; order; non-member/draft/invalid/title-less/duplicate filtering; invalid post slug |
| `selectProblemsForTool` | reverse `relatedTools` only; title sort; draft/invalid filtering; invalid tool slug |
| `selectToolGuides` | explicit wins; fallback only when empty; no merge; malformed fallback dropped |
| Purity | no input mutation (deep-frozen); deterministic output |

Fixtures mirror real GROQ projections (`_id`, `_type`, `slug.current`, `publishedAt`, `relatedTools[].slug`, `steps[].post.slug`). No fabricated schema fields.

---

## 8. Commands and results

| Command | Result |
|---|---|
| `npx vitest run tests/relationship-model.test.ts` | **27/27 pass** (`tmp/w03c-tests1.out.txt`) |
| `npx tsc --noEmit --incremental false` | **exit 0** (`tmp/w03c-tsc.out.txt`) |
| `npm run lint` | **exit 0** (`tmp/w03c-lint.out.txt`) |
| `npx vitest run` (full) | **514 tests, 509 pass, 5 fail + 1 suite fail** — identical pre-existing failures (`compare`, `compatibility`, `phase9-ux` ×2, `spec10n`, `search.test.ts`), no new failures (`tmp/w03c-full-tests.out.txt`) |
| `npm run build` | **success** (`tmp/w03c-build.out.txt`) |

No formatting tool is configured for this project (`package.json` has no `format` script); ESLint is the style gate.

---

## 9. Out-of-scope items not changed

- No UI/component/page modifications (WEB-03D).
- No adoption of selectors in existing pages; current rendering is unchanged.
- No category URL change (WEB-03E).
- No schema changes; no Sanity content, reference backfill or publish actions.
- No fixes for the three malformed links (WEB-03I).
- No breadcrumb accessibility change (WEB-03I).
- No changes to `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`, WEB-03A report or current-state docs.
- No Git commit/push, deployment, Vercel, DNS or production change.

---

## 10. Risks / limitations / deferred decisions

| Item | Type | Note |
|---|---|---|
| Article targets require `publishedAt` | Limitation | Callers expanding `tool.relatedPosts` or `post.relatedPosts` must project `publishedAt`; otherwise guides/articles are filtered out |
| Tool href accepts any internal path | Limitation | `toolUrl` is trusted when it is a valid internal path (supports `/setup-planner`); callers must pass tool destinations only |
| “Unset” vs “intentionally empty” `relatedPosts` | Limitation | The schema cannot distinguish; fallback still runs when the array is empty. Documented, not invented |
| Legacy helpers still used by UI | Deferred | `prepareArticleLinks` / `prepareEntityLinks` remain until 03D migrates consumers; no behaviour change now |
| Keyword fallback quality | Deferred | Fallback is generic by design; 03D should prefer explicit relationships and dedupe across modules |
| No crawl/orphan data | Out of scope | WEB-03H |
| Sanity counts drift | Accepted | Model has no hardcoded counts |

---

## 11. WEB-03C acceptance checklist

| Criterion | Result |
|---|---|
| Mandatory SPEC gates passed in order | PASS (§2) |
| Exact baseline verified in clean worktree | PASS (`56d3bde`) |
| Stale/dirty root checkout not used | PASS |
| WEB-03, WEB-02, WEB-03A/B, current state read | PASS |
| Source-of-truth matches WEB-03B | PASS (§3) |
| Selectors deterministic, typed, side-effect-free, non-mutating | PASS (§6.9, purity tests) |
| Explicit precedence, no additive fallback | PASS (article/tool/guide tests) |
| Draft/missing/invalid/duplicate excluded | PASS |
| Article entity vs problem distinguishable | PASS |
| Article→Tool / →Path derive only from approved references | PASS |
| Tool→Problem derive only from `problem.relatedTools` | PASS |
| Tool→Guide respects Sanity-backed vs static routes | PASS (precedence + fallback API) |
| Focused tests cover positive/negative/empty/duplicate/order/fallback | PASS (27) |
| Project checks pass or blockers documented | PASS (targeted, tsc, lint, full suite, build) |
| No schema/Sanity/UI/URL/content/Production changes | PASS |
| Final diff only approved files | PASS |
| No commit/push/deploy | PASS |

---

## 12. Final Git status / diff summary

```
tmp/core-impl-worktree
  ?? lib/relationship-model.ts            (new)
  ?? tests/relationship-model.test.ts     (new)
  modified: 0
  deleted:  0
  staged:   0
```

Root repository: unchanged apart from this report (`report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`), which is the designated WEB-03C deliverable.

No other file in the root repo or worktree was created or modified by this phase.

---

## 13. Recommendation for WEB-03D

WEB-03D can begin after review. Recommended entry points:

1. Migrate `RelatedPosts` to `selectRelatedArticles` (explicit first, category fallback), keeping the current visual component.
2. Split `RelatedDatabase` into `selectRelatedEntities` + `selectRelatedProblems` modules.
3. Replace `RelatedResources` tool rules with `selectRelatedTools` where a reverse `tool.relatedPosts` exists; keep keyword fallback only when empty.
4. Add `selectLearningPaths` module using the collection query already used by `/learn`.
5. Add `selectProblemsForTool` to calculator pages.
6. Consolidate the article page’s four relationship blocks into at most three.

Resolve before 03D:

- Confirm the caller projections (especially `publishedAt` on `tool.relatedPosts`).
- Decide explicit-vs-empty semantics for `post.relatedPosts` (fallback behaviour).
- Confirm which three tool routes have no Sanity document (for the static guide fallback).

*End of WEB-03C. Not starting WEB-03D.*
