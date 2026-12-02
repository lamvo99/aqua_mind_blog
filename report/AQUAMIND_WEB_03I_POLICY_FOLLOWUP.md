# AQUAMIND WEB-03I — POLICY FOLLOW-UP

**Phase:** WEB-03I Policy Follow-up
**Date:** 2026-11-20
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS WITH FINDINGS**
**Scope:** implement the two approved policies: include collections in the sitemap; create the `/styles` index. No Sanity, schema, URL-policy or unrelated SEO changes.

---

## 1. Preflight and gate result

| Item | Value |
|---|---|
| Worktree | `tmp/core-impl-worktree` |
| Branch / HEAD | `main` at `56d3bde` (= `origin/main`) |
| Worktree entries before | **53** |
| Worktree entries after | **59** |
| Root checkout | `main` at `48148ac`, pre-existing dirty state (511 entries) — untouched |
| Sanity access | none; no dataset mutation |
| Gate result | **PASS** — both exact route sets verified; no blocking conflict |

`AGENTS.md` / `CLAUDE.md` are absent; the existing repository conventions and WEB-03 reports were used. The current sitemap generation, style data, collection definitions, metadata conventions, and previous WEB-03I reports were read before editing.

### 1.1 Collections preflight

All nine approved routes return **200**, are self-canonical, and are `index,follow`:

- `/collections`
- `/collections/beginner-freshwater`
- `/collections/nano-aquarium`
- `/collections/low-tech-planted`
- `/collections/shrimp-aquarium`
- `/collections/beginner-reef`
- `/collections/soft-coral`
- `/collections/nano-marine`
- `/collections/beginner-invertebrates`

`fowlr` is **not** included: it remains an intentionally unpublished definition in `UNPUBLISHED_COLLECTIONS`; `/collections/fowlr` is a soft-404 page (`200` + `noindex`, “Collection not found”), not published content. No route or content was created for it.

### 1.2 Styles preflight

The eight existing detail routes return **200**, are self-canonical, and are `index,follow`:

- `/styles/iwagumi` — Iwagumi
- `/styles/dutch` — Dutch Aquascape
- `/styles/nature-aquarium` — Nature Aquarium
- `/styles/jungle` — Jungle Style
- `/styles/biotope` — Biotope
- `/styles/walstad` — Walstad (El Natural)
- `/styles/reef` — Reef Aquarium
- `/styles/paludarium` — Paludarium

`/styles` returned **404** before this implementation.

---

## 2. Implemented changes

### 2.1 Collections sitemap (Policy A)

- Added `/collections` to the static list path set.
- Exported `SETUP_COLLECTION_SLUGS` from `lib/collections.ts`, derived from the same eight `DEFINITIONS` used by the detail pages. This avoids a second hardcoded route list and excludes `UNPUBLISHED_COLLECTIONS` / `fowlr`.
- Added one sitemap entry per published collection slug with the existing static-page convention: `weekly`, priority `0.6`, no fabricated `lastModified`.
- No other sitemap route, ordering, canonical, robots or indexability policy changed.

**Sitemap delta:** 579 → **588 URLs** (+9). All 566 indexable resources are now represented; collection URLs appear exactly once, with no query strings, duplicates or `fowlr`.

### 2.2 `/styles` index (Policy B)

New `app/styles/page.tsx`:

- Server-rendered page; no client-side JavaScript added.
- One H1: “Aquascaping styles”.
- Concise introduction explaining that the guides cover design principles, planting approach and maintenance demands.
- Eight cards sourced from `STYLES` in `lib/styles.ts`: title, tagline and summary; all information already exists in the project.
- Each card links to its existing `/styles/<slug>` detail route exactly once.
- Uses the existing container, typography, aqua palette, card, spacing and responsive grid conventions.
- Metadata: title “Aquascaping Styles”; description based on the eight existing styles; self-canonical `https://www.aquamind.life/styles`; OpenGraph metadata.
- `/inspiration` now has one small “Browse style guides” link to `/styles`, providing a real discovery path without changing navigation architecture.

`/styles` is **not added to the sitemap** because the user’s sitemap approval covered `/collections` and its eight children only; this remains a separate SEO decision.

---

## 3. Files changed

