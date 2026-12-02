# AQUAMIND — DATABASE COVERAGE & DISCOVERY PHASE 1

**Phase:** Database Coverage Phase 1
**Date:** 2026-11-20
**Baseline:** `b4a467b2a97df0e857ae4014bfe510bef96b1b63` (current `main` / `origin/main`)
**Worktree:** `tmp/core-impl-worktree` (clean before audit)
**Status:** **PARTIAL** — comprehensive audit completed; the supplied `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` file was not present, and workbook-to-content mapping is heuristic and needs editorial validation.
**Mode:** read-only. No application code, tests, schema, Sanity data, content, URLs or reports outside this phase were changed.

---

## 1. Executive summary

AquaMind has **473 published structured records** across five database families (species 218, plants 62, corals 48, invertebrates 56, equipment 46), plus **43 problems, 10 inspiration records, 37 posts, 9 tool documents, 4 learning paths and 8 setup collections**. Detail routes are complete and indexable for those documents; the sitemap contains all **566/566** indexable resources after the approved policy follow-up.

The database is broad enough to support common freshwater community, planted/low-tech, shrimp, coral-type (LPS/SPS/soft/NPS), equipment and basic problem journeys. It is **not yet a reliable discovery system for native Vietnamese species, predator/FOWLR systems, reef caveats, or problem-to-organism/equipment journeys**. The most serious data issue is that **problem triage/action fields are completely empty on all 43 problems** despite the schema supporting them.

### Key numbers

| Metric | Value |
|---|---:|
| Published database entities | **430** |
| Problems | **43** |
| Posts | **37** (36 canonical; 1 malformed slug) |
| Inspiration | **10** |
| Tool documents / routes | **9 / 13** |
| Learning paths / setup collections | **4 / 8** |
| Categories | **40** (10 indexable, 30 empty/noindex) |
| Drafts (excluded) | **14** (8 posts, 4 invertebrates, 1 species, 1 plant) |
| Indexable resources audited (WEB-03H) | **566** |
| True orphans / sitemap-only | **0 / 0** |
| Weakly connected resources | **90** |
| Sitemap URLs | **588** |
| Workbook sheets / topics | **29 / 1,004** |
| Expert journeys tested | **10** |

---

## 2. Scope, sources and method

### 2.1 Evidence sources

- Live Sanity published dataset via existing read-only client (`useCdn:false`, published perspective).
- Sanity schemas: `sanity/schemaTypes/*.ts`.
- GROQ/query code: `lib/database.ts`, `lib/relationship-data.ts`, `lib/search-server.ts`, listing pages.
- Rendered production build at `http://localhost:3106`.
- `aquarium_content_plan.xlsx` (read-only, 29 sheets).
- Prior accepted reports: WEB-03H orphan audit, WEB-03I final QA/consolidated remediation/policy follow-up.
- `report/AQUA_BLOG_CURRENT_STATE.md` and WEB-03 checkpoint.

### 2.2 Method limits

- The supplied content-production workflow `.md` was **not found** in the repository. Its principles could not be inspected; this is the reason for `PARTIAL` status.
- The workbook is Vietnamese; entity names are mostly English. Topic matching is a deterministic heuristic (normalized title/name/scientific/alias/local-name matching), not a human bilingual editorial map.
- No user analytics/session data was available; the 10 journeys are **expert walkthroughs**.
- Draft count was read with raw perspective; draft content was not rendered or published.
- The site is a Next.js production build; client-side filter state can differ from server HTML. This is reported as a UX defect, not used to claim data missing.

---

## 3. Entity inventory

