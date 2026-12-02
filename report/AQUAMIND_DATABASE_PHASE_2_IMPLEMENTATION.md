# AQUAMIND DATABASE PHASE 2 - IMPLEMENTATION REPORT

**Task:** Database Phase 2 - discovery integrity, search coverage, Native Vietnam UX, listing accessibility, filter URL SEO
**Date:** 2026-11-20
**Worktree:** `tmp/core-impl-worktree`
**Baseline:** `b4a467b2a97df0e857ae4014bfe510bef96b1b63` (= `origin/main`)
**Status:** **PASS** (scoped implementation and verification complete; five pre-existing test failures remain unchanged)

---

## 1. Preflight

| Item | Value |
|---|---|
| Repository worktree | `tmp/core-impl-worktree` |
| HEAD before / after | `b4a467b` / `b4a467b` |
| `origin/main` | `b4a467b` |
| Worktree state before edits | clean |
| Worktree state after edits | 18 entries: 13 modified files, 5 new files (uncommitted) |
| Root checkout | `48148ac`, pre-existing dirty state (521 entries), untouched |
| Branch | detached HEAD, same as the Phase 1 baseline |
| Phase 1 reports read | coverage, discovery UX, taxonomy/schema, content reconciliation, roadmap, checkpoint, current state |

Baseline reproduction: **571 tests / 566 passing**, 49 test files, with five known failures plus the `tests/search.test.ts` suite error. The same failures are present after Phase 2 and are listed in section 7.

No Sanity mutation, schema change, content/data backfill, publishing, commit, push, deploy, or production operation was performed.

---

## 2. What changed

### A. Filtered-listing hydration integrity

**Root cause:** `DatabaseGrid` initialized filter state from `window.location.search` only. The server rendered the unfiltered grid while the client's first render filtered immediately, producing React error #418 on direct filtered loads.

**Implementation:**
- Listing pages now read Next.js server `searchParams`, parse them with `parseListingQuery`, and pass `initialQuery` into `DatabaseGrid`.
- `DatabaseGrid` initializes `search`, `activeFilters`, and `activeRanges` from `initialQuery`, so server HTML and the first client render match.
- URL remains the source of truth: filter changes write the query string, and a `popstate` listener re-applies URL state on browser Back/Forward.
- Filter/range changes push a history entry; text-search edits replace the current entry so typing does not flood history. A write is skipped when the URL already matches the state, preventing duplicate entries after `popstate`.
- Campaign parameters (`utm_*`, `gclid`, `fbclid`, `msclkid`, `mc_cid`, `mc_eid`) are ignored as filters and do not deindex a clean listing.

**Files:**
- `lib/listing-filters.ts` (new, shared parser)
- `app/components/database/DatabaseGrid.tsx`
- `app/species/page.tsx`, `app/plants/page.tsx`, `app/corals/page.tsx`, `app/invertebrates/page.tsx`, `app/equipment/page.tsx`

### B. Search coverage expansion

**Implementation:**
- Added `problem`, `inspiration`, and `collection` search types, labels, type ordering, and result links.
- Added `origin` and `region` to the search document shape and scoring; matched fields now include `origin` and `region`.
- Extended the corpus query to `problem`, `inspiration`, and `collection` documents, projecting `origin`, `region`, and `publishedAt`.
- Added optional `href` so Sanity collections route to `/learn/[slug]` and static setup collections route to `/collections/[slug]`.
- Added explicit draft/unpublished guards in both GROQ and the row mapper: `!(_id in path("drafts.**"))` and `defined(publishedAt)` for posts.
- Setup-collection search entries are derived from existing `SETUP_COLLECTION_META` in `lib/collections.ts` (no new content).
- Cache key advanced to `spec22-search-corpus-v2`.

**Files:**
- `lib/search-core.ts`
- `lib/search-server.ts`
- `lib/collections.ts`

### C. Native Vietnam discovery

**Implementation:**
- Added a `/species` callout explaining that search matches **origin or distribution text**, not a verified native range.
- The callout links to `/search?q=Vietnam&type=species`, returning the five existing records whose origin text mentions Vietnam.
- No region value was inferred, fabricated, or backfilled; `/species?region=Vietnam` remains a verified-region filter with no data.

**File:** `app/species/page.tsx`

### D. Listing accessibility

