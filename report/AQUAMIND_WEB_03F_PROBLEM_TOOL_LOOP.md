# AQUAMIND WEB-03F — PROBLEM / TOOL LOOP

**Phase:** WEB-03F
**Date:** 2026-11-17
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS**
**Scope:** Tool → Problem and Tool → Guide relationship modules on tool pages. No schema/content changes, no redirects, no canonical/robots/sitemap/metadata changes, no Sanity writes, no deployment.

---

## 1. Date and baseline

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Worktree | `tmp/core-impl-worktree` |
| HEAD | `56d3bde` (= `origin/main`) |
| Production | `56d3bde` deployment (unchanged) |
| Root checkout | Pre-existing dirty state — untouched |

WEB-03C/03D/03E work in the worktree is the accepted baseline for this phase and was preserved unchanged.

---

## 2. Worktree status before/after

| Point | Entries | Composition |
|---|---:|---|
| Before WEB-03F | 21 | 3 deleted, 4 modified, 14 untracked (approved 03C/D/E carry-over) |
| After WEB-03F | 37 | 3 deleted, 15 modified, 19 untracked |

WEB-03F added exactly:

- `lib/tool-relationships.ts`
- `app/components/tools/ToolRelationships.tsx`
- `app/components/tools/ToolRelationshipGroups.tsx`
- `tests/tool-relationships.test.ts`
- `tests/tool-relationship-components.test.tsx`
- Modified: `app/components/tools/CalculatorLayout.tsx`, the 8 calculator pages, `app/setup-planner/page.tsx`, `app/tools/diagnostic/page.tsx`, and `lib/relationship-data.ts` (new read-only queries).

No 03C/D/E file was reverted or rewritten.

---

## 3. SPEC gates (in order)

| Gate | Status | Evidence |
|---|---|---|
| Instructions (`AGENTS.md`/`CLAUDE.md`) | PASS (documented absence) | No such files in root/worktree |
| Project state + WEB-03 checkpoint + 03A–03E reports | PASS | All present and read before editing |
| Baseline/worktree | PASS | HEAD `56d3bde`; only approved 03C/D/E carry-over present |
| Data inventory (tool docs, reverse problem references) | PASS | See §4 |
| Route/data-source matrix | PASS | See §5 |
| Scope plan | PASS | Only Tool → Problem / Tool → Guide; no entity/schema/SEO work |

---

## 4. Data inventory (verified 2026-11-17)

### 4.1 Sanity `tool` documents — 9

`aquarium-volume`, `co2`, `dosing`, `lighting`, `pump-flow`, `salt-mixing`, `setup-planner` (served at `/setup-planner`), `stocking`, `water-change`.

### 4.2 Tool routes without a Sanity `tool` document — 3

`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic`. These are the **only** routes eligible for the static `TOOL_LEARN_LINKS` fallback.

### 4.3 Problem → Tool reverse references (published only)

| Tool | Problems referencing it | Rendered (cap 5) |
|---|---:|---:|
| `water-change` | 10 | 5 |
| `lighting` | 3 | 3 |
| `dosing` | 2 | 2 |
| `stocking` | 1 | 1 |
| Other Sanity tools | 0 | 0 |

Problems are selected from `problem.relatedTools` only; no keyword, category or title matching is used.

---

## 5. Route → data-source matrix

| Route | Tool → Problem source | Tool → Guide source | Heading style |
|---|---|---|---|
| `/tools/water-change` | `problem.relatedTools` | `tool.relatedPosts` | Problems + Related guides |
| `/tools/lighting` | `problem.relatedTools` | `tool.relatedPosts` | Problems + Related guides |
| `/tools/dosing` | `problem.relatedTools` | `tool.relatedPosts` | Problems + Related guides |
| `/tools/stocking` | `problem.relatedTools` | `tool.relatedPosts` | Problems + Related guides |
| `/tools/aquarium-volume` | `problem.relatedTools` (none) | `tool.relatedPosts` | Related guides |
| `/tools/co2` | `problem.relatedTools` (none) | `tool.relatedPosts` | Related guides |
| `/tools/pump-flow` | `problem.relatedTools` (none) | `tool.relatedPosts` | Related guides |
| `/tools/salt-mixing` | `problem.relatedTools` (none) | `tool.relatedPosts` | Related guides |
| `/setup-planner` | `problem.relatedTools` (none) | `tool.relatedPosts` | Related guides |
| `/tools/aquarium-calculator` | not derived (no tool document) | static `TOOL_LEARN_LINKS` | Related resources |
| `/tools/compatibility-checker` | not derived (no tool document) | static `TOOL_LEARN_LINKS` | Related resources |
| `/tools/diagnostic` | not derived (no tool document) | static `TOOL_LEARN_LINKS` | Related resources |

---

## 6. Selector behaviour — Tool → Problem

- Input: published `problem` documents whose `relatedTools` reference the tool's Sanity `_id`.
- Filters: draft IDs, unpublished/missing documents, invalid or missing slugs, missing titles, and any row that does not actually reference the tool slug.
- Deterministic ordering by problem title (`localeCompare`), then dedupe by href.
- Cap: **5** problems.
- Hrefs are sanitized internal `/problems/<slug>` values; nothing is generated from titles.
- No fallback is used: a tool with zero reverse references renders no problems module.

## 7. Selector behaviour — Tool → Guide (explicit vs static)

- Sanity-backed tool: guides come from `tool.relatedPosts` only (published, valid slug, non-draft), ordered as authored, deduped, capped at **3**.
- A Sanity-backed tool with an empty `relatedPosts` renders **no guide module**. The static map is never merged in and never used as a fallback.
- Route without a Sanity tool document: guides come from `TOOL_LEARN_LINKS[route]`, validated and capped at 3, labelled `kind: "resource"`.
- Reason: the static map is a legacy editorial shortcut; using it for a Sanity-backed tool would duplicate or contradict the explicit relation.