| File | Change |
|---|---|
| `app/sitemap.ts` | Added `/collections` and derived eight collection routes |
| `lib/collections.ts` | Exported `SETUP_COLLECTION_SLUGS` from existing definitions |
| `app/styles/page.tsx` | New server-rendered styles index |
| `app/inspiration/page.tsx` | Added one discovery link to `/styles` |
| `tests/sitemap.test.ts` | Added collection sitemap coverage and `fowlr` exclusion test |
| `tests/styles-index.test.tsx` | New H1/link/metadata regression test |
| `report/AQUAMIND_WEB_03I_POLICY_FOLLOWUP.md` | This report |
| `report/AQUAMIND_WEB_03_CHECKPOINT.md` | Policy follow-up checkpoint |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Current-state update |

No existing collection/style detail slug, canonical, robots, redirect or content was changed. No Sanity/schema change; no dependency added.

---

## 4. Validation

### 4.1 Tests

| Command | Exit | Result |
|---|---:|---|
| Focused policy tests (`sitemap`, `styles-index`, `breadcrumb`, `related`, `hub-data`, `footer`) with `--maxWorkers=1` | 0 | **23/23 pass** |
| `npx tsc --noEmit --incremental false` | 0 | pass |
| `npm run lint` | 0 | pass |
| `npm run build` | 0 | production build success |
| `npx vitest run --maxWorkers=2` | 1 | **571 tests / 566 pass**, 49 files |
| `git diff --check` | 0 | no whitespace errors; pre-existing LF/CRLF warnings only |

Known failures remain unchanged:

- `tests/compare.test.ts > compare config > covers all four database types`
- `tests/compatibility.test.ts > checkCompatibility > known compatible pair with no other issues → ok severity`
- `tests/phase9-ux.test.ts > database hub > each category has a count`
- `tests/phase9-ux.test.ts > navigation consistency > all databaseNav hrefs`
- `tests/spec10n-integration.test.ts > compatibility-checker query`
- `tests/search.test.ts` suite error (`Cannot find package '@/lib/search'`)

Delta vs the consolidated-remediation baseline: **+3 tests / +3 pass / +1 file**; no new failure signature.

### 4.2 Runtime / sitemap

- All 9 collection routes: HTTP **200**, self-canonical, `index,follow`.
- All 8 style detail routes: HTTP **200**, self-canonical, `index,follow`, unchanged.
- `/styles`: HTTP **200**, one H1, self-canonical, `index,follow`.
- `/styles` has exactly **8** `/styles/<slug>` links (confirmed by unit test and runtime DOM); mobile 390 px: `scrollWidth = 390`, no overflow.
- Sitemap: **588 URLs**; the 9 collection URLs appear exactly once; `/styles` is absent by design; 8 style detail URLs remain present; no duplicate URLs, query strings or `fowlr`.
- **566/566** indexable resources are in the sitemap.
- Web-03H crawl: 597 resources, 566 indexable, 221 connected, 254 hub/index, 91 weak, 0 true orphans, 0 sitemap-only, 31 excluded; unknown/broken internal links **0**; stored references 3,414 / unresolved 0.

### 4.3 Accessibility / responsive

- Axe on `/styles`: **0 violations**.
- Axe on `/collections/low-tech-planted`: **0 violations**.
- Axe on representative style details `/styles/iwagumi` and `/styles/reef`: one **pre-existing** color-contrast node each on the “Style guide” kicker. These detail pages were not modified; the finding is not introduced by this task and remains a separate detail-page token cleanup.
- `/styles` keyboard focus: visible (`:focus-visible`, 3px outline observed).
- 390 px `/styles`: no horizontal overflow.

---

## 5. Scope audit

- Only the files in §3 changed.
- No Sanity document, dataset, schema, publication or editorial content changed.
- No existing collection or style detail slug/route/canonical/robots changed.
- No redirect or URL-policy change.
- No unrelated SEO remediation.
- No dependency added; no generated build artifacts or secrets added.
- Existing WEB-03C–03I carry-over preserved; no reset/clean/stash/overwrite.
- No commit, push or deploy.

---

## 6. Remaining findings

1. `/styles` is intentionally **not in the sitemap**; adding it would be a separate SEO decision (it is now reachable from `/inspiration` and returns 200/indexable).
2. Pre-existing contrast on `/styles/iwagumi` and `/styles/reef` “Style guide” kickers; detail pages were explicitly out of scope.
3. Known test failures and `search.test.ts` suite error remain test debt.
4. Editorial weak-link/coral work and the malformed Neocaridina slug remain unchanged.

## 7. Next approval needed

No further approval is required for the two approved policies. If desired, separately approve adding `/styles` to the sitemap and a small style-detail contrast cleanup.

---

**Final status: PASS WITH FINDINGS** — approved collections sitemap and `/styles` index implemented and verified; no Sanity, schema, URL-policy, commit, push or deploy changes.