- Listing kickers changed from `text-aqua-600` to `text-aqua-700` (contrast).
- Database card title changed from `h3` to `h2` (heading order under the page `h1`).
- Filter units and comparison table headers changed from `gray-400` to `gray-600`.
- Reset and "View profile" links changed to `text-aqua-700`; problems CTA changed to `bg-aqua-700` with `hover:bg-aqua-800`.

**Files:**
- `app/components/database/DatabaseCard.tsx`
- `app/components/database/DatabaseGrid.tsx`
- `app/components/database/ProblemsGrid.tsx`
- `app/problems/page.tsx`
- five listing page kickers

### E. Filtered URL SEO policy

**Policy implemented:**
- Clean listing URLs: `index, follow`, self-canonical.
- Filtered listing URLs: `noindex, follow`, canonical to the clean base path.
- Campaign-tagged clean URLs remain `index, follow` and self-canonical.
- Sitemap remains clean-only: 588 URLs, 0 query URLs.

**Files:**
- `lib/listing-seo.ts` (new)
- `generateMetadata` added to the five database listings and `/problems`

### F. Tests and reports

- `tests/listing-filters.test.ts` (new): parse filters/ranges, Next array values, filtered detection, campaign-parameter handling.
- `tests/listing-seo.test.ts` (new): clean/filtered robots and canonical policy, campaign URLs, live wiring through `generateMetadata`.
- `tests/search-phase2.test.ts` (new): problem/inspiration/collection coverage, origin/region matching, result links, draft/unpublished exclusion.
- `tests/phase9-ux.test.ts`: listing metadata assertions updated from `export const metadata` to `generateMetadata`.
- This report plus checkpoint/current-state updates.

---

## 3. Verification

### Static gates

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| `git diff --check` | exit 0 (line-ending warnings only) |

### Full test suite

| Run | Files | Tests | Passing | Failing |
|---|---|---:|---:|---:|
| Baseline before Phase 2 | 49 | 571 | 566 | 5 + `search.test.ts` suite error |
| After Phase 2 | 52 | 585 | 580 | 5 + `search.test.ts` suite error |

Delta: **+14 tests, +14 passing**. The failing set is identical to the baseline:
- `tests/compare.test.ts` - compare config covers all four database types
- `tests/compatibility.test.ts` - known compatible pair severity
- `tests/phase9-ux.test.ts` - database hub category count
- `tests/phase9-ux.test.ts` - all databaseNav hrefs
- `tests/spec10n-integration.test.ts` - compatibility-checker GROQ projection
- `tests/search.test.ts` - pre-existing suite-level error

No new failure was introduced.

### Filtered-listing runtime evidence

Production build served at `http://localhost:3106`; no React #418, no page errors, and no hydration text on any tested route.

| Route | Cards | Selected controls |
|---|---:|---|
| `/species?difficulty=Beginner` | 81 | Beginner |
| `/corals?coralType=lps` | 22 | lps |
| `/plants?co2=None&light=Low` | 15 | Low, None |
| `/invertebrates?waterType=freshwater&group=shrimp` | 19 | freshwater, shrimp |
| `/equipment?category=Filter` | 4 | Filter |
| `/problems?category=fish` | 17 | Fish health |

### Direct load, refresh, Back/Forward

| Step | URL query | Cards |
|---|---|---:|
| Direct load filtered | `?difficulty=Beginner` | 81 |
| Reset all | clean | 218 |
| Browser Back | `?difficulty=Beginner` | 81 |
| Browser Forward | clean | 218 |
| Reload | clean | 218 |
| Click Beginner | `?difficulty=Beginner` | 81 |
| Click Intermediate | `?difficulty=Intermediate` | 109 |
| Back | `?difficulty=Beginner` | 81 |
| Forward | `?difficulty=Intermediate` | 109 |

Selected controls matched the URL at every step.

### Search runtime evidence

| Query | Total | Top relevant result |
|---|---:|---|
| `ammonia` | 8 | `problem:High Ammonia Poisoning` -> `/problems/high-ammonia` |
| `vietnam` | 5 | `species:Paradise Fish` and four other origin matches |
| `nano marine` | 3 | `collection:Nano marine aquarium` -> `/collections/nano-marine` |
| `reef nano` | 3 | `inspiration:Reef Nano` -> `/inspiration/reef-nano` |
| `beginner reef` | 6 | `collection:Beginner reef aquarium` -> `/collections/beginner-reef` |
| `neon` | 7 | existing species ranking preserved |

### Native Vietnam discovery