## 8. Rendered modules and labels

- `ToolRelationshipGroups` renders one `<section aria-label="Tool relationships">` containing up to two labelled groups:
  - **Troubleshoot related problems** — problem links.
  - **Related guides** — explicit `tool.relatedPosts` articles.
  - **Related resources** — static fallback destinations only.
- Each group is a `<div aria-labelledby=…>` with an `<h2>` heading and a wrapping flex list, so mobile wraps instead of overflowing.
- Cross-module href dedupe: problems are taken first, then guides, so the same destination never appears twice on a page.
- Both groups empty ⇒ component returns `null` (no empty card, no "Learn more" heading).
- The old `Learn more` blocks in `CalculatorLayout` and `/tools/diagnostic` were replaced by this component; the legacy heading no longer exists in rendered HTML.

---

## 9. Tests

| File | Tests | Coverage |
|---|---:|---|
| `tests/tool-relationships.test.ts` | 11 | Explicit guides only, no fallback for Sanity-backed tools, static fallback only without a tool document, invalid/draft filtering, title ordering, cap 5/3, cross-module dedupe, no input mutation |
| `tests/tool-relationship-components.test.tsx` | 5 | Both groups, problems-only, guides-only, static "Related resources" label, empty ⇒ renders nothing |
| **Focused total** | **16** | **16/16 pass** |

Regression: `tests/relationship-model.test.ts` still passes (42/42 when run with the two new files).

Full suite: **564 tests / 559 pass**, with the **same 5 pre-existing failures and the same pre-existing failing suite** as the 03D/03E baseline:

- `tests/compatibility.test.ts`
- `tests/spec10n-integration.test.ts`
- `tests/phase9-ux.test.ts` (2)
- `tests/compare.test.ts`
- `tests/search.test.ts` (suite-level failure)

No new failing test was introduced (+16 tests vs the 03E baseline of 548/543/5+1).

---

## 10. Static checks

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | success (production build) |

---

## 11. Runtime verification (production build, `localhost:3106`)

All 12 tool routes returned HTTP 200 and rendered correct module shapes:

| Route | Problems | Guides | Bad hrefs | Duplicate links | Page errors |
|---|---:|---:|---:|---:|---:|
| `/tools/water-change` | 5 | 2 | 0 | 0 | 0 |
| `/tools/lighting` | 3 | 1 | 0 | 0 | 0 |
| `/tools/dosing` | 2 | 2 | 0 | 0 | 0 |
| `/tools/stocking` | 1 | 2 | 0 | 0 | 0 |
| `/tools/aquarium-volume` | 0 | 2 | 0 | 0 | 0 |
| `/tools/co2` | 0 | 2 | 0 | 0 | 0 |
| `/tools/pump-flow` | 0 | 2 | 0 | 0 | 0 |
| `/tools/salt-mixing` | 0 | 1 | 0 | 0 | 0 |
| `/tools/aquarium-calculator` | 0 | 2 (static) | 0 | 0 | 0 |
| `/tools/compatibility-checker` | 0 | 2 (static) | 0 | 0 | 0 |
| `/setup-planner` | 0 | 2 | 0 | 0 | 0 |
| `/tools/diagnostic` | 0 | 2 (static) | 0 | 0 | 0 |

Every rendered relationship destination was fetched directly and returned **200**; zero "Learn more" headings remained; zero console/page errors.

Example explicit guide destinations: water-change → two water-change articles; salt-mixing → one beginner guide; static fallback: calculator → `/learn/beginner-s-first-freshwater-aquarium` + `/setup-planner`, compatibility-checker → `/species` + `/corals`, diagnostic → `/problems` + `/problems/diagnose`.

---

## 12. Responsive and accessibility checks

- 390 px viewport on `/tools/water-change` (richest page): `scrollWidth = 390`, **no horizontal overflow**, screenshot captured.
- Groups use `<section>` + `<h2>` + `aria-labelledby`; links are real anchors with visible text and 44 px-ish tap padding via `py-1.5 px-3`.
- Links use the existing aqua focus/hover styling; no icon-only links, no `href="#"`, no JavaScript-only navigation.
- Empty modules are not rendered, so no empty landmark or orphan heading exists.

---

## 13. Preservation of WEB-03C/D/E

- `lib/relationship-model.ts`, `lib/article-relationships.ts`, `lib/category-links.ts` were not modified in this phase (03F only consumes the existing `selectProblemsForTool` and `selectToolGuides` selectors).
- `tests/relationship-model.test.ts`, `tests/article-relationships.test.ts`, `tests/category-links.test.ts`, `tests/seo-routes.test.ts` still pass and were not weakened.
- Article page consolidation (3 relationship blocks) and `/category/<slug>` hub connectivity remain in place; no article or homepage markup was changed in this phase.

## 14. No side effects

No Sanity writes, no schema or content edits, no redirects, no canonical/robots/sitemap/metadata changes, no category URL policy changes, no commit, no push, no deployment, no production mutation. Root checkout untouched. All changes remain uncommitted in `tmp/core-impl-worktree`.

---

## 15. Deferred

- Problem → Entity / Problem → Parameter modules (needs schema/editorial decision) — out of scope.
- WEB-03G entity connectivity, WEB-03H orphan detection, WEB-03I full QA (broken-link sweep, breadcrumb a11y).
- Editorial improvement of thin `tool.relatedPosts` relations (data, not code).
- Any change to the static `TOOL_LEARN_LINKS` map beyond the three static-only routes.
