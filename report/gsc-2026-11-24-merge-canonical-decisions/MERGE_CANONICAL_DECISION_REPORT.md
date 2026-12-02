# GSC Wave 1 — Merge & Canonical Decision Report

**Task ID:** AQUA-GSC-DNI-W1-MERGE-DECISIONS-2026-11-24  
**Date:** 2026-11-24  
**Mode:** Read-only investigation and decision planning  
**Status:** **PASS** — decision-ready proposal; **no implementation**  
**Scope:** All 11 `MERGE_CANDIDATE` source URLs from the 2026-11-24 Discovered-not-indexed audit

---

## 1. Executive summary

The audit’s 11 `MERGE_CANDIDATE` rows are **11 candidate source URLs**, forming **11 groups** and **22 unique candidate URLs** (one source and one counterpart per group). They are not 11 arbitrary pairs: each group is a same-entity, same-synonym, same-disease or same-category collision with a specific counterpart.

All 11 groups resolve to **`MERGE_AND_REDIRECT`**. In every case the two pages target the same reader task, both are live, self-canonical, indexable and in the sitemap, and one page is a duplicate, synonym, trade form, colour morph or thinner version of the other. **No group met the bar for `KEEP_BOTH_DISTINCT`**: the pairs are full care/guide pages with overlapping entity identity, not scoped variants with genuinely different intents.

| Decision | Groups |
|---|---:|
| `MERGE_AND_REDIRECT` | **11** |
| `KEEP_BOTH_DISTINCT` | 0 |
| `KEEP_BOTH_WITH_CLEAR_DIFFERENTIATION` | 0 |
| `CANONICAL_REVIEW` | 0 |
| `NOINDEX_REVIEW` | 0 |
| `NEEDS_SPECIALIST_REVIEW` | 0 (specialist review items exist for treatment, reef claims and four care-value conflicts, but each URL decision is resolvable) |
| `INSUFFICIENT_EVIDENCE` | 0 |

**Confidence:** HIGH **7**, MEDIUM **4**. The four MEDIUM groups are Molly, Hatchetfish, Marble Angelfish and Nerite; each has a material care-value or URL/taxonomy trade-off that must be reconciled before content migration.

**Important:** this is a proposal only. No redirect, canonical, sitemap, content, Sanity, source or deployment change was made. The proposed redirects are sufficiently supported **as proposals**, subject to the pre-implementation checks and specialist review queue in this report.

---

## 2. Sources inspected and as-of time