- Link present in the rendered DOM: `/search?q=Vietnam&type=species`.
- Visible link text: "Search origin mentions of Vietnam".
- Disclaimer present: "not a verified native-range filter".
- Search returns the five existing Vietnam-origin records; no native range is claimed.

### Accessibility (axe-core)

| Route | Violations |
|---|---:|
| `/species` (clean) | 0 |
| `/plants?co2=None&light=Low` (filtered) | 0 |
| `/invertebrates?waterType=freshwater&group=shrimp` (filtered) | 0 |
| `/equipment?category=Filter` (filtered) | 0 |
| `/corals?coralType=lps` (filtered) | 0 |
| `/problems?category=fish` (filtered) | 0 |
| `/species/betta-splendens` (detail regression) | 0 |
| `/collections/nano-marine` (collection regression) | 0 |

### Metadata and sitemap

| URL | Canonical | Robots |
|---|---|---|
| `/species`, `/plants`, `/corals`, `/invertebrates`, `/equipment`, `/problems` | self | `index, follow` |
| `/species?difficulty=Beginner` | `/species` | `noindex, follow` |
| `/corals?coralType=lps` | `/corals` | `noindex, follow` |
| `/problems?category=fish` | `/problems` | `noindex, follow` |
| `/species?utm_source=newsletter` | `/species` | `index, follow` |

Sitemap: **588 URLs, 0 query-string URLs**.

### Mobile

`/species?difficulty=Beginner` at 390 px: `scrollWidth` 390, no horizontal overflow.

---

## 4. Acceptance mapping

| Requirement | Evidence | Result |
|---|---|---|
| A - No React #418 on filtered routes | six filtered routes, zero console/page errors, correct cards on first response and after hydration | PASS |
| A - Direct load, refresh, Back/Forward | direct/reset/back/forward/reload matrix | PASS |
| B - Problems, Inspiration, Collections searchable | runtime queries and unit tests | PASS |
| B - Origin/region indexed | origin/region tests; five Vietnam origin results | PASS |
| B - Drafts/unpublished excluded | GROQ guards plus `mapSearchRows` test | PASS |
| B - Existing search behavior preserved | `neon` and prior type rankings unchanged | PASS |
| C - Native Vietnam discovery without inference | callout, disclaimer, existing 5 origin records; region filter left empty | PASS |
| D - Listing contrast/heading findings | axe 0 on filtered and unfiltered listings plus detail/collection samples | PASS |
| E - Clean indexable, filtered noindex, clean canonical | runtime metadata table | PASS |
| E - No filtered sitemap URLs | 588 URLs, 0 query URLs | PASS |
| F - Tests and reports | 14 new tests, this report, checkpoint and current-state updates | PASS |

---

## 5. Changed files

Modified:
- `app/components/database/DatabaseCard.tsx`
- `app/components/database/DatabaseGrid.tsx`
- `app/components/database/ProblemsGrid.tsx`
- `app/corals/page.tsx`
- `app/equipment/page.tsx`
- `app/invertebrates/page.tsx`
- `app/plants/page.tsx`
- `app/problems/page.tsx`
- `app/species/page.tsx`
- `lib/collections.ts`
- `lib/search-core.ts`
- `lib/search-server.ts`
- `tests/phase9-ux.test.ts`

New:
- `lib/listing-filters.ts`
- `lib/listing-seo.ts`
- `tests/listing-filters.test.ts`
- `tests/listing-seo.test.ts`
- `tests/search-phase2.test.ts`

Diff stat: 13 tracked files changed, 232 insertions, 81 deletions, plus 5 new files.

---

## 6. Safety and scope

- No Sanity writes, schema changes, content/data backfills, or publishing.
- No commit, push, deploy, or production operation.
- No changes to the root checkout.
- No new dependencies.
- Existing filter semantics, sorting, and client-side filtering model preserved.
- Region/native-range data was not inferred or invented.

---

## 7. Known limitations / residual items

1. The five baseline failures plus the `search.test.ts` suite error remain; they are pre-existing and unrelated to this implementation.
2. Verification was performed against the local production build and published Sanity data, not production infrastructure.
3. Draft exclusion is enforced by published perspective, an explicit drafts-path guard, and a published-post guard; the unit test covers the row mapper, not a live draft document.
4. Filtered result pages remain client-filtered over the full family payload; server pagination was out of scope.
5. `/species?region=Vietnam` still returns zero because no verified region data exists; this is intentional and explained in the UI.