| Family | Published | Valid detail routes | Core-field complete | Related articles | Related problems | Inbound connectivity |
|---|---:|---:|---:|---:|---:|---|
| Species / fish | 218 | 218 | 217 (99.5%) | 40/218 | 131/218 | 26 connected, 145 hub-only, 47 weak |
| Plants | 62 | 62 | 59 (95.2%) | 37/62 | 52/62 | 54 connected, 5 hub-only, 3 weak |
| Corals | 48 | 48 | 41 (85.4%) | **0/48** | 36/48 | 10 connected, 29 hub-only, 9 weak |
| Invertebrates | 56 | 56 | 50 (89.3%) | 9/56 | 42/56 | 28 connected, 18 hub-only, 10 weak |
| Equipment | 46 | 46 | 26 (56.5%) | 21/46 | 9/46 | 26 connected, 14 hub-only, 6 weak |
| Problems | 43 | 43 | 21 (48.8%) | 20/43 | — | 21 connected, 20 hub-only, 2 weak |
| Inspiration | 10 | 10 | 10 (100%) | 9/10 | — | 0 connected, 10 hub-only |
| Tools | 9 docs / 13 routes | 13 | — | 9/9 docs | — | 11 connected, 1 hub-only, 1 weak |
| Learning paths | 4 | 4 | — | — | — | 2 connected, 2 weak |
| Setup collections | 8 | 8 | — | — | — | 8 hub-only; all now sitemap |
| Categories | 40 | 10 indexable | — | — | — | 6 connected, 4 weak; 30 excluded |

All 566 indexable routes returned HTTP 200 in the WEB-03H/03I crawl. The malformed post `29185395-aafd-44b6-bb37-3f489d604a56` remains excluded; no slug was changed.

---

## 4. Master coverage matrix

| Family / segment | Environment / subtype | Published | Valid routes | Required fields | Taxonomy | Search | Filters | Hub/listing | Related connectivity | SEO | Status | Evidence |
|---|---|---:|---:|---|---|---|---|---|---|---|---|---|
| Fish — all | freshwater/saltwater/brackish | 218 | 218 | 99.5% | waterType/difficulty/temperament/diet/style GOOD; origin 60%, region 83%, reef flag 16% | Yes | Strong | `/species`, `/database` | 26/145/47 | All sitemap | **PARTIAL** | species schema/data; taxonomy JSON |
| Fish — marine | saltwater 54 | 54 | 54 | high | reef compatibility only 34/218; style mixed | Yes | waterType/style | no marine hub | subset of species | sitemap | **PARTIAL/THIN** | taxonomy + journeys |
| Plants | freshwater | 62 | 62 | 95.2% | light/CO₂/difficulty GOOD; region 0% | Yes | Strong incl. low-tech | `/plants`, planted hub | 54/5/3 | sitemap | **GOOD** | plant data |
| Corals | marine; soft/LPS/SPS/NPS | 48 | 48 | 85.4% | coralType/light/flow good; 5–7 missing flow/placement/aggression | Yes | Strong | `/corals`; no marine hub | 10/29/9; 0 articles | sitemap | **PARTIAL/THIN** | coral data |
| Invertebrates | fresh/salt/brackish; shrimp/snail/crab/etc. | 56 | 56 | 89.3% | group/water/difficulty good; region 0%; reef flag 48% | Yes | Strong | `/invertebrates` | 28/18/10 | sitemap | **PARTIAL** | data + journeys |
| Equipment | categories incl. filter/light/pump/heater/CO₂ | 46 | 46 | 56.5% | category/style good; waterType/brand 0%; flow 13%, power 52% | Yes | Category/style only | `/equipment`, equipment hub | 26/14/6 | sitemap | **PARTIAL** | schema/data |
| Problems | fish/algae/water/equipment/plants | 43 | 43 | 48.8% core; triage 0% | legacy `water`/`plants` 10; severity/time/affected/tags 0 | **No** | Category + text only | `/problems`, diagnose | 21/20/2 | sitemap | **INCONSISTENT** | problem data |
| Inspiration | 7 styles | 10 | 10 | 100% | style good; plants 2/10, equipment 0/10 | No | Style/difficulty client-only | `/inspiration` | 0/10/0 | sitemap | **THIN** | data |
| Tools | calculators/diagnostic | 9 docs/13 routes | 13 | n/a | 3 static-only routes | Yes for 9 docs | n/a | `/tools`, entity resources | 11/1/1 | sitemap | **GOOD** | routes |
| Learning paths | 4 | 4 | 4 | n/a | path steps | No | n/a | `/learn` | 2/2 | sitemap | **GOOD** | collections |
| Setup collections | 8 goal-based | 8 | 8 | generated | definitions | No | n/a | `/collections` | 8 hub-only | all sitemap | **GOOD** | policy follow-up |
| Categories | 10 non-empty / 30 empty | 40 | 10 | n/a | 10 non-empty | No | category route | homepage/category | 6/4 | 30 noindex | **PARTIAL** | category data |
| Hubs/styles | 4 hubs / 8 styles | 12 | 12 | n/a | curated | No | n/a | `/hubs`, `/styles` | hubs 4 connected; styles 2/5/1 | sitemap details | **GOOD** | routes |