| Source | Use |
|---|---|
| `report/gsc-2026-11-24-discovered-not-indexed-audit/DISCOVERED_NOT_INDEXED_AUDIT.md` | Audit context and priority model |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/url-level-action-plan.csv` | Exact 11 `MERGE_CANDIDATE` rows |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/duplication-and-cannibalization.csv` | Duplicate groups and prior recommendations |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/priority-backlog.csv` | DD-01…DD-05 tasks |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/cluster-summary.csv` | Cluster context |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/internal-link-opportunities.csv` | Link-impact context |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/CHECKPOINT.md` | Prior audit state |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/evidence/*` | Prior crawl, link graph, content metrics, snapshots, template similarity |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Current project state |
| `report/gsc-2026-11-24-p1-release/*` | Deployed P1 baseline |
| `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` | Editorial standard |
| `aquarium_content_plan.xlsx` | Planned topic relationships (not a URL registry) |
| Sanity read-only GROQ | 22 candidate documents; 2 full problem documents; same-scientific-name peers |
| Live production | 22 URLs checked; sitemap 589 URLs, 0 query URLs |
| WoRMS / GBIF | Taxonomic identity and synonym verification |

**Production check timestamp:** `2026-11-24T11:01:22.070Z`  
**Sanity query timestamp:** `2026-11-24T10:58:16.743Z`  
**Sitemap at check:** **589** URLs; query URLs: **0**  

---

## 3. Methodology

1. **Enumerated the exact candidates.** Read all 374 audit rows, selected the 11 `MERGE_CANDIDATE` rows, and reconciled them against the 33-row duplication register. Result: 11 source URLs / 11 groups / 22 unique URLs.
2. **Read Sanity read-only.** Queried the exact 22 documents by type and slug, capturing `_id`, name/title, scientificName, aliases, local/trade names, parentSpecies, care parameters, review fields, related problems/posts/equipment, compatible species/equipment, coral neighbours and evidence sources. Also queried the two full problem documents and all same-scientific-name peers.
3. **Verified taxonomy.** Used WoRMS AphiaRecordsByName and GBIF species/match for the biological entities. Accepted names, synonyms, misspellings and superseded combinations are recorded in `evidence/taxonomy-verification.json`.
4. **Revalidated production.** Fetched all 22 URLs with redirects disabled, then recorded status, final URL, canonical, robots meta, X-Robots-Tag, sitemap membership, title/H1, headings, text and structured data. All 22 are 200, final=requested, self-canonical, `index, follow`, no X-Robots-Tag, in the 589-URL sitemap.
5. **Rebuilt the inbound graph.** Crawled the 589 sitemap pages and extracted every internal `<a href>`, normalized exact URL vs pathname, and recorded all source pages and anchor text. This is the same method as the prior audit; the counts are current to the 2026-11-24 crawl.
6. **Compared content.** Compared headings, word counts, unique sections, unique lines, care parameters, relations and factual conflicts. Word count is context only; it did not determine the decision.
7. **Decided.** Each group received exactly one outcome and one confidence. A redirect is proposed only where entity identity, reader intent and URL equivalence are supported. Factual conflicts are recorded, not resolved by guesswork.

### Limitations

- **No GSC query/impression/click data.** Search demand is `NOT AVAILABLE`; URL choice is based on entity identity, content, inbound links and page role, not search performance.
- **No GSC URL Inspection fields** beyond the prior export; `last_crawl = 1970-01-01` is a sentinel and is not used.
- **No Sanity writes.** Read-only GROQ only.
- **No veterinary/reef specialist review.** Treatment and reef-compatibility claims are flagged for specialist review.
- **No implementation.** Redirects, canonicals, sitemap edits and link updates are proposals.
- **Production crawl is server-rendered HTML.** Client-only links may be missed; this matches the prior audit.

---

## 4. Decision summary

| Group | Entity | Primary (keep) | Secondary (redirect proposal) | Outcome | Confidence |
|---|---|---|---|---|---|
| W1-01 | Ich / White Spot problem records | `/problems/white-spot-disease` | `/problems/ich-white-spot-disease` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-02 | Stylophora Coral / Cat's Paw Coral | `/corals/stylophora-pistillata` | `/corals/stylophora-pistillata-catspaw` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-03 | Caulastrea / Candy Cane Coral | `/corals/candy-cane-coral` | `/corals/caulastrea-furcata` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-04 | Favia / Honeycomb Brain Coral | `/corals/honeycomb-brain-coral` | `/corals/favia-favus` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-05 | Pocillopora / Cauliflower Coral | `/corals/cauliflower-coral` | `/corals/pocillopora` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-06 | Molly / Short-finned Molly | `/species/poecilia-sphenops-molly` | `/species/poecilia-sphenops` | `MERGE_AND_REDIRECT` | **MEDIUM** |
| W1-07 | Hatchetfish / Silver Hatchetfish | `/species/gasteropelecus-sternicla` | `/species/gasteropelecus-sternicla-hatchetfish` | `MERGE_AND_REDIRECT` | **MEDIUM** |
| W1-08 | Marble Angelfish / Angelfish | `/species/pterophyllum-scalare` | `/species/pterophyllum-scalare-marble` | `MERGE_AND_REDIRECT` | **MEDIUM** |
| W1-09 | Aquasoil Substrate / Aquarium Soil Substrate | `/equipment/aquarium-soil-substrate` | `/equipment/aquasoil-substrate` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-10 | Cherry Shrimp trade form / Red Cherry Shrimp | `/invertebrates/neocaridina-davidi` | `/invertebrates/neocaridina-davidi-cherry` | `MERGE_AND_REDIRECT` | **HIGH** |
| W1-11 | Neritina natalensis / Vittina natalensis | `/invertebrates/neritina-natalensis` | `/invertebrates/vittina-natalensis` | `MERGE_AND_REDIRECT` | **MEDIUM** |

**Primary-URL logic.** The primary is the page with the stronger combination of entity scope, content completeness, inbound links and page role. It is not always the audit’s original target:

- **Ich / White Spot:** primary is the legacy `/problems/white-spot-disease` because it has **61** exact inbound links vs **1**; the richer `/problems/ich-white-spot-disease` content is migrated into it.
- **Nerite / Vittina:** primary is `/invertebrates/neritina-natalensis` because it is the broader “Nerite Snail” page with **21** inbound vs **16**; the accepted scientific name `Vittina natalensis` is retained in metadata.
- **Molly and Angelfish:** primary is the species/head-term page (`Molly`, `Angelfish`), with the richer form/morph content migrated into it.
- **Corals, Hatchetfish and Aquasoil:** primary is the richer/more complete page, with equal or more inbound links.
- **Cherry Shrimp:** primary is the species-level Red Cherry page even though the trade-form page has more inbound links (32 vs 22); the trade form is explicitly “not a separate species”, so the species page is the correct canonical and the links are updated.

---

## 5. Candidate groups

### W1-01 — Ich / White Spot problem records

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/problems/ich-white-spot-disease` | Ich (White Spot Disease) — Aquarium Problem \| AquaMind Blog | `J1Tx0fWCuGNPno99A7AE36` | SECONDARY_REDIRECT | 334 | 1 |
| `/problems/white-spot-disease` | White Spot Disease (Ich) — Aquarium Problem \| AquaMind Blog | `problem-white-spot-disease` | PRIMARY_CANONICAL | 247 | 61 |

**Entity identity.** Same freshwater disease entity: both pages name Ichthyophthirius multifiliis. The richer page also distinguishes marine white spot (Cryptocaryon) as a separate parasite.

**Scientific name / equivalent.** `Ichthyophthirius multifiliis (freshwater)`. **Synonym/morph status:** Same disease; no taxonomic synonym. waterType is inconsistent: "both" on the richer page, null on the legacy page.

**Search intent.** A: Identify and treat freshwater white-spot disease; includes a marine-vs-freshwater differential. B: Identify and treat white-spot disease in fish; legacy link-receiving page. **Overlap:** HIGH — same disease, same reader task, same treatment decision. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 334 words / 6 headings; B 247 / 7. Both populate only symptoms, causes, what-to-check and what-not-to-do; both lack treatment, recovery, prevention, monitoring and escalation. A adds the marine differential; B adds a "Recommended" section and a related water-change post.

**Unique value.** A: Marine-vs-freshwater differential; clearer what-not-to-do; richer symptom/cause phrasing. B: 61 exact inbound links (47 species, 13 invertebrates, 1 hub); "Recommended" section; related water-change post.

**Factual conflicts / risks.** waterType "both" vs null; treatment not verified on either page; no medication/dosage.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/problems B: 61 exact; https://www.aquamind.life/invertebrates/anentome-helena; https://www.aquamind.life/invertebrates/atyopsis-moluccensis; https://www.aquamind.life/invertebrates/caridina-blue-tiger; https://www.aquamind.life/invertebrates/caridina-cantonensis-taiwan-bee; https://www.aquamind.life/invertebrates/hymenocera-picta; +56 more (evidence/link-impact.json). Related references: A: none || B: posts: How to Change Aquarium Water Without Stressing Fish

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/problems/white-spot-disease`. Secondary: `https://www.aquamind.life/problems/ich-white-spot-disease` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: marine differential, what-not-to-do, richer symptom/cause phrasing. B: Recommended section and related water-change post. Merge into one page with corrected waterType and verified treatment/escalation.

**Pre-implementation checks.** Confirm freshwater vs marine scope; verify treatment/escalation with an aquatic veterinarian; migrate A content into B; update the /problems hub link; 301 A→B; monitor.

**Evidence.** sanity:W1-01:J1Tx0fWCuGNPno99A7AE36,problem-white-spot-disease; production-check-2026-11-24; inbound graph; taxonomy: N/A

---

### W1-02 — Stylophora Coral / Cat's Paw Coral

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/corals/stylophora-pistillata-catspaw` | Cat's Paw Coral — Coral Profile \| AquaMind Blog | `sebdKYryWZgYP2rm3or0mk` | SECONDARY_REDIRECT | 235 | 1 |
| `/corals/stylophora-pistillata` | Stylophora Coral — Coral Profile \| AquaMind Blog | `IlX7xILobrukz7d5JnvhK2` | PRIMARY_CANONICAL | 398 | 1 |

**Entity identity.** Same species Stylophora pistillata. "Cat's Paw" is a common/trade name for the same coral.

**Scientific name / equivalent.** `Stylophora pistillata`. **Synonym/morph status:** Common-name synonym; accepted species (WoRMS AphiaID 206982).

**Search intent.** A: Cat's Paw coral care: appearance, light, compatibility. B: Stylophora pistillata care: light, flow, placement, chemistry, aggression. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 235 words / 8 headings; B 398 / 15. B has placement, flow, water chemistry, aggression/spacing, common problems, practical verdict and related problems/equipment. A has a distinct appearance note (rounded tips, fast-growing, pink/purple/green).

**Unique value.** A: Appearance: rounded tips, fast growth, pink/purple/green color forms. B: Full care sections; flow/placement/aggression; related problems and equipment.

**Factual conflicts / risks.** A lacks flow, placement, aggression and temperature values; no contradictory values.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/corals B: 1 exact; https://www.aquamind.life/corals. Related references: A: none || B: problems: Cyanobacteria (Blue-Green Slime), Cloudy Water, High Ammonia Poisoning | equipment: PAR Meter, Master Test Kit, TDS Meter, Refractometer

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/corals/stylophora-pistillata`. Secondary: `https://www.aquamind.life/corals/stylophora-pistillata-catspaw` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: appearance/color note and "Cat's Paw" alias. B: all care sections and relations.

**Pre-implementation checks.** Standard redirect checks; preserve alias; no factual conflict to resolve.

**Evidence.** sanity:W1-02:sebdKYryWZgYP2rm3or0mk,IlX7xILobrukz7d5JnvhK2; production-check-2026-11-24; inbound graph; WoRMS AphiaID 206982 (accepted; valid=Stylophora pistillata)

---

### W1-03 — Caulastrea / Candy Cane Coral

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/corals/caulastrea-furcata` | Trumpet Coral — Coral Profile \| AquaMind Blog | `IlX7xILobrukz7d5Jng29O` | SECONDARY_REDIRECT | 268 | 2 |
| `/corals/candy-cane-coral` | Candy Cane Coral — Coral Profile \| AquaMind Blog | `coral-candy-cane-coral` | PRIMARY_CANONICAL | 384 | 2 |

**Entity identity.** Same species Caulastraea furcata. "Trumpet Coral" and "Candy Cane Coral" are common names; the stored spelling "Caulastrea" is an incorrect subsequent spelling.

**Scientific name / equivalent.** `Caulastraea furcata`. **Synonym/morph status:** Caulastrea furcata is a misspelling of Caulastraea furcata (WoRMS AphiaID 289577).

**Search intent.** A: Trumpet Coral care and appearance. B: Candy Cane Coral care and appearance. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 268 words / 6 headings; B 384 / 15. B has placement, lighting/PAR, flow, chemistry, nutrition, aggression/spacing, compatibility, common problems, practical verdict and related problems/equipment. A has the trumpet-polyp/night-feeding/color-morph appearance note.

**Unique value.** A: Appearance: trumpet-shaped polyps, night feeding tentacles, green/brown/purple morphs. B: Full care sections and relations.

**Factual conflicts / risks.** Scientific-name spelling only; care values align.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 2 exact; https://www.aquamind.life/collections/beginner-reef; https://www.aquamind.life/corals B: 2 exact; https://www.aquamind.life/collections/beginner-reef; https://www.aquamind.life/corals. Related references: A: problems: Filter Crash, High Ammonia Poisoning, Old Tank Syndrome | equipment: Wave Maker, Protein Skimmer, LED Aquarium Light, Internal Filter || B: problems: Cyanobacteria (Blue-Green Slime), Cloudy Water, High Ammonia Poisoning | equipment: Water Test Strips, Refractometer, PAR Meter, Canister Filter

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/corals/candy-cane-coral`. Secondary: `https://www.aquamind.life/corals/caulastrea-furcata` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: trumpet-polyp/night-feeding/color-morph note and "Trumpet Coral" alias. B: all care sections and relations. Correct scientificName to Caulastraea furcata.

**Pre-implementation checks.** Correct scientificName to Caulastraea furcata; preserve Caulastrea as an alias; migrate A appearance note; update beginner-reef and /corals links; 301 A→B.

**Evidence.** sanity:W1-03:IlX7xILobrukz7d5Jng29O,coral-candy-cane-coral; production-check-2026-11-24; inbound graph; WoRMS AphiaID 207412 (misspelling - incorrect subsequent spelling; valid=Caulastraea furcata)

---

### W1-04 — Favia / Honeycomb Brain Coral

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/corals/favia-favus` | Favia Brain Coral — Coral Profile \| AquaMind Blog | `IlX7xILobrukz7d5Jng2TG` | SECONDARY_REDIRECT | 258 | 2 |
| `/corals/honeycomb-brain-coral` | Honeycomb Brain Coral — Coral Profile \| AquaMind Blog | `BruaGKYCGDRQjkiQDnlmrB` | PRIMARY_CANONICAL | 390 | 2 |

**Entity identity.** Same species. Favia favus is a superseded combination of Dipsastraea favus; "Favia Brain" and "Honeycomb Brain" are common names.

**Scientific name / equivalent.** `Dipsastraea favus`. **Synonym/morph status:** Favia favus is a superseded combination of Dipsastraea favus (WoRMS AphiaID 718748).

**Search intent.** A: Favia Brain Coral care and appearance. B: Honeycomb Brain Coral care and appearance. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 258 words / 6 headings; B 390 / 15. B has full care sections and relations. A has the classic brain-coral/honeycomb-pattern/night-feeding/color appearance note.

**Unique value.** A: Appearance: classic brain coral, honeycomb pattern, night-feeding tentacles, green/red/purple colors. B: Full care sections and relations.

**Factual conflicts / risks.** Scientific-name status; waterType saltwater vs null (both marine); care values align.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 2 exact; https://www.aquamind.life/collections/beginner-reef; https://www.aquamind.life/corals B: 2 exact; https://www.aquamind.life/collections/beginner-reef; https://www.aquamind.life/corals. Related references: A: problems: Filter Crash, High Ammonia Poisoning, Low Filter Flow | equipment: Refractometer, Air Pump, Internal Filter, PAR Meter || B: problems: Cyanobacteria (Blue-Green Slime), Cloudy Water, Old Tank Syndrome | equipment: PAR Meter, Refractometer, Canister Filter, Aquarium Thermometer

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/corals/honeycomb-brain-coral`. Secondary: `https://www.aquamind.life/corals/favia-favus` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: brain-coral/honeycomb/night-feeding/color note and "Favia Brain" alias. B: all care sections and relations. Correct scientificName to Dipsastraea favus; set waterType saltwater.

**Pre-implementation checks.** Correct scientificName to Dipsastraea favus; preserve Favia favus as an alias; set waterType saltwater; migrate A appearance note; update beginner-reef and /corals links; 301 A→B.

**Evidence.** sanity:W1-04:IlX7xILobrukz7d5Jng2TG,BruaGKYCGDRQjkiQDnlmrB; production-check-2026-11-24; inbound graph; WoRMS AphiaID 207435 (superseded combination; valid=Dipsastraea favus)

---

### W1-05 — Pocillopora / Cauliflower Coral

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/corals/pocillopora` | Pocillopora — Coral Profile \| AquaMind Blog | `PZ8Kai1VvEL468NS2LLdGW` | SECONDARY_REDIRECT | 227 | 1 |
| `/corals/cauliflower-coral` | Cauliflower Coral — Coral Profile \| AquaMind Blog | `BruaGKYCGDRQjkiQDnlmlr` | PRIMARY_CANONICAL | 390 | 1 |

**Entity identity.** Same species Pocillopora damicornis. "Cauliflower Coral" and "Pocillopora" refer to the same coral.

**Scientific name / equivalent.** `Pocillopora damicornis`. **Synonym/morph status:** Common-name synonym; accepted species (WoRMS AphiaID 206953).

**Search intent.** A: Pocillopora care and appearance. B: Cauliflower Coral care and appearance. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 227 words / 8 headings; B 390 / 15. B has full care sections and relations. A has the "also known as Cauliflower Coral", hardy-for-SPS and beginner-SPS notes.

**Unique value.** A: Alias/hardiness note: also known as Cauliflower Coral, relatively hardy for an SPS, good for beginner SPS keepers. B: Full care sections and relations.

**Factual conflicts / risks.** A lacks flow, placement, aggression and temperature values; no contradictory values.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/corals B: 1 exact; https://www.aquamind.life/corals. Related references: A: none || B: problems: Filter Crash, Old Tank Syndrome, Low Filter Flow | equipment: Return Pump, Circulation Pump (Powerhead), Refractometer, Wave Maker

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/corals/cauliflower-coral`. Secondary: `https://www.aquamind.life/corals/pocillopora` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: alias/hardiness/beginner note. B: all care sections and relations.

**Pre-implementation checks.** Standard redirect checks; preserve "Pocillopora" alias; no factual conflict to resolve.

**Evidence.** sanity:W1-05:PZ8Kai1VvEL468NS2LLdGW,BruaGKYCGDRQjkiQDnlmlr; production-check-2026-11-24; inbound graph; WoRMS AphiaID 206953 (accepted; valid=Pocillopora damicornis)

---

### W1-06 — Molly / Short-finned Molly

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/species/poecilia-sphenops` | Short-finned Molly: Care, Tank Size & Water Parameters | `species-poecilia-sphenops` | SECONDARY_REDIRECT | 846 | 1 |
| `/species/poecilia-sphenops-molly` | Molly: Care, Tank Size & Water Parameters | `PZ8Kai1VvEL468NS2LLaqK` | PRIMARY_CANONICAL | 410 | 1 |

**Entity identity.** Same species Poecilia sphenops. "Short-finned Molly" is a form/trade descriptor, not a separate species.

**Scientific name / equivalent.** `Poecilia sphenops`. **Synonym/morph status:** Same accepted species (GBIF usageKey 5203748); short-finned is a form descriptor.

**Search intent.** A: Short-finned Molly care: size, tank, water, schooling, compatibility. B: Molly care: hardy livebearer, colors, water range, breeding. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 846 words / 18 headings; B 410 / 12. A has schooling, common problems, suitable plants/invertebrates/equipment and related problems; B has the broader "Molly" head term and a concise livebearer overview.

**Unique value.** A: 12 cm / 81 L / GH 15–30; schooling; common problems; suitable plants/invertebrates/equipment; related problems. B: Molly head term; hardy livebearer/color/wide-water/breeding overview.

**Factual conflicts / risks.** Adult size 10 vs 12 cm; min tank 60 vs 81 L; temp min 22 vs 21 °C; GH missing vs 15–30.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/species B: 1 exact; https://www.aquamind.life/species. Related references: A: problems: Cloudy Water, Fish Gasping at Surface, Low Filter Flow, Fin Rot, Dropsy | equipment: Wave Maker, Hang-On-Back Filter, Sponge Filter, Protein Skimmer, CO₂ Cylinder || B: none

**Decision: `MERGE_AND_REDIRECT` — confidence MEDIUM.**  
Primary: `https://www.aquamind.life/species/poecilia-sphenops-molly`. Secondary: `https://www.aquamind.life/species/poecilia-sphenops` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: 12 cm/81 L/GH/schooling/common-problems/relations. B: Molly head term/colors/hardy-livebearer overview. Reconcile values before publishing.

**Pre-implementation checks.** Resolve size/tank/temp/GH with authoritative sources; migrate A sections/relations; preserve both descriptions; update /species link; 301 A→B.

**Evidence.** sanity:W1-06:species-poecilia-sphenops,PZ8Kai1VvEL468NS2LLaqK; production-check-2026-11-24; inbound graph; GBIF usageKey 5203748 (ACCEPTED)

---

### W1-07 — Hatchetfish / Silver Hatchetfish

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/species/gasteropelecus-sternicla-hatchetfish` | Hatchetfish: Care, Tank Size & Water Parameters | `1z8rQFHeojDMTUo2hXSV4m` | SECONDARY_REDIRECT | 417 | 1 |
| `/species/gasteropelecus-sternicla` | Silver Hatchetfish: Care, Tank Size & Water Parameters | `ofTl1CTOUWuLwM28PxTEQ3` | PRIMARY_CANONICAL | 923 | 1 |

**Entity identity.** Same species Gasteropelecus sternicla. "Hatchetfish" and "Silver Hatchetfish" are common names.

**Scientific name / equivalent.** `Gasteropelecus sternicla`. **Synonym/morph status:** Common-name synonym; accepted species (GBIF usageKey 2355737).

**Search intent.** A: Hatchetfish care: surface-dwelling, jumping, lid requirement. B: Silver Hatchetfish care: size, tank, water, schooling, compatibility. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 417 words / 12 headings; B 923 / 19. B has schooling, common problems, suitable plants/invertebrates/equipment and relations. A has the surface-dwelling/leaping/tight-lid description.

**Unique value.** A: Surface-dwelling, hatchet-shaped body, leaps for insects, tight-fitting lid requirement. B: 80 L / 24–28 °C / GH 4–12; schooling group 6+; Amazon basin; common problems; relations.

**Factual conflicts / risks.** Min tank 60 vs 80 L; temp min 23 vs 24 °C; GH missing vs 4–12.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/species B: 1 exact; https://www.aquamind.life/species. Related references: A: none || B: problems: Old Tank Syndrome, Temperature Shock, Low Filter Flow, White Spot Disease (Ich), Cloudy Water | posts: Keeping Aquarium Fish: Where to Start? A Complete Beginner’s Guide | equipment: CO₂ Cylinder, Sponge Filter, Circulation Pump (Powerhead), CO₂ Regulator Kit, Canister Filter

**Decision: `MERGE_AND_REDIRECT` — confidence MEDIUM.**  
Primary: `https://www.aquamind.life/species/gasteropelecus-sternicla`. Secondary: `https://www.aquamind.life/species/gasteropelecus-sternicla-hatchetfish` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: surface/leap/tight-lid description and "Hatchetfish" alias. B: 80 L/temp/GH/schooling/Amazon/relations. Reconcile values.

**Pre-implementation checks.** Resolve tank/temp/GH with authoritative sources; migrate A description; update /species link; 301 A→B.

**Evidence.** sanity:W1-07:1z8rQFHeojDMTUo2hXSV4m,ofTl1CTOUWuLwM28PxTEQ3; production-check-2026-11-24; inbound graph; GBIF usageKey 2355737 (ACCEPTED)

---

### W1-08 — Marble Angelfish / Angelfish

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/species/pterophyllum-scalare-marble` | Marble Angelfish: Care, Tank Size & Water Parameters | `5oQB2MZ7gmZXjdwFqSs3qH` | SECONDARY_REDIRECT | 919 | 1 |
| `/species/pterophyllum-scalare` | Angelfish: Care, Tank Size & Water Parameters | `species-pterophyllum-scalare` | PRIMARY_CANONICAL | 907 | 2 |

**Entity identity.** Same species Pterophyllum scalare. Marble is a selectively bred color morph, not a separate species.

**Scientific name / equivalent.** `Pterophyllum scalare`. **Synonym/morph status:** Color morph of the accepted species (GBIF usageKey 5208518).

**Search intent.** A: Marble Angelfish care and appearance. B: Angelfish species care and appearance. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 919 words / 19 headings; B 907 / 19. Both are full care guides. A has the marble appearance and a predator/prey section; B has the species-level relations and two related posts. B has 2 exact inbound links; A has 1.

**Unique value.** A: Marble color pattern (black/white/silver); predator/prey section. B: Species-level Angelfish head term; 2 inbound links; related posts and broader relations.

**Factual conflicts / risks.** Difficulty Beginner vs Intermediate; temperament Peaceful vs Semi-aggressive; min tank 100 vs 120 L; temp max 28 vs 30 °C; GH max 10 vs 12.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/species B: 2 exact; https://www.aquamind.life/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide; https://www.aquamind.life/species. Related references: A: problems: Temperature Shock, Dropsy, Low Filter Flow, Fish Gasping at Surface, Cloudy Water | equipment: Air Pump, Return Pump, CO₂ Regulator Kit, Internal Filter, Sponge Filter || B: problems: White Spot Disease (Ich), Dropsy, Old Tank Syndrome, Fin Rot, High Ammonia Poisoning | posts: Keeping Aquarium Fish: Where to Start? A Complete Beginner’s Guide, Setting Up a 40cm Aquarium for Beginners: Step by Step | equipment: Hang-On-Back Filter, Internal Filter, Aquarium Gravel, CO₂ Cylinder, Wave Maker

**Decision: `MERGE_AND_REDIRECT` — confidence MEDIUM.**  
Primary: `https://www.aquamind.life/species/pterophyllum-scalare`. Secondary: `https://www.aquamind.life/species/pterophyllum-scalare-marble` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: marble appearance and predator/prey section. B: species-level care/relations/posts. Reconcile difficulty/temperament/tank/temp/GH. If a morph page is later desired, make it a short scoped page linked from the species page, not a second full guide.

**Pre-implementation checks.** Resolve difficulty/temperament/tank/temp/GH; decide morph-section treatment; migrate A appearance/predator-prey; update /species link; 301 A→B.

**Evidence.** sanity:W1-08:5oQB2MZ7gmZXjdwFqSs3qH,species-pterophyllum-scalare; production-check-2026-11-24; inbound graph; GBIF usageKey 5208518 (ACCEPTED)

---

### W1-09 — Aquasoil Substrate / Aquarium Soil Substrate

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/equipment/aquasoil-substrate` | Aquasoil Substrate — Equipment \| AquaMind Blog | `PZ8Kai1VvEL468NS2LLfrf` | SECONDARY_REDIRECT | 85 | 1 |
| `/equipment/aquarium-soil-substrate` | Aquarium Soil Substrate — Equipment \| AquaMind Blog | `IlX7xILobrukz7d5JnvloE` | PRIMARY_CANONICAL | 123 | 89 |

**Entity identity.** Same product category: active planted-tank soil substrate. "Aquasoil" is a generic/trade label; the record has no brand or model, so it is not a product-specific page.

**Scientific name / equivalent.** `N/A (equipment category)`. **Synonym/morph status:** Generic/trade label for the same category; no product-specific identity.

**Search intent.** A: Aquasoil substrate: active soil for high-tech aquascaping. B: Aquarium soil substrate: active buffering substrate selection. **Overlap:** HIGH — same category and same selection task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 85 words / 3 headings; B 123 / 5. B has pros/cons, a 20–500 L tank range and brand examples (ADA Amazonia, Tropica Soil, Controsoil). A only has the high-tech framing.

**Unique value.** A: "Essential for high-tech aquascaping" framing. B: Pros/cons; 20–500 L range; brand examples; 89 exact inbound links.

**Factual conflicts / risks.** A lacks tank range, power and pros/cons; no contradictory values. Both pages are thin and should be expanded after merge.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 1 exact; https://www.aquamind.life/equipment B: 89 exact; https://www.aquamind.life/collections/nano-aquarium; https://www.aquamind.life/equipment; https://www.aquamind.life/plants/alternanthera-reineckii; https://www.aquamind.life/plants/amazon-sword; https://www.aquamind.life/plants/anacharis; +84 more (evidence/link-impact.json). Related references: A: none || B: none

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/equipment/aquarium-soil-substrate`. Secondary: `https://www.aquamind.life/equipment/aquasoil-substrate` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: "aquasoil" alias and high-tech framing. B: pros/cons, tank range and brand examples. Expand the merged page with selection/sizing guidance.

**Pre-implementation checks.** Confirm product-category taxonomy; preserve alias; migrate high-tech framing; update /equipment link; 301 A→B; expand content.

**Evidence.** sanity:W1-09:PZ8Kai1VvEL468NS2LLfrf,IlX7xILobrukz7d5JnvloE; production-check-2026-11-24; inbound graph; taxonomy: N/A

---

### W1-10 — Cherry Shrimp trade form / Red Cherry Shrimp

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/invertebrates/neocaridina-davidi-cherry` | Cherry Shrimp (Red Trade Form) — Invertebrate Profile \| AquaMind Blog | `5oQB2MZ7gmZXjdwFqSs4kl` | SECONDARY_REDIRECT | 361 | 32 |
| `/invertebrates/neocaridina-davidi` | Red Cherry Shrimp — Invertebrate Profile \| AquaMind Blog | `invertebrate-neocaridina-davidi` | PRIMARY_CANONICAL | 454 | 22 |

**Entity identity.** Same species Neocaridina davidi. The trade-form page explicitly says it is the same species as Red Cherry Shrimp and "not a separate species".

**Scientific name / equivalent.** `Neocaridina davidi`. **Synonym/morph status:** Trade/color form of the accepted species (GBIF usageKey 11689892).

**Search intent.** A: Cherry Shrimp trade-form care and trade-name continuity. B: Red Cherry Shrimp species care. **Overlap:** HIGH — same species and same care task. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 361 words / 9 headings; B 454 / 10. B has the native range, GH 4–15, copper warning, sponge-filter guidance, source caveats and a Suitable Equipment section. A has the trade-name continuity note, source history and related posts.

**Unique value.** A: Trade-name continuity note; earlier source history (pH 6.5–7.5, 18–26 °C); related posts. B: Native range; GH 4–15; copper warning; sponge filter; source caveats; 22 exact inbound links.

**Factual conflicts / risks.** No care-value conflict; the trade-form page explicitly retains older source values as history.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 32 exact; https://www.aquamind.life/collections/beginner-freshwater; https://www.aquamind.life/collections/beginner-invertebrates; https://www.aquamind.life/collections/nano-aquarium; https://www.aquamind.life/collections/shrimp-aquarium; https://www.aquamind.life/invertebrates; +27 more (evidence/link-impact.json) B: 22 exact; https://www.aquamind.life/collections/beginner-freshwater; https://www.aquamind.life/collections/nano-aquarium; https://www.aquamind.life/collections/shrimp-aquarium; https://www.aquamind.life/invertebrates; https://www.aquamind.life/invertebrates/neocaridina-blue-diamond; +17 more (evidence/link-impact.json). Related references: A: problems: Fin Rot, Cloudy Water, Fish Hiding or Chronic Stress | posts: The Easiest Aquarium Fish for Beginners, 20–30L Nano Aquarium: The Perfect Choice for Beginners? || B: problems: Old Tank Syndrome, Fish Hiding or Chronic Stress, Fish Gasping at Surface | posts: How to Set Up a Neocaridina Shrimp Tank From Scratch, How to Cycle a Shrimp Tank Before Adding Shrimp | equipment: Sponge Filter

**Decision: `MERGE_AND_REDIRECT` — confidence HIGH.**  
Primary: `https://www.aquamind.life/invertebrates/neocaridina-davidi`. Secondary: `https://www.aquamind.life/invertebrates/neocaridina-davidi-cherry` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: "Cherry Shrimp" alias, trade-name continuity note, source history and related posts. B: species care and relations. Update the 32 links that currently point to A.

**Pre-implementation checks.** Preserve alias/source history; migrate A related posts; update 32 internal links; 301 A→B; confirm no loss of trade-name query.

**Evidence.** sanity:W1-10:5oQB2MZ7gmZXjdwFqSs4kl,invertebrate-neocaridina-davidi; production-check-2026-11-24; inbound graph; GBIF usageKey 11689892 (ACCEPTED)

---

### W1-11 — Neritina natalensis / Vittina natalensis

| URL | Title | Sanity ID | Role | Words | Inbound |
|---|---|---|---|---:|---:|
| `/invertebrates/neritina-natalensis` | Nerite Snail — Invertebrate Profile \| AquaMind Blog | `5oQB2MZ7gmZXjdwFqSs8fJ` | PRIMARY_CANONICAL | 342 | 21 |
| `/invertebrates/vittina-natalensis` | Zebra Nerite Snail — Invertebrate Profile \| AquaMind Blog | `invertebrate-vittina-natalensis` | SECONDARY_REDIRECT | 309 | 16 |

**Entity identity.** Same species. Neritina natalensis is an unaccepted synonym of Vittina natalensis; both pages already cross-reference the synonym.

**Scientific name / equivalent.** `Vittina natalensis`. **Synonym/morph status:** Neritina natalensis is unaccepted (WoRMS AphiaID 818788); Vittina natalensis is accepted (GBIF usageKey 10152671).

**Search intent.** A: Nerite Snail care: algae grazing, patterns, brackish reproduction. B: Zebra Nerite Snail care: striped pattern, GH/calcium, escape risk. **Overlap:** HIGH — same species and same care task; generic vs pattern-specific framing. Search demand: **NOT AVAILABLE** (no GSC query/impression data).

**Content comparison.** A 342 words / 8 headings; B 309 / 7. A is the broader "Nerite Snail" page with zebra/tiger/olive patterns, IUCN note, brackish reproduction and a related post. B has GH 6–20, calcium, escape risk and striped-shell detail. A has 21 exact inbound links; B has 16.

**Unique value.** A: Generic Nerite Snail intent; zebra/tiger/olive patterns; IUCN Near Threatened note; brackish reproduction; related post; 21 inbound. B: GH 6–20; calcium; escape risk; striped-shell detail; accepted scientific name.

**Factual conflicts / risks.** Temp min 20 vs 22 °C; GH missing vs 6–20; scientific-name synonym; URL choice between a synonym slug and the accepted-name slug.

**Production validation.** A: 200, final=requested, canonical=self, robots=index, follow, sitemap=True; B: 200, final=requested, canonical=self, robots=index, follow, sitemap=True. Canonical: both self-canonical. Sitemap: both in sitemap (589 URLs).

**Internal-link / relationship impact.** A: 21 exact; https://www.aquamind.life/collections/beginner-freshwater; https://www.aquamind.life/collections/nano-aquarium; https://www.aquamind.life/invertebrates; https://www.aquamind.life/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners; https://www.aquamind.life/species/apistogramma-trifasciata; +16 more (evidence/link-impact.json) B: 16 exact; https://www.aquamind.life/collections/beginner-freshwater; https://www.aquamind.life/invertebrates; https://www.aquamind.life/species/betta-imbellis; https://www.aquamind.life/species/betta-splendens; https://www.aquamind.life/species/boraras-maculatus; +11 more (evidence/link-impact.json). Related references: A: problems: Fin Rot, White Spot Disease (Ich), Fish Hiding or Chronic Stress | posts: 20–30L Nano Aquarium: The Perfect Choice for Beginners? || B: problems: Cyanobacteria (Blue-Green Slime), Temperature Shock, White Spot Disease (Ich)

**Decision: `MERGE_AND_REDIRECT` — confidence MEDIUM.**  
Primary: `https://www.aquamind.life/invertebrates/neritina-natalensis`. Secondary: `https://www.aquamind.life/invertebrates/vittina-natalensis` → `301_REDIRECT_PROPOSAL` (proposal only).

**Content to preserve.** A: generic Nerite intent/patterns/IUCN/brackish note/related post. B: GH/calcium/escape/striped-shell detail. Correct scientificName to Vittina natalensis; reconcile temp/GH; update the 16 links currently pointing to B.

**Pre-implementation checks.** Confirm the synonym slug is acceptable as the canonical URL; correct scientificName to Vittina natalensis; reconcile temp/GH; migrate B details; update 16 links; 301 B→A.

**Evidence.** sanity:W1-11:5oQB2MZ7gmZXjdwFqSs8fJ,invertebrate-vittina-natalensis; production-check-2026-11-24; inbound graph; WoRMS AphiaID 818788 (unaccepted; valid=Vittina natalensis); GBIF usageKey 10152671 (ACCEPTED)

---

## 6. Cross-cutting findings

### 6.1 Entity identity, not template similarity, drove every decision

All 11 groups are supported by one or more of: identical stored scientific name, an explicit “same species / not a separate species” statement, a WoRMS/GBIF synonym, a superseded combination, a misspelling of the accepted name, or a colour/trade form of the same species. Shared templates alone were not treated as duplication.

| Group | Identity evidence | Taxonomy / synonym source |
|---|---|---|
| W1-01 | Same freshwater disease entity: both pages name Ichthyophthirius multifiliis. The richer page also distinguishes marine white spot (Cryptocaryon) as a separate parasite. | Ichthyophthirius multifiliis (freshwater) — Same disease; no taxonomic synonym. waterType is inconsistent: "both" on the richer page, null on the legacy page. |
| W1-02 | Same species Stylophora pistillata. "Cat's Paw" is a common/trade name for the same coral. | Stylophora pistillata — Common-name synonym; accepted species (WoRMS AphiaID 206982). |
| W1-03 | Same species Caulastraea furcata. "Trumpet Coral" and "Candy Cane Coral" are common names; the stored spelling "Caulastrea" is an incorrect subsequent spelling. | Caulastraea furcata — Caulastrea furcata is a misspelling of Caulastraea furcata (WoRMS AphiaID 289577). |
| W1-04 | Same species. Favia favus is a superseded combination of Dipsastraea favus; "Favia Brain" and "Honeycomb Brain" are common names. | Dipsastraea favus — Favia favus is a superseded combination of Dipsastraea favus (WoRMS AphiaID 718748). |
| W1-05 | Same species Pocillopora damicornis. "Cauliflower Coral" and "Pocillopora" refer to the same coral. | Pocillopora damicornis — Common-name synonym; accepted species (WoRMS AphiaID 206953). |
| W1-06 | Same species Poecilia sphenops. "Short-finned Molly" is a form/trade descriptor, not a separate species. | Poecilia sphenops — Same accepted species (GBIF usageKey 5203748); short-finned is a form descriptor. |
| W1-07 | Same species Gasteropelecus sternicla. "Hatchetfish" and "Silver Hatchetfish" are common names. | Gasteropelecus sternicla — Common-name synonym; accepted species (GBIF usageKey 2355737). |
| W1-08 | Same species Pterophyllum scalare. Marble is a selectively bred color morph, not a separate species. | Pterophyllum scalare — Color morph of the accepted species (GBIF usageKey 5208518). |
| W1-09 | Same product category: active planted-tank soil substrate. "Aquasoil" is a generic/trade label; the record has no brand or model, so it is not a product-specific page. | N/A (equipment category) — Generic/trade label for the same category; no product-specific identity. |
| W1-10 | Same species Neocaridina davidi. The trade-form page explicitly says it is the same species as Red Cherry Shrimp and "not a separate species". | Neocaridina davidi — Trade/color form of the accepted species (GBIF usageKey 11689892). |
| W1-11 | Same species. Neritina natalensis is an unaccepted synonym of Vittina natalensis; both pages already cross-reference the synonym. | Vittina natalensis — Neritina natalensis is unaccepted (WoRMS AphiaID 818788); Vittina natalensis is accepted (GBIF usageKey 10152671). |

### 6.2 No group justified `KEEP_BOTH_DISTINCT`

The closest candidates were Marble Angelfish, Cherry Shrimp trade form and Nerite/Zebra Nerite, because each has a plausible trade-name or pattern-specific query. In all three, however, the secondary page is a **full care/guide page** that repeats the primary’s care content, not a short scoped variant. Keeping both would preserve duplicate care, split links and, for Angelfish/Molly, conflicting values. The recommendation is to merge and preserve the trade-name/appearance detail as a section or alias. If a scoped morph/variant page is later wanted, it should be a short page linked from the species page, not a second full guide.

### 6.3 Target choice is evidence-based

The primary URL is chosen from four signals: (1) same-entity scope, (2) content completeness, (3) exact inbound links, and (4) page role. Two decisions override the audit’s original target:

- **Ich:** the legacy `/problems/white-spot-disease` has 61 exact inbound vs 1; the richer page’s content is migrated into the legacy URL. This preserves 60 contextual species/invertebrate links without a mass link rewrite.
- **Nerite:** the generic `/invertebrates/neritina-natalensis` has 21 inbound vs 16 and the broader “Nerite Snail” intent; the accepted name `Vittina natalensis` is retained in metadata. This is a MEDIUM-confidence trade-off because the canonical slug remains a synonym.

### 6.4 Factual conflicts are recorded, not guessed

Four groups have material care-value conflicts:

| Group | Conflict | Consequence |
|---|---|---|
| W1-06 | Adult size 10 vs 12 cm; min tank 60 vs 81 L; temp min 22 vs 21 °C; GH missing vs 15–30. | Content migration must reconcile or explicitly preserve the source disagreement; redirect identity is still supported. |
| W1-07 | Min tank 60 vs 80 L; temp min 23 vs 24 °C; GH missing vs 4–12. | Content migration must reconcile or explicitly preserve the source disagreement; redirect identity is still supported. |
| W1-08 | Difficulty Beginner vs Intermediate; temperament Peaceful vs Semi-aggressive; min tank 100 vs 120 L; temp max 28 vs 30 °C; GH max 10 vs 12. | Content migration must reconcile or explicitly preserve the source disagreement; redirect identity is still supported. |
| W1-11 | Temp min 20 vs 22 °C; GH missing vs 6–20; scientific-name synonym; URL choice between a synonym slug and the accepted-name slug. | Content migration must reconcile or explicitly preserve the source disagreement; redirect identity is still supported. |

The specialist review queue contains the exact questions, reviewer types and blocking status. No biological value was silently chosen.

### 6.5 Treatment and reef claims are not resolved by this task

- Both Ich pages lack a treatment/recovery/prevention/monitoring/escalation section; the production pages show “Treatment not yet verified”. This task does **not** prescribe treatment, medication or dosage.
- All four coral groups carry `reefCompatibility: true` with an empty `reefSafetyMeaning`. The merge decision does not convert that legacy boolean into an unqualified “reef safe” claim.

### 6.6 Link-impact is real but manageable

| Group | Primary inbound | Secondary inbound | Main link impact |
|---|---:|---:|---|
| W1-01 | 61 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-02 | 1 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-03 | 2 | 2 | Update 2 source links to the primary; 301 is the fallback. |
| W1-04 | 2 | 2 | Update 2 source links to the primary; 301 is the fallback. |
| W1-05 | 1 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-06 | 1 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-07 | 1 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-08 | 2 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-09 | 89 | 1 | Update 1 source link to the primary; 301 is the fallback. |
| W1-10 | 22 | 32 | Update 32 source links to the primary; 301 is the fallback. |
| W1-11 | 21 | 16 | Update 16 source links to the primary; 301 is the fallback. |

The highest-impact redirects are Cherry Shrimp (32 secondary links), Nerite (16), Ich (1 but 61 already point to the primary), and Aquasoil (1 but 89 already point to the primary).

### 6.7 Technical state is uniform

All 22 candidate URLs: **HTTP 200**, final URL = requested URL, **self-canonical**, **`index, follow`**, **no X-Robots-Tag**, **in the 589-URL sitemap**, no redirect chain. There is no technical blocker to consolidation. The only technical work is the future redirect/canonical and sitemap update after approval.

---

## 7. Risks and unresolved questions

| Risk / question | Groups | Status |
|---|---|---|
| Freshwater vs marine Ich scope; treatment/escalation unverified | W1-01 | Specialist review required before publishing treatment content; redirect identity is clear |
| Poecilia sphenops size/tank/temp/GH conflict | W1-06 | Specialist review required before content migration |
| Gasteropelecus sternicla tank/temp/GH conflict | W1-07 | Specialist review required before content migration |
| Pterophyllum scalare difficulty/temperament/tank/temp/GH conflict and morph-page policy | W1-08 | Specialist + editorial review required |
| Neritina/Vittina synonym slug vs accepted name; temp/GH conflict | W1-11 | Taxonomy + snail-care review required |
| Reef compatibility boolean has no meaning text | W1-02..W1-05 | Reef specialist review before an unqualified reef-safe claim |
| Aquasoil product/category identity | W1-09 | Product editor confirmation; merge is still the likely outcome |
| Cherry Shrimp trade-form alias policy | W1-10 | Editorial confirmation; identity is explicit |
| No search-demand data | All | Demand is `NOT AVAILABLE`; URL choice is structural/editorial |

The full queue is in `specialist-review-queue.csv` (12 rows).

---

## 8. Specialist review queue summary

| Group | Question | Reviewer | Blocks implementation? |
|---|---|---|---|
| W1-01 | Is the page intended for freshwater Ichthyophthirius multifiliis only, marine Cryptocaryon, or both? The richer page stores waterType="both" but names the freshwater parasite; the … | Aquatic veterinarian / fish disease specialist | Yes for treatment content; redirect identity not blocked |
| W1-01 | Are the treatment/medication statements safe and verified? Neither page currently has a treatment section; both show "Treatment not yet verified". | Aquatic veterinarian | Yes for publishing treatment content; redirect not blocked |
| W1-02..W1-05 | What does reefCompatibility=true mean for these corals when reefSafetyMeaning is empty? Should the page display an unqualified "reef safe" claim? | Reef specialist | No for redirect; yes for an unqualified reef-safe claim |
| W1-06 | Which values are correct for the species vs the short-finned form: 10 vs 12 cm, 60 vs 81 L, temp min 22 vs 21 °C, GH missing vs 15–30? | Fish specialist / source reviewer | Yes for content migration; redirect can follow after a documented resolution |
| W1-07 | Which values are correct: 60 vs 80 L, temp min 23 vs 24 °C, GH missing vs 4–12? | Fish specialist / source reviewer | Yes for content migration |
| W1-08 | Which values are correct: difficulty Beginner vs Intermediate, temperament Peaceful vs Semi-aggressive, tank 100 vs 120 L, temp max 28 vs 30 °C, GH max 10 vs 12? | Fish specialist / source reviewer | Yes for content migration |
| W1-08 | Should Marble Angelfish have a separate scoped morph page, a section on the species page, or no separate page? | Editorial/SEO lead | Partially; merge can proceed with a morph section |
| W1-09 | Is "aquasoil" a distinct product category or a synonym for active aquarium soil substrate? | Product/equipment editor | No; confirm during content migration |
| W1-10 | Should the explicit Cherry Shrimp trade-form page remain as an alias page or merge into the Red Cherry species page? | Editorial/SEO lead | No; identity is clear, but alias/redirect policy should be confirmed |
| W1-11 | Should the synonym slug /invertebrates/neritina-natalensis remain canonical, or should the accepted-name /vittina-natalensis be primary? Which temperature/GH values are correct (20… | Malacology/taxonomy editor + snail care reviewer | Yes for final URL/content choice |
| W1-03;W1-04 | Confirm Caulastrea -> Caulastraea furcata and Favia favus -> Dipsastraea favus, and confirm the legacy names remain aliases. | Taxonomy editor | No; confirmed, but data edit required |
| ALL | Which URL has more search demand and should be preferred on demand grounds? | SEO analyst | No; decision is structural |

---

## 9. Proposed future implementation sequence (not authorized here)

1. **Human approval** of the 11 decisions and the primary/secondary choices.
2. **Specialist review** of the 12 queue items, starting with Ich treatment/scope and the four care-value conflicts.
3. **Content migration** from secondary to primary, preserving the content listed in the matrix; correct taxonomy fields (`Caulastraea furcata`, `Dipsastraea favus`, `Vittina natalensis`).
4. **Redirects/canonicals** for the 11 secondary URLs, after content migration; remove secondary URLs from the sitemap; keep primaries self-canonical.
5. **Internal-link updates**: update the source links listed in `redirect-and-canonical-proposal.csv`; the 301 is the fallback.
6. **Monitor** status/canonical/indexation and re-audit after 4–6 weeks.

Do **not** implement any of these steps from this task.

---

## 10. Deliverables

All under `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-merge-canonical-decisions\`:

- `MERGE_CANONICAL_DECISION_REPORT.md` — this report
- `merge-canonical-decision-matrix.csv` — 11 group rows
- `candidate-page-comparison.csv` — 22 candidate URL rows
- `redirect-and-canonical-proposal.csv` — 22 proposal rows (11 self-canonical + 11 redirect proposals)
- `specialist-review-queue.csv` — 12 unresolved questions
- `CHECKPOINT.md` — task status, Git state, no-change confirmation
- `evidence/` — Sanity documents, full problem documents, taxonomy verification, production checks, candidate analysis, content comparison, link impact, page snapshots, validation report

---

## 11. Validation

`evidence/validation-report.json`: **PASS**. 11 matrix rows / 11 groups; 22 candidate rows / 22 unique URLs; 22 redirect rows (11 self-canonical + 11 301 proposals); every group has one primary and one secondary; all candidate URLs are in the production check and sitemap; all required fields populated; no fatal issues.

---

## 12. Explicit no-change statement

**This is a proposal only. No source code, configuration, Sanity content, schema, article body, metadata, reference, slug, category, publication status, redirect, canonical, sitemap or robots change was made. No staging, commit, push, merge, branch creation, deployment, reset, clean, stash or destructive checkout occurred.** The 68 pre-existing worktree entries and the dirty root checkout were not disturbed.

Do not begin implementation after reading this report. Return it for human approval first.
