# OPPORTUNITIES — 2026-12-17 (Phase 4, reduced mode)

Data mode: **reduced** — no GSC API/CSV present (`data/gsc/` missing), seed queries from master task used; automated Google SERP querying not run (no CAPTCHA/bypass; needs owner's logged-out browser run or licensed SERP API). All assessments are from the live crawl, article audit, and template audit. Re-rank after GSC data is supplied.

## Ranked opportunities (edge × feasibility × intent)

| Rank | Query / intent | Existing target | Gap / weak-slot hypothesis | Action | Tier |
|---:|---|---|---|---|---|
| 1 | "aquarium salt mixing calculator" (tool) | `/tools/salt-mixing` (330w, tests exist) | Tool pages are strong but lack cited source/methodology for salinity→grams logic; competitors often give scoop advice. | ADD worked example + limitations + link to refractometer article; verify constants vs published salinity references (Tier 1/2) | Tier 1/2 |
| 2 | "reef dosing / magnesium dosing" (tool+learn) | `/tools/reef-dosing` (614w) + `/posts/magnesium-in-reef-tank` | Magnesium article just published Dec 17; no references block; tool and article not strongly cross-linked in body text. | Populate verified references (match claim-by-claim), add "test first / when not to dose" box + tool deep-link; queued due update freeze for content rewrite | Tier 1 refs, Tier 2 box |
| 3 | "aquarium filter size calculator" (tool) | `/tools/filter-finder` (H2 sections + tests) | Unit test count was lowest among calculators (6→now 10). | Strengthen tests + add methodology/limitations note near result (queued) | Tier 1 |
| 4 | "aquarium water test interpreter / ammonia nitrite test" | `/tools/aquarium-water-test-interpreter` + `/posts/ammonia-nitrite-nitrate-aquarium` | Broken link from algae identifier fixed; tool page 21 pages strong. | Add reciprocal links from ammonia/nitrite articles to interpreter; add "when to use liquid kit" note | Tier 1 link pass |
| 5 | "new tank syndrome" | `/posts/new-tank-syndrome` (4,342w, 67) | No references block; refreshed Dec 13; strong length. | Add verified sources + "what to test first" table; do not rewrite during freeze | Tier 1 refs / Tier 2 |
| 6 | "magnesium reef tank" | `/posts/magnesium-in-reef-tank` (lowest score 57 due double H1 fixed) | Fixed H1 + heading; still no references, target for first reference pass. | Reference pass first; check numeric targets against manufacturer/authoritative sources; owner review | Tier 1/2 |
| 7 | "live rock aquarium" | `/posts/live-rock-saltwater-aquarium` | Fixed duplicate H1; score improves after fix; no references. | Reference pass; add saltwater hub link | Tier 1 |
| 8 | "nitrogen cycle aquarium" | two duplicate posts | P1 cannibalization (`explained-simply` vs `foundation-of-every-aquarium`) | MERGE/redirect decision → NEEDS_HUMAN | Tier 3 |
| 9 | "low tech planted tank" | two near-identical 4.2k-word posts | P1 cannibalization (`low-tech-aquarium-without-co2` vs `low-tech-aquarium`) | MERGE/redirect decision → NEEDS_HUMAN | Tier 3 |
| 10 | "terrarium..." n/a | N/A | Not AquaMind. | — | — |
| 11 | "saltwater aquarium setup / reef beginner" cluster | 9 posts incl. 100L setup, FOWLR vs reef, live rock, skimmer | **No saltwater hub**; posts not consolidated under hub. | NEW ARTICLE brief: `/hubs/saltwater-reef` hub (draft only for human review) linking spokes; doesn't add a new query page, improves discovery | Draft/human |
| 12 | "shrimp tank / Neocaridina" cluster | 6 posts | No shrimp hub; strong existing internal links; 2 mineral/biofilm posts tied to shrimp. | Draft hub brief `/hubs/shrimp` (human-reviewed) + cross-links | Draft/human |
| 13 | "best beginner aquarium fish/plants" database | 216 species, 61 plants | Database entries have 0 sources and many <250 unique words; thin template risk. | Enrich top linked/topical entries with verified fields + Sources; freeze new entries | Tier 2 (draft/enrich) |
| 14 | "aquarium plants" database | 61 plants, median 166 words | 100% under 250 unique words; 10 missing propagation/ranges. | Enrichment batch after freeze; add source field; no bulk generation | Tier 2 |
| 15 | "reef chemistry / coral care" database | 44 corals | 0 sources; 6 missing aggression/temp; photo 100%. | Add sources + complete fields for highest-traffic corals; owner/reviewer check | Tier 2 |
| 16 | "problem diagnosis" | 42 problems | 23 missing relatedPosts, 27 missing relatedTools; problems have diagnostic structure fields but no sources. | Link problems to articles/tools + diagnose tool; add differential steps (content) | Tier 1 links / Tier 2 |
| 17 | "pet-safe..." n/a | N/A | Not AquaMind. | — | — |
| 18 | "aquarium pH" cluster | 4 pH-intent posts | Overlap risk; no hub cross-links in post bodies. | Add hub → spoke + spoke → hub links (Tier 1); re-evaluate merges with GSC | Tier 1/Tier 3 |
| 19 | "aquarium tools" hub | `/tools` 21 tools | Tools are the strongest edge; add related-article/tool links after fixes; keep FAQ visible without FAQPage schema. | Strengthen internal links from articles to tools and tools to guides; monitor conversions | Tier 1 |
| 20 | author/E-E-A-T | `/authors/xing-zhuang`, `/methodology` | Author bio/credentials unverified; no reviewer; methodology doesn't disclose AI/human review process. | Owner answers in NEEDS_HUMAN; update bio/methodology truthfully | Tier 3 |

## NEW ARTICLE / HUB briefs (do NOT publish; hand to human)

### Brief A — Saltwater & Reef hub (`/hubs/saltwater-reef`)
- Intent: discovery/entry point for saltwater beginners ("saltwater aquarium setup", "reef tank beginner").
- Why: cluster has 9 public posts but no hub; existing `/hubs/water-parameters`, `/hubs/planted-tank`, `/hubs/aquarium-problems`, `/hubs/aquarium-equipment` only.
- Outline: start-here path (100L setup → FOWLR vs reef → cycling → live rock → refractometer vs hydrometer → protein skimmer → magnesium → soft corals → zoanthids → hammer coral), plus links to tools (salt mixing, reef dosing, refractometer article) and problems (high nitrate/nitrite, algae).
- Sources: to be compiled from verified references (none added yet); no invented experience.
- Done as draft only if requested; requires code hub definition in `lib/hubs.ts` + human review.

### Brief B — Shrimp hub (`/hubs/shrimp`)
- Intent: Neocaridina/freshwater shrimp care cluster.
- Why: 6 public posts, no hub, strong internal links between them.
- Outline: setup → cycling → biofilm → minerals → molt → reproduction cycle; link Caridina/bee drafts only after publish decision; link tools (water change, volume) and problems.
- Needs human review; no publish during freeze.

## Execution this session

No Tier-2/3 opportunity actions executed due active core-update freeze. Tier-1 actions already executed are in `CHANGELOG.md` (FAQPage removal, references template, broken links, heading/H1 fixes, filter-finder tests).