---

## 5. Taxonomy summary

Full evidence is in `report/AQUAMIND_DATABASE_TAXONOMY_AND_SCHEMA_REVIEW.md`.

Highest-impact conflicts:

- **Problem triage empty:** `severity`, `timeSensitivity`, `affectedTypes`, `tags`, `immediateAction`, `treatment`, `recovery`, `prevention`, `monitoring`, `escalation`, `whenToSeekHelp`, `claimConfidence` and `evidenceSources` are **0/43**. Only symptoms/causes/what-to-check/what-not-to-do are populated.
- **Problem category legacy values:** 10/43 use `water` or `plants` while schema prefers `water_quality`/`plant`; normalization is UI-only.
- **Equipment suitability empty:** `waterType` 0/46, `brand` 0/46, tank size 26/46, flow 6/46, power 24/46.
- **Region taxonomy ineffective:** species `region` 180/218 but no Vietnam; plant/invertebrate `region` 0; region filters exist but are empty.
- **Style/system mixing:** species `aquariumStyle` has 17 labels and duplicate spellings; `isPredator` (68) does not align with Predator style (45) + Marine Predator (6).
- **Compatibility sparse:** species `compatibleSpecies` 2/218; `incompatibleSpecies` 2/218; communitySuitability 0.
- **Coral articles absent:** relatedPosts 0/48.
- **Inspiration entity links sparse:** plants 2/10, equipment 0/10.

No schema change is required to start Phase 2; the fields exist. Data completion, vocabulary normalization and UI/search work should come first.

---

## 6. Search and filter findings

- Global search indexes **476** documents (5 entity families + posts + tool docs); it excludes **43 problems, 10 inspiration, 4 learning paths, 8 setup collections and 40 categories**.
- Search `ammonia` returned articles/equipment but **no problem guide**.
- Search `vietnam` returned **0**, although 5 species have Vietnam in `origin`.
- Filter URLs (`/species?difficulty=Beginner`, `/corals?coralType=lps`) return 200 and canonical to the base listing, but produce a **React hydration error #418** because the client applies filters to server-rendered unfiltered HTML.
- Listings have no sort control and no server pagination; all records are sent to the client.
- Species/plant/coral/invertebrate/equipment filters are useful; problem filters lack severity/time/affected/water type; inspiration filters are client-only.
- `/search` is `noindex`; filter URLs are `index,follow` but canonical to base. This is a policy ambiguity for Phase 2, not a Phase 1 change.

---

## 7. Discovery journeys

| # | Journey | Result | Verdict |
|---|---|---|---|
| 1 | Beginner freshwater fish | **64** results | Works |
| 2 | Shrimp-tank invertebrates | **19** | Works |
| 3 | LPS vs SPS | **22** / **11** | Works |
| 4 | Reef mixed-reef fish | **39** | Records exist; reef caveats sparse |
| 5 | Predator fish | **45** | Works via style; no collection; field mismatch |
| 6 | Native Vietnam fish | **0** | **Dead end**; no region value/search |
| 7 | Low-tech plants | **15** | Works |
| 8 | Problem → organism/equipment | **17** fish problems | Problem page has articles/tools only; no affected-type/entity links |
| 9 | Nano marine / beginner reef setup | 18 species links each | Useful; no marine hub; FOWLR absent |
| 10 | Direct detail → onward | detail sample | Relationship modules present; axe 0 |

