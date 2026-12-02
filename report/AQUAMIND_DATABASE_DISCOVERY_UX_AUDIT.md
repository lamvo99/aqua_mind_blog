# AQUAMIND — DATABASE DISCOVERY UX AUDIT

**Phase:** Database Coverage Phase 1
**Date:** 2026-11-20
**Status:** PARTIAL — discovery walkthroughs complete; content-production workflow source unavailable.
**Mode:** read-only expert walkthrough, no user-session analytics available.

---

## 1. Current discovery architecture

| Entry point | Route | Role |
|---|---|---|
| Database hub | `/database` | Lists six families with live counts |
| Listings | `/species`, `/invertebrates`, `/plants`, `/corals`, `/equipment`, `/problems` | Full database grids with client-side search/filters |
| Detail pages | `/{family}/{slug}` | Care/profile data, relationship modules, resources |
| Global search | `/search` + navbar modal + `/api/search` | Cross-content search, 7 types |
| Finder | `/finder` | Guided preference quiz across 5 entity types |
| Setup collections | `/collections` + 8 children | Goal-based record collections |
| Learning paths | `/learn` + 4 paths | Curated article/tool steps |
| Knowledge hubs | `/hubs` + 4 hubs | Article-led topic hubs |
| Style guides | `/styles` + 8 detail pages | Aquascaping style guidance |
| Inspiration | `/inspiration` + 10 records | Real scape examples |
| Problems | `/problems`, `/problems/diagnose` | Category/search list and symptom wizard |

All indexable family detail pages are linked from their listing and from the sitemap (566/566 after the policy follow-up). Empty categories are `noindex`; `/search` is `noindex`.

---

## 2. Search behavior

### 2.1 Implementation

- `lib/search-core.ts` normalizes diacritics, tokenizes, ranks exact name, exact scientific, exact alias/local, prefix, token, substring, fuzzy/typo, excerpt.
- Searches `name`/`title`, `scientificName`, `aliases`, `localNames`, `excerpt`.
- `lib/search-server.ts` caches a corpus of **7 types**: species, invertebrate, plant, coral, equipment, post, tool.
- `app/api/search` validates query length 2–80, type, limit and returns `no-store`/cached JSON.
- `/search` uses `noindex`; the modal and full page share the same API.

### 2.2 Coverage gap

The search corpus covers **476** documents:
`species 218 + invertebrate 56 + plant 62 + coral 48 + equipment 46 + posts 37 + tools 9`.

It excludes:

- **43 problems** — a user searching “ammonia” gets articles/equipment but no problem guide.
- **10 inspiration records**.
- **4 learning paths, 8 setup collections, 40 categories**.
- `origin`, `region`, `localNames` (where absent), `reefCompatibility`, `coralType` are not searchable fields beyond title/alias/excerpt.

Read-only API checks:

| Query | Total | Top result types | Observation |
|---|---:|---|---|
| `neon` | 7 | fish | Good alias/name matching |
| `betta` | 5 | fish | Wild/trade species mostly discoverable |
| `clownfish` | 8 | fish | Good marine common-name coverage |
| `lps` | 19 | corals | Works indirectly through excerpt/name, not a facet |
| `ammonia` | 7 | articles/equipment | **No problem guide returned** |
| `vietnam` | **0** | — | Origin data exists for 5 species but is not searchable |

---

## 3. Filter and listing behavior

| Family | Filters present | Data/filter fit |
|---|---|---|
| Species | waterType, difficulty, temperament, diet, aquariumStyle; ranges tank/size/temp | Strong, but no region/origin; predator via mixed style labels |
| Plants | placement, difficulty, light, CO2, growth, aquariumStyle, region | Region has **0/62** values, so the filter is absent/empty |
| Corals | coralType, difficulty, light, flow, placement, aquariumStyle | Strong; coralType 4 groups populated |
| Invertebrates | waterType, group, difficulty, aquariumStyle, region; ranges size/temp | Region has **0/56** values |
| Equipment | category, aquariumStyle; ranges tank/power | No waterType/brand filter; waterType/brand 0/46 |
| Problems | text search + category only | No severity/time/affected/waterType filter; those fields are 0/43 |
| Inspiration | style/difficulty chips (client-only) | No URL state, no canonical/filter indexing |
| Search | type facets (7 types) | Problems/inspiration/collections missing |
| Finder | tank size, experience, water type, style, difficulty/preferences | Useful secondary path; not a full filter matrix |

Technical findings:

1. **Client-side filtering only.** `DatabaseGrid` receives every record and filters in the browser; there is no server-side pagination. A 218-species payload is manageable but grows linearly.
2. **URL state is written with `history.replaceState`**, so filters are shareable, but the server always renders the unfiltered grid.
3. **Hydration mismatch on filtered URLs.** Every tested filtered listing produced React error `#418` (server HTML differs from client-filtered HTML). Example: `/species?difficulty=Beginner`, `/corals?coralType=lps`. Plain `/species` had no error.
4. **Filter URLs are canonical to the base listing and `index,follow`.** This avoids duplicate indexing but does not make the filtered result crawlable; the canonical/filter behavior should be an explicit policy in Phase 2.
5. **No sort control** on listings; source order is name/order from the database query.
6. **No pagination/load-more**; a single client grid carries the full family payload.
7. **No filter count** or active-filter summary beyond a small badge; filters are discoverable on desktop and collapse on mobile.
8. **Problem grid** has category chips + text search only; the triage severity/time/affected fields cannot be used because data is empty.

---

## 4. Ten expert walkthroughs

These are expert walkthroughs, not user-session tests.

| # | Journey | Route / action | Result | Finding |
|---|---|---|---|---|
| 1 | Beginner wants an easy freshwater fish | `/species?difficulty=Beginner&waterType=freshwater` | **64** fish cards | Works; filter UI and results are clear |
| 2 | Organism for a shrimp tank | `/invertebrates?waterType=freshwater&group=shrimp` | **19** shrimp cards | Works; no tank-size/parameter cross-filter |
| 3 | Browse LPS vs SPS corals | `/corals?coralType=lps` / `sps` | **22** LPS / **11** SPS | Works; coralType facet good |
| 4 | Reef fish + compatibility caveats | `/species?waterType=saltwater&aquariumStyle=Mixed%20Reef` | **39** fish | Results exist; `reefCompatibility` only 34/218 and no filter |
| 5 | Predator aquarium | `/species?aquariumStyle=Predator` | **45** fish | No predator collection; `isPredator` 68 vs style 45 |
| 6 | Native Vietnamese freshwater species | `/species?region=Vietnam` | **0** | No region value; 5 species mention Vietnam only in `origin`; search `vietnam` 0 |
| 7 | Low-tech/no-CO₂ plants | `/plants?co2=None&light=Low` | **15** plants | Works; low-tech collection also exists |
| 8 | Problem → organism/equipment/guide | `/problems?category=fish` → problem detail | **17** problems | Problem pages have articles/tools; no affected-type/equipment/entity relation |
| 9 | Nano marine / beginner reef setup | `/collections/nano-marine`, `/collections/beginner-reef` | **18** species links each | Collections are useful; no marine hub; FOWLR absent |
| 10 | Search-engine direct detail → onward | `/species/betta-splendens` | Detail rendered | Article/entity/equipment/hub modules exist; axe 0 on this sample |

### Journey friction summary

- Fast, functional journeys: beginner fish, shrimp, LPS/SPS, low-tech plants, nano marine collections.
- Dead end: native Vietnam (0 results/filter/search).
- Weak: predator discovery (competing fields, no collection), reef caveats (sparse compat data), problem-to-organism (no relation field).
- Technical defect: filtered listing URLs hydrate with React error #418.
- Search omission: problems and inspiration are invisible to global search.

---

## 5. Mobile and accessibility

- `/species` at 390px: `scrollWidth = 390`, no horizontal overflow.
- Filtered listing pages: console React #418 (hydration), not a visual crash.
- Axe on representative listings:
  - `/species`: color-contrast 3 nodes, heading-order 1 node (H3 card after H1 without H2).
  - `/corals?coralType=lps`: color-contrast 2, heading-order 1, plus hydration error.
  - `/problems?category=fish`: color-contrast 4.
  - `/collections/nano-marine`: 0 violations.
  - `/species/betta-splendens`: 0 violations.
- The listing contrast issues are pre-existing and separate from the consolidated WEB-03I relationship-component fixes; they are database-card/kicker styling, not the new relationship modules.

---

## 6. Target-state discovery model (conceptual only)

1. **Faceted listings with server-readable URL state:** environment, organism group, difficulty, care range, region, style/system; stable canonical/filter policy.
2. **Cross-family facets:** water type + system + region + difficulty shared semantics across fish/plants/corals/invertebrates/equipment.
3. **Search all relevant content:** problems, inspiration, setup collections and categories; index common names, scientific names, aliases, origin/region and style.
4. **Native/local discovery path:** controlled region facet + origin/local-name search + a native-species collection/editorial hub.
5. **System hubs:** marine/reef, shrimp, predator/FOWLR, native; distinct from organism-type hubs.
6. **Problem-to-care graph:** affected organism/equipment links where explicitly evidenced, not inferred from keywords.
7. **Detail-page onward paths:** preserve WEB-03D/F/G modules; add coral and marine article coverage.
8. **Performance:** server-side filter/pagination or a bounded client payload; avoid 218-card hydration mismatch.
9. **Accessible listing cards:** one heading level after the page H1, readable metadata contrast, explicit filter labels.

---

## 7. Verdict

The basic discovery system works for common freshwater/planted/shrimp and coral-type journeys. The highest-impact UX gaps are native-region discovery, search coverage, predator/system disambiguation, problem triage/relations, and the filtered-listing hydration defect. No UX or code changes were made in Phase 1.