---

## 8. SEO / crawl findings

- Sitemap **588 URLs**; **566/566** indexable resources present; no duplicate/query collection URLs.
- `/styles` index is 200/self-canonical after policy follow-up but intentionally not in sitemap (separate decision).
- Filter URLs are canonical to their base listing; `/search` is noindex; empty categories are noindex; malformed post excluded.
- All 566 indexable routes returned 200 in the current build.
- No new broken internal links: 0 unknown internal hrefs in the current crawl; the three nitrate links were fixed in Batch 1.
- Weak connectivity remains: 90 weak resources, 254 hub/index-only, 0 true orphans.

---

## 9. Data quality and gap register

### P0 — critical
None identified that blocks site operation or creates an unsupported safety claim; problem triage is explicitly labelled “Urgency not yet classified”.

### P1 — high impact
| ID | Gap | Evidence | Reader/SEO impact |
|---|---|---|---|
| DB1-01 | Problem triage/action fields empty | 0/43 severity, time, affected, treatment etc. | Triage cannot rank urgency or give action guidance |
| DB1-02 | Native Vietnam not discoverable | 5 origin mentions; `region=Vietnam` 0; search 0; 16/17 workbook topics unmapped | Native-species journey dead end |
| DB1-03 | Filtered listing hydration error | React #418 on `/species?difficulty=...`, `/corals?coralType=...` | Client/server mismatch; unreliable filtered landing pages |
| DB1-04 | Search excludes problems/inspiration/collections/categories | Search corpus 476 docs; `ammonia` no problem; types list 7 | Users cannot discover key content via search |
| DB1-05 | Corals have no article path | 0/48 relatedPosts; 0 stored inbound refs | No onward editorial discovery for 48 corals |

### P2 — medium
| ID | Gap | Evidence |
|---|---|---|
| DB1-06 | Equipment suitability data empty | waterType 0, brand 0, flow 6, tank size 26 |
| DB1-07 | Region/name taxonomy inconsistent | species style duplicate labels; region values; plant/invert region 0 |
| DB1-08 | Predator/system semantics split | isPredator 68 vs style Predator 45 + Marine Predator 6 |
| DB1-09 | Problem category legacy values | 10/43 water/plants |
| DB1-10 | Inspiration entity links sparse | plants 2/10, equipment 0/10 |
| DB1-11 | Listing a11y defects | color contrast 2–4 nodes, H3 after H1 on `/species` |
| DB1-12 | No marine hub / no FOWLR collection | hubs 4; collections 8; `fowlr` unpublished |
| DB1-13 | Search/filter tests incomplete | `tests/search.test.ts` imports missing `@/lib/search`; no filter hydration test |

### P3 — low / polish
- No listing sort control.
- No server pagination; large client payload.
- Filter URL canonical/index policy needs explicit decision.
- Workbook index declares 343 topics vs 1,004 actual.

### EDITORIAL / NEEDS_DECISION
- 272 entity-oriented workbook topics not mapped; many are article ideas, not automatic database records.
- 311 out-of-scope/article-only topics; 85 editorial gaps; 106 problem/editorial gaps; 25 equipment/editorial gaps.
- Native, rare Betta/shrimp, coral article coverage, FOWLR/marine hub require editorial decisions.
- No schema expansion is recommended before data/UI work; controlled vocabularies and data backfills are the first step.

---

## 10. Conclusions and limitations

- The structured database is **real and broad**, but discovery is uneven: fish/plants/corals/invertebrates are searchable and filterable; problems are not searchable; native and predator journeys are weak.
- The biggest actionable Phase 2 wins are data completion for problem triage/equipment suitability, a native region facet + search origin, search type expansion, and fixing filtered-listing hydration.
- The workbook is a 1,004-topic editorial plan, not a 1,004-record database backlog. It must be manually triaged; the index sheet is incomplete.
- The missing content-production workflow prevents a full process-compliance verification; status is **PARTIAL**, not a clean PASS.
- No code, test, schema, Sanity, content, URL, sitemap or deployment change was made.
