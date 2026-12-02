# AQUAMIND WEB-03G — ENTITY CONNECTIVITY

**Phase:** WEB-03G
**Date:** 2026-11-18
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS** — 38 approved rows applied and verified; A1-06 SKIPPED (malformed target slug, separate handling)
**Scope:** audit of entity relationship data, verification of existing entity UI, and authorized application of 38 approved editorial relationships. No schema changes, article text rewrites, publications, redirects, SEO changes, commit, push, or deployment.

---

## 1. Baseline and worktree identity

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Worktree | `tmp/core-impl-worktree` |
| Branch | `main` worktree at the approved baseline |
| HEAD | `56d3bde` (= `origin/main`) |
| Production | `56d3bde` deployment (unchanged) |
| Root checkout | Pre-existing dirty state — untouched |
| Checkpoint before work | WEB-03A–03F **PASS**; WEB-03G Pending |

No source, test, schema, or content file was changed in this phase. The only edits are the three report files listed in §12.

---

## 2. Pre/post worktree inventory

| Point | Entries | Composition |
|---|---:|---|
| Before WEB-03G | 37 | 3 deleted, 15 modified, 19 untracked (approved WEB-03C/D/E/F carry-over) |
| After WEB-03G | 37 | identical; no code/test/schema/content change |

WEB-03C/D/E/F files and tests were preserved exactly. `git rev-parse HEAD` remains `56d3bde`.

---

## 3. Method and query definitions

All Sanity access was **read-only** via `@sanity/client` with the repository's `.env.local` project/dataset, API version `2023-05-03`, CDN perspective, and `fetch` only. No token or mutation API was used.

| Term | Definition used |
|---|---|
| Published document | `!(_id in path("drafts.**"))` in the CDN perspective |
| Valid related Post | Target resolves, `_type == "post"`, has `title`, `slug.current`, and `publishedAt` |
| Valid entity target | Target resolves, has the expected `_type`, `name`, and `slug.current` |
| Invalid target | Unresolved/broken reference, draft ID, missing name/slug, wrong type, duplicate target, or self-reference |
| Authored empty | `defined(field)` true **and** `count(field) == 0` |
| Missing/null | Field absent or null; not treated as editorial intent |
| Body link | A `markDefs[].href` in `knowledgeBody` blocks pointing to `/posts/...` or the canonical absolute equivalent |

Queries projected the raw reference arrays and the dereferenced targets in the same document, so broken references could be distinguished from missing fields. Counts were taken on 2026-11-18 and cross-checked with independent `count()` queries.

---

## 4. Data coverage matrix

### 4.1 Entity → Article (`relatedPosts`)

| Type | Published docs | Docs with ≥1 valid Post | Coverage | Valid targets | Missing/null | Authored empty | Invalid |
|---|---:|---:|---:|---:|---:|---:|---:|
| species | 218 | 38 | 17.4% | 49 | 180 | 0 | 0 |
| plant | 62 | 26 | 41.9% | 35 | 36 | 0 | 0 |
| coral | 48 | 0 | 0.0% | 0 | 48 | 0 | 0 |
| invertebrate | 56 | 3 | 5.4% | 5 | 53 | 0 | 0 |
| equipment | 46 | 21 | 45.7% | 36 | 25 | 0 | 0 |
| inspiration | 10 | 9 | 90.0% | 11 | 1 | 0 | 0 |
| problem (reference) | 43 | 20 | 46.5% | 33 | 23 | 0 | 0 |
| post (reference) | 37 | 24 | 64.9% | 78 | 13 | 0 | 0 |
| tool (reference) | 9 | 9 | 100% | 16 | 0 | 0 | 0 |

The historically reported gaps are unchanged: **coral 0/48**, **invertebrate 3/56**, equipment 21/46, plants 26/62, species 38/218. No count drifted materially.

### 4.2 Entity → Problem (`relatedProblems`)

| Type | Published docs | Docs with ≥1 valid Problem | Coverage | Valid targets | Missing/null | Invalid |
|---|---:|---:|---:|---:|---:|---:|
| species | 218 | 131 | 60.1% | 655 | 87 | 0 |
| plant | 62 | 52 | 83.9% | 156 | 10 | 0 |
| coral | 48 | 36 | 75.0% | 108 | 12 | 0 |
| invertebrate | 56 | 42 | 75.0% | 126 | 14 | 0 |
| **equipment** | **46** | **3** | **6.5%** | **5** | **43** | **0** |

Equipment remains the priority gap (3/46). The three populated equipment documents are Canister Filter (Low Filter Flow), Digital Heater, and Submersible Heater (each linked to Heater Stuck Off and Heater Stuck On).

### 4.3 Entity ↔ Entity (authored explicit fields)

| Type | Field | Docs | Targets |
|---|---|---:|---:|
| species | `compatibleSpecies` | 2 | 22 |
| species | `compatiblePlants` | 107 | 535 |
| species | `compatibleInvertebrates` | 100 | 388 |
| species | `suitableEquipment` | 131 | 654 |
| species | `predatorPrey` | 5 | 15 |
| plant | `suitableEquipment` | 52 | 208 |
| coral | `suitableEquipment` | 36 | 144 |
| invertebrate | `suitableEquipment` | 3 | 3 |
| invertebrate | `compatibleSpecies` | 1 | 3 |
| invertebrate | `predatorPrey` | 2 | 2 |
| equipment | `compatibleEquipment` | 1 | 2 |

All populated fields resolve to the expected type; no automatic reciprocity was added or proposed.

### 4.4 Inspiration fields

| Field | Populated docs | Valid targets |
|---|---:|---:|
| `relatedPosts` | 9/10 | 11 |
| `plants` | 0/10 | 0 |
| `equipment` | 0/10 | 0 |

### 4.5 Body links

| Type | Docs | Docs with `knowledgeBody` | Docs with `/posts/` body link | Total post links |
|---|---:|---:|---:|---:|
| species | 218 | 218 | 0 | 0 |
| plant | 62 | 62 | 0 | 0 |
| coral | 48 | 48 | 0 | 0 |
| invertebrate | 56 | 56 | 0 | 0 |
| equipment | 46 | 0 | 0 | 0 |
| **Total** | **430** | **384** | **0** | **0** |

## 5. Invalid / stale / duplicate findings

- **0** broken references, **0** draft targets, **0** wrong-type targets, **0** self-references, and **0** duplicates across **3,289** resolved relationship references.
- No field contains an authored empty array: `defined(field)` equals `count(field) > 0` for every populated field. Absence is therefore missing/null metadata, not an editorial "none".
- `compatibleSpecies` and `predatorPrey` are nested `ref` structures, not direct references; they were validated through `ref->` and are clean.
- Coral has **0** article links across all 48 published documents. This is a corpus gap, not a broken reference.
- No stale reference to an unpublished or deleted document was found.

---

## 6. Existing UI / route verification

Production build served locally on `http://localhost:3106`; representative pages for all five entity types plus Inspiration were inspected after hydration.

| Route | Modules rendered (link counts) | HTTP | Bad hrefs | Duplicates | Page errors |
|---|---|---:|---:|---:|---:|
| `/species/pterophyllum-scalare` | 5 plants, 3 invertebrates, 5 equipment, 5 problems, 2 articles | 200 | 0 | 0 | 0 |
| `/species/carassius-auratus-common` | 1 article; absent modules suppressed | 200 | 0 | 0 | 0 |
| `/plants/anubias-barteri` | 4 equipment, 3 problems, 1 article | 200 | 0 | 0 | 0 |
| `/corals/dendronephthya` | 4 equipment, 3 problems; articles suppressed | 200 | 0 | 0 | 0 |
| `/invertebrates/caridina-multidentata` | 3 problems, 2 articles; equipment suppressed | 200 | 0 | 0 | 0 |
| `/invertebrates/neocaridina-davidi` | 1 equipment, 3 problems; articles suppressed | 200 | 0 | 0 | 0 |
| `/equipment/canister-filter` | 1 problem, 1 article | 200 | 0 | 0 | 0 |
| `/equipment/activated-carbon` | 1 article; problems suppressed | 200 | 0 | 0 | 0 |
| `/inspiration/amazon-biotope` | 2 related articles; plant/equipment chips suppressed | 200 | 0 | 0 | 0 |
| `/inspiration/low-tech-nature-aquarium` | 2 related articles; plant/equipment chips suppressed | 200 | 0 | 0 | 0 |

- Every relationship href returned **200**; no `/undefined`, draft or 404 destination.
- No duplicate destination appeared within a page.
- Canonicals on all sampled routes are unchanged and self-referencing.
- Empty modules render nothing (no empty heading/card).
- 390 px viewport: `scrollWidth = 390`, no horizontal overflow.
- Pre-existing accessibility note: the breadcrumb home icon link has no accessible name; this is unrelated to WEB-03G and is deferred to WEB-03I.
- WEB-03D article blocks (Related reading / Explore the database / Next steps) and WEB-03F tool modules (Troubleshoot related problems / Related guides) were re-checked and remain intact.

**No UI correction was necessary.** The only observations are defensive-hardening items for WEB-03I (§9).

---

## 7. Editorial candidate manifest

**All rows are proposals only. Nothing has been written to Sanity.** Every target below is a published Post/Entity with a valid slug. Rows marked HIGH have direct textual support; MEDIUM rows are relevant but broader.

### A. Entity → Article

#### A1. Invertebrate — freshwater shrimp (14 proposals across 10 documents)

| Entity (slug / `_id`) | Current | Proposed Post (slug / `_id`) | Evidence and reader value | Confidence |
|---|---|---|---|---|
| Red Cherry Shrimp (`neocaridina-davidi` / `invertebrate-neocaridina-davidi`) | none | How to Set Up a Neocaridina Shrimp Tank From Scratch (`how-to-set-up-a-neocaridina-shrimp-tank` / `6fec430c-cb66-4dbc-85e1-fb719c71c405`) | Post explicitly covers Neocaridina setup, equipment, substrate, cycling, water, acclimation; this entity is the canonical Neocaridina care page. | HIGH |
| Red Cherry Shrimp (same) | none | How to Cycle a Shrimp Tank Before Adding Shrimp (`how-to-cycle-a-shrimp-tank` / `b712d132-61bb-41e9-bb5d-cec62964eb0f`) | Excerpt: cycling, testing for a completed cycle, knowing when the tank is ready — the next question after setup. | HIGH |
| Blue Diamond Shrimp (`neocaridina-blue-diamond` / `IlX7xILobrukz7d5JngE2Q`) | none | How to Set Up a Neocaridina Shrimp Tank From Scratch (same) | Post names Blue Dream among Neocaridina colour varieties; Blue Diamond is a Neocaridina davidi morph with the same care baseline. | HIGH |
| Blue Diamond Shrimp (same) | none | Essential Minerals for Aquarium Shrimp (`essential-minerals-for-aquarium-shrimp` / `1b30922e-e84b-422a-9707-de765af85426`) | Excerpt covers GH, KH, TDS and mineral supplementation for freshwater shrimp; directly supports the entity's molting/water-parameter needs. | HIGH |
| Golden Back Yellow Shrimp (`neocaridina-golden-back-yellow` / `J1Tx0fWCuGNPno99A6iAOg`) | none | How to Set Up a Neocaridina Shrimp Tank From Scratch (same) | Post names Yellow shrimp as a Neocaridina variety; entity is a Neocaridina davidi morph. | HIGH |
| Golden Back Yellow Shrimp (same) | none | The Neocaridina Shrimp Reproduction Cycle (`Slug neocaridina-shrimp-reproduction-cycle` / `29185395-aafd-44b6-bb37-3f489d604a56`) | Entity is a prolific Neocaridina breeder; post explains mating, egg development, hatching and juvenile growth. | HIGH |
| Babaulti Shrimp (`caridina-babaulti` / `J1Tx0fWCuGNPno99A6UVyz`) | none | How to Cycle a Shrimp Tank Before Adding Shrimp (same) | General freshwater shrimp cycling guidance; entity is a beginner-friendly Caridina. Broader than a species guide. | MEDIUM |
| Ghost Shrimp (`palaemon-paludosus` / `invertebrate-palaemon-paludosus`) | none | What Is Biofilm and Why Do Shrimp Need It? (`what-is-biofilm-and-why-do-shrimp-need-it` / `fc24b982-08d4-487e-9c78-78d102fff2b1`) | Entity is a scavenger; post explains biofilm as a natural food source. General shrimp relevance, not species-specific. | MEDIUM |
| Crystal Red Shrimp (`caridina-cantonensis` / `invertebrate-caridina-cantonensis`) | none | Essential Minerals for Aquarium Shrimp (same) | Entity requires GH 4–6 soft water; post explains mineral management without prescribing a dose. | HIGH |
| Crystal Red Shrimp (same) | none | Why Do Shrimp Fail to Molt Successfully? (`why-do-shrimp-fail-to-molt-successfully` / `f6ca0e4d-7e51-44d5-8d84-16413096cf7a`) | Post covers water chemistry, mineral availability and molting failure — the main risk for this demanding soft-water shrimp. | HIGH |
| Blue Bolt Shrimp (`caridina-cantonensis-blue-bolt` / `I9bI8W8ZWcEwyIzM9DXP0y`) | none | Why Do Shrimp Fail to Molt Successfully? (same) | Same Caridina cantonensis baseline; entity is described as extremely sensitive to water parameters. | HIGH |
| Taiwan Bee Shrimp (`caridina-cantonensis-taiwan-bee` / `I9bI8W8ZWcEwyIzM9DXOqu`) | none | Essential Minerals for Aquarium Shrimp (same) | Entity requires pH 6.0–6.8 and GH 4–6; post explains GH/KH/TDS relationships. | HIGH |
| Snowball Shrimp (`caridina-snowball` / `J1Tx0fWCuGNPno99A6iAEQ`) | none | Why Do Shrimp Fail to Molt Successfully? (same) | Entity requires soft, acidic, stable water; post addresses the molting failures owners observe. | MEDIUM |
| Blue Tiger Shrimp (`caridina-blue-tiger` / `J1Tx0fWCuGNPno99A6hj3X`) | none | Essential Minerals for Aquarium Shrimp (same) | Entity requires soft, acidic water and careful parameter maintenance; post explains mineral measurement. | MEDIUM |

#### A2. Plant — low-tech and CO₂ guides (11 proposals)

| Entity (slug / `_id`) | Current | Proposed Post (slug / `_id`) | Evidence and reader value | Confidence |
|---|---|---|---|---|
| Java Fern Narrow Leaf (`plant-java-fern-narrow-leaf` / `plant-java-fern-narrow-leaf`) | none | Low-Tech Aquarium: How to Grow Plants Without CO₂ (`low-tech-aquarium-without-co2` / `11836483-abee-4e5c-84c7-883dee551e33`) | Entity CO₂ = None, light = Low; post is specifically about choosing and growing plants without supplemental CO₂. | HIGH |
| Java Fern Windelov (`plant-java-fern-windelov` / `plant-java-fern-windelov`) | none | Low-Tech Aquarium (same) | Same low-light/no-CO₂ profile. | HIGH |
| Christmas Moss (`vesicularia-montagnei` / `I9bI8W8ZWcEwyIzM9Ciitg`) | none | Low-Tech Aquarium (same) | Moss with no CO₂ requirement; post covers low-tech plant selection and balance. | HIGH |
| Flame Moss (`flame-moss` / `IlX7xILobrukz7d5Jng2hi`) | none | Low-Tech Aquarium (same) | Same low-light/no-CO₂ profile. | HIGH |
| Cryptocoryne Parva (`plant-cryptocoryne-parva` / `plant-cryptocoryne-parva`) | none | Low-Tech Aquarium (same) | Slow low-light rosette with no CO₂ requirement; fits the post's low-tech selection criteria. | HIGH |
| Marimo Moss Ball (`aegagropila-linnaei` / `J1Tx0fWCuGNPno99A7KvVw`) | none | Low-Tech Aquarium (same) | Very slow, low-light, no-CO₂ plant; post explains the trade-offs of a no-injection tank. | HIGH |
| Salvinia (`salvinia-cucullata` / `J1Tx0fWCuGNPno99A7KJKt`) | none | Low-Tech Aquarium (same) | Floating plant with no CO₂ requirement; post covers low-tech nutrient/light balance. | HIGH |
| Bacopa caroliniana (`bacopa-caroliniana` / `I9bI8W8ZWcEwyIzM9CjAAW`) | none | Low-Tech Aquarium (same) | Beginner stem with low-medium light and no CO₂; directly within the post's scope. | HIGH |
| Dwarf Baby Tears (`dwarf-baby-tears` / `plant-dwarf-baby-tears`) | none | Why Does a Planted Aquarium Need CO₂? (`why-does-a-planted-aquarium-need-co2` / `f98ff70b-ae9c-48d5-b138-355d1639bfd1`) | Entity is high-light/high-CO₂ and fast-growing; post explains when supplemental CO₂ is actually needed. | HIGH |
| Rotala Wallichii (`plant-rotala-wallichii` / `plant-rotala-wallichii`) | none | Why Does a Planted Aquarium Need CO₂? (same) | Entity is high-light with CO₂ demand; post directly addresses the CO₂ decision. | HIGH |
| Pogostemon stellatus (`pogostemon-stellatus` / `ofTl1CTOUWuLwM28PxTLbj`) | none | Why Does a Planted Aquarium Need CO₂? (same) | Entity is high-light/high-CO₂; post explains carbon limitation and injection trade-offs. | HIGH |

#### A3. Species (2 proposals)

| Entity (slug / `_id`) | Current | Proposed Post (slug / `_id`) | Evidence and reader value | Confidence |
|---|---|---|---|---|
| Southern Platy (`xiphophorus-maculatus` / `species-xiphophorus-maculatus`) | none | The Easiest Aquarium Fish for Beginners (`the-easiest-aquarium-fish-for-beginners` / `358ae9b7-d28e-486f-8395-91b8eea2592f`) | Post has a dedicated “Platies and Swordtails” section with tank size, temperature, diet and caveats; entity has no article link. | HIGH |
| Panda Corydoras (`corydoras-panda` / `species-corydoras-panda`) | none | The Easiest Aquarium Fish for Beginners (same) | Post has a dedicated “Corydoras Catfish” section; entity is a beginner cory with no article link. | HIGH |

#### A4. Coral — no defensible candidate

**0 proposals.** The current published corpus has **37 posts**, of which **0** mention coral, reef, marine, saltwater or anemone in title/excerpt, and there is no coral-specific care article. Linking all 48 corals to generic freshwater pH/GH/TDS guides would be a general-topic link, not entity-specific reader value. The coral gap requires new marine content, not link insertion.

Rejected examples:

| Candidate | Decision | Reason |
|---|---|---|
| All 48 corals → `aquarium-ph-understanding-adjusting-safely` | REJECT | Freshwater-oriented general pH guide; no coral-specific claim. |
| All 48 corals → `gh-kh-aquarium-water-hardness` | REJECT | General hardness guide; does not address reef alkalinity/calcium. |
| Reef Nano inspiration → `20-30l-nano-aquarium-the-perfect-choice-for-beginners` | REJECT | Freshwater nano guide; wrong water type. |

### B. Entity ↔ Entity

**No new relationships proposed.** The authored compatibility/equipment graph is preserved as-is. All existing targets are valid and published; asymmetry is intentional and must not be auto-reciprocated. The audit found no duplicate or self-link.

### C. Entity → Problem — Equipment (11 proposals)

| Equipment (slug / `_id`) | Existing problems | Proposed Problem (slug / `_id`) | Evidence and reader value | Confidence |
|---|---|---|---|---|
| Canister Filter (`canister-filter` / `equipment-canister-filter`) | Low Filter Flow | Filter Crash (`filter-crash` / `BruaGKYCGDRQjkiQDnltFi`) | Filter Crash causes include cleaning all media in tap water and replacing all media at once; canister media is the primary biological filter. | HIGH |
| Hang-On-Back Filter (`hang-on-back-filter` / `equipment-hang-on-back-filter`) | none | Filter Crash (same) | Same media-cleaning/replacement failure mode; no current problem link. | HIGH |
| Hang-On-Back Filter (same) | none | Low Filter Flow (`low-filter-flow` / `problem-low-filter-flow`) | Problem lists clogged intake/media and fouled impeller; directly describes HOB failure. | HIGH |
| Internal Filter (`internal-filter` / `equipment-internal-filter`) | none | Filter Crash (same) | Same biological-media failure mode. | HIGH |
| Internal Filter (same) | none | Low Filter Flow (same) | Clogged intake/impeller applies directly. | HIGH |
| Sponge Filter (`sponge-filter` / `equipment-sponge-filter`) | none | Filter Crash (same) | Sponge media cleaned in tap water is a classic filter-crash cause. | HIGH |
| Submersible Heater (`submersible-heater` / `equipment-submersible-heater`) | Heater Stuck Off, Heater Stuck On | Temperature Shock (`temperature-shock` / `BruaGKYCGDRQjkiQDnltD3`) | Temperature Shock causes explicitly include “heater failure or stuck thermostat”; completes the failure path already linked. | HIGH |
| Digital Heater (`digital-heater` / `PZ8Kai1VvEL468NS2LLeg8`) | Heater Stuck Off, Heater Stuck On | Temperature Shock (same) | Same heater-failure evidence. | HIGH |
| Air Pump (`air-pump` / `equipment-air-pump`) | none | Fish Gasping at Surface (`fish-gasping-surface` / `problem-fish-gasping-surface`) | Problem's “what to check” explicitly lists “surface agitation and air pump”; direct equipment role in the oxygen emergency. | HIGH |
| Air Stone (`air-stone` / `ofTl1CTOUWuLwM28PxTUlT`) | none | Fish Gasping at Surface (same) | Air stone is the aeration delivery component referenced by the problem's surface-agitation check. | HIGH |
| UV Sterilizer (`uv-sterilizer` / `J1Tx0fWCuGNPno99A7Kfv7`) | none | Dinoflagellates (`dinoflagellates` / `IlX7xILobrukz7d5Jo2qgo`) | Problem excerpt explicitly names “UV sterilizer” as part of treatment. | HIGH |

Projected equipment coverage: **9/46** documents with at least one problem (from 3/46). No shared-keyword-only pairings were proposed.

### D. Inspiration → Plant / Equipment (3 proposals)

| Inspiration (slug / `_id`) | Proposed target (slug / `_id`) | Evidence | Reader value | Confidence |
|---|---|---|---|---|
| Low-Tech Nature Aquarium (`low-tech-nature-aquarium` / `inspiration-low-tech-nature-aquarium`) | Anubias barteri (`anubias-barteri` / `plant-anubias-barteri`) | Hardscape field: “Driftwood centerpiece with Anubias and Java Fern attached; gravel substrate.” | Lets the reader open the exact plant named in the scape. | HIGH |
| Low-Tech Nature Aquarium (same) | Java Fern (`java-fern` / `plant-java-fern`) | Same hardscape sentence names Java Fern. | Exact plant named in the record. | HIGH |
| Planted Community Aquarium (`planted-community-aquarium` / `BruaGKYCGDRQjkiQDnm0FV`) | Anubias barteri (same) | Hardscape field: “A single piece of driftwood with Anubias attached; sand path across the front.” | Exact plant named in the record. | HIGH |

No equipment proposals: no Inspiration record names a specific equipment document. “Waterfall feature” is a hardscape element, “no CO₂ injection” is an absence, and the reef record only says “LPS corals” without a species. No livestock proposals (not modelled; out of scope).

Uncertain / deferred inspiration rows:

| Record | Candidate | Decision |
|---|---|---|
| Classic Iwagumi / Small Iwagumi Nano / Mountain Valley Scape | “carpet plant” / “fine sand” | NEEDS EDITORIAL REVIEW — no genus/species named; visual guessing prohibited. |
| Amazon Biotope / Jungle Biotope | “floating plants”, “leaf litter” | NEEDS EDITORIAL REVIEW — no specific plant named. |
| Reef Nano | any plant/equipment | REJECT — no named organism/equipment and no reef article target. |
| All 10 records | equipment | REJECT — no record explicitly names a specific equipment item. |

### E. Entity body contextual links (4 proposals)

Bodies currently contain **0** internal Post links. These are the only natural anchors found; each points to an existing published Post and requires only a mark annotation, not a text rewrite.

| Source (type / name / `_id`) | Section / current text | Proposed anchor | Target Post (slug / `_id`) | Reader benefit | Confidence |
|---|---|---|---|---|---|
| invertebrate / Red Cherry Shrimp / `invertebrate-neocaridina-davidi` | `dietAndFeeding`: “grazes algae, **biofilm**, leftover fish food and shrimp food” | “biofilm” | What Is Biofilm and Why Do Shrimp Need It? (`what-is-biofilm-and-why-do-shrimp-need-it` / `fc24b982-08d4-487e-9c78-78d102fff2b1`) | Explains the food source the sentence names. | HIGH |
| invertebrate / Nerite Snail / `5oQB2MZ7gmZXjdwFqSs8fJ` | `waterParameters`: “pH should be above 7.0 with sufficient **minerals**” | “minerals” | GH and KH in Aquariums: What Is Water Hardness? (`gh-kh-aquarium-water-hardness` / `f8d9a1bd-648b-4356-8fbd-b1aed1c95496`) | Defines the hardness/mineral terms relevant to shell health. | MEDIUM |
| plant / Red Rotala / `7kdig6Bk6SZq4GZkXcVaBK` | `co2`: “Provide **consistent CO₂** rather than unstable fluctuations.” | “consistent CO₂” | Why Does a Planted Aquarium Need CO₂? (`why-does-a-planted-aquarium-need-co2` / `f98ff70b-ae9c-48d5-b138-355d1639bfd1`) | Explains why stability matters and when injection is useful. | HIGH |
| plant / Ludwigia Red / `1z8rQFHeojDMTUo2hXSWr0` | `substrate`: “Tropica recommends strong light, **CO2 injection** and a nutrient-rich substrate…” | “CO2 injection” | Why Does a Planted Aquarium Need CO₂? (same) | Gives context for the cited commercial recommendation. | MEDIUM |

---

## 8. Rejected / uncertain candidates summary

- **Coral articles:** rejected wholesale; no coral/reef/marine content exists in the post corpus.
- **Generic species links:** rejected unless the post explicitly names or covers the species (only Southern Platy and Panda Corydoras passed).
- **Generic equipment articles:** no new proposals; existing filter/checklist links already cover the defensible cases, and heater/air-pump articles do not exist.
- **Inspiration equipment:** rejected for all 10 records because no record names a specific equipment item.
- **Inspiration plants:** only the three explicit Anubias/Java Fern mentions pass; generic “floating plants” and “carpet plant” are marked NEEDS EDITORIAL REVIEW.
- **Reciprocal entity links:** rejected by policy even where one direction is populated.
- **Bulk body links:** rejected; only four natural anchors are proposed, and no body text was edited.

---

## 9. Code defects and minimal corrections

No code defect affects the authored relationships. All existing modules render valid data correctly; no correction is required for this phase.

Residual hardening (propose for WEB-03I, not changed here):

1. `RelationshipSection` / `CompatibilityList` filter on slug only; they do not explicitly reject draft IDs or require `publishedAt`. Current data is clean, but a future bad reference could render.
2. `app/inspiration/[slug]/page.tsx` builds `/plants/${slug}` and `/equipment/${slug}` without validating the dereferenced slug; currently 0 refs, so no visible bug.
3. Pre-existing breadcrumb icon-only home link lacks an accessible name.

No URLs, redirects, canonicals, robots, sitemap, metadata or category policy were changed.

---

## 10. Tests and checks

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | success |
| Full `npx vitest run` | **564 tests / 559 pass** |
| Test files | 45 total: 40 pass, 5 fail |
| Failures | Same 5 pre-existing tests: `compatibility.test.ts`, `spec10n-integration.test.ts`, `phase9-ux.test.ts` (2), `compare.test.ts`; plus the pre-existing `search.test.ts` suite-level failure |
| Delta vs WEB-03F baseline | **0 new tests, 0 new failures, 0 changed results** |

No new tests were added because this run made no code or validation-logic change. WEB-03C/D/E/F focused suites remain inside the full run and pass.

Runtime checks: 10 representative routes, 0 bad relationship hrefs, 0 duplicates, 0 undefined links, 0 page errors, 390 px no overflow (see §6).

---

## 11. Preservation of WEB-03C/D/E/F

- Article page remains at 3 relationship blocks (Related reading, Explore the database, Next steps).
- Tool pages still render Tool → Problem and Tool → Guide from WEB-03F; `/tools/water-change` re-checked with both modules and valid links.
- `/category/<slug>` connectivity, empty-category suppression, category chips, tool guides and relationship selectors are untouched.
- Worktree inventory is byte-identical to the WEB-03F end state (37 entries); HEAD remains `56d3bde`.

---

## 12. Side-effect boundary

The only Sanity mutations were the **38 approved rows**: 22 `relatedPosts` references, 11 `relatedProblems` references, 3 Inspiration `plants` references, and 2 Portable Text link annotations. No other document or field was changed; the post-write verifier compared every modified source against its pre-write snapshot and found all unmodified fields, block order, existing reference order and visible text unchanged.

No schema, taxonomy, entity-model or migration change. No article body text rewrite, publication, unpublishing, URL, redirect, canonical, robots, sitemap, metadata or category-policy change. No commit, push, merge, rebase, reset, clean, stash, deploy, Vercel/DNS/environment action or production release occurred. Root checkout was not modified; only the three report files were updated.

Reports updated:

- `report/AQUAMIND_WEB_03G_ENTITY_CONNECTIVITY.md` (this file)
- `report/AQUAMIND_WEB_03_CHECKPOINT.md` (WEB-03G → EDITORIAL APPROVAL REQUIRED)
- `report/AQUA_BLOG_CURRENT_STATE.md` (WEB-03G entry)

---

## 13. Deferred items and approval request

### Deferred

- Coral → Article coverage remains 0/48 until marine/reef care articles exist.
- Remaining article gaps not in the phase-1 manifest: 178 species, 51 invertebrate documents, 25 plant documents, 25 equipment documents, 10 coral documents (all 48).
- Remaining equipment → Problem gap: 37 of 46 documents still have no problem link after the applied batch (coverage is now 9/46).
- Inspiration equipment references: 0/10, no defensible candidates.
- Inspiration plant references still generic for Iwagumi/Amazon/Jungle records; requires editorial identification.
- Body links beyond the four proposals; no automatic injection.
- WEB-03H orphan detection and WEB-03I full QA (including the 3 hardening items in §9).

### Approval and application status

- **Applied:** 38 approved rows (see §14), all verified.
- **Skipped:** A1-06 — malformed target slug on `29185395-aafd-44b6-bb37-3f489d604a56`; no substitution, slug unchanged.
- **Not approved:** the 6 MEDIUM-confidence candidates (Babaulti cycling, Ghost biofilm, Snowball molting, Blue Tiger minerals, Nerite GH/KH body link, Ludwigia CO₂ body link).
- **No coral candidates:** 0/48 remains a content gap.

Remaining article gaps after this batch: 178 species, 47 invertebrate, 25 plant, 25 equipment, 48 coral. Equipment → Problem coverage is 9/46, leaving 37 documents without a problem link. Inspiration plants are 2/10; equipment remains 0/10. Body links: 2 applied, no further automatic injection.

---

## 14. Apply-approved-38 (2026-11-18)

The user excluded A1-06 from the batch and authorized applying the other 38 preflight-passing rows. A fresh read-only preflight was run immediately before writing: **38/38 PASS, 0 FAIL**. A1-06 remains **SKIPPED — MALFORMED TARGET SLUG** and was not substituted.

### 14.1 Candidate-by-candidate result

| Key | Source | Field | Target | Status |
|---|---|---|---|---|
| A1-01 | Red Cherry Shrimp | relatedPosts | How to Set Up a Neocaridina Shrimp Tank From Scratch | APPLIED / VERIFIED |
| A1-02 | Red Cherry Shrimp | relatedPosts | How to Cycle a Shrimp Tank Before Adding Shrimp | APPLIED / VERIFIED |
| A1-03 | Blue Diamond Shrimp | relatedPosts | How to Set Up a Neocaridina Shrimp Tank From Scratch | APPLIED / VERIFIED |
| A1-04 | Blue Diamond Shrimp | relatedPosts | Essential Minerals for Aquarium Shrimp: What They Need and Why | APPLIED / VERIFIED |
| A1-05 | Golden Back Yellow Shrimp | relatedPosts | How to Set Up a Neocaridina Shrimp Tank From Scratch | APPLIED / VERIFIED |
| A1-06 | Golden Back Yellow Shrimp | relatedPosts | The Neocaridina Shrimp Reproduction Cycle: Every Stage Explained | **SKIPPED — MALFORMED TARGET SLUG** |
| A1-07 | Crystal Red Shrimp | relatedPosts | Essential Minerals for Aquarium Shrimp: What They Need and Why | APPLIED / VERIFIED |
| A1-08 | Crystal Red Shrimp | relatedPosts | Why Do Shrimp Fail to Molt Successfully? Causes and What to Check | APPLIED / VERIFIED |
| A1-09 | Blue Bolt Shrimp | relatedPosts | Why Do Shrimp Fail to Molt Successfully? Causes and What to Check | APPLIED / VERIFIED |
| A1-10 | Taiwan Bee Shrimp | relatedPosts | Essential Minerals for Aquarium Shrimp: What They Need and Why | APPLIED / VERIFIED |
| A2-01 | Java Fern Narrow Leaf | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-02 | Java Fern Windelov | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-03 | Christmas Moss | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-04 | Flame Moss | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-05 | Cryptocoryne Parva | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-06 | Marimo Moss Ball | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-07 | Salvinia | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-08 | Bacopa caroliniana | relatedPosts | Low-Tech Aquarium: How to Grow Plants Without CO₂ | APPLIED / VERIFIED |
| A2-09 | Dwarf Baby Tears | relatedPosts | Why Does a Planted Aquarium Need CO₂? | APPLIED / VERIFIED |
| A2-10 | Rotala Wallichii | relatedPosts | Why Does a Planted Aquarium Need CO₂? | APPLIED / VERIFIED |
| A2-11 | Pogostemon stellatus | relatedPosts | Why Does a Planted Aquarium Need CO₂? | APPLIED / VERIFIED |
| A3-01 | Southern Platy | relatedPosts | The Easiest Aquarium Fish for Beginners | APPLIED / VERIFIED |
| A3-02 | Panda Corydoras | relatedPosts | The Easiest Aquarium Fish for Beginners | APPLIED / VERIFIED |
| C-01 | Canister Filter | relatedProblems | Filter Crash | APPLIED / VERIFIED |
| C-02 | Hang-On-Back Filter | relatedProblems | Filter Crash | APPLIED / VERIFIED |
| C-03 | Hang-On-Back Filter | relatedProblems | Low Filter Flow | APPLIED / VERIFIED |
| C-04 | Internal Filter | relatedProblems | Filter Crash | APPLIED / VERIFIED |
| C-05 | Internal Filter | relatedProblems | Low Filter Flow | APPLIED / VERIFIED |
| C-06 | Sponge Filter | relatedProblems | Filter Crash | APPLIED / VERIFIED |
| C-07 | Submersible Heater | relatedProblems | Temperature Shock | APPLIED / VERIFIED |
| C-08 | Digital Heater | relatedProblems | Temperature Shock | APPLIED / VERIFIED |
| C-09 | Air Pump | relatedProblems | Fish Gasping at Surface | APPLIED / VERIFIED |
| C-10 | Air Stone | relatedProblems | Fish Gasping at Surface | APPLIED / VERIFIED |
| C-11 | UV Sterilizer | relatedProblems | Dinoflagellates | APPLIED / VERIFIED |
| D-01 | Low-Tech Nature Aquarium | plants | Anubias barteri | APPLIED / VERIFIED |
| D-02 | Low-Tech Nature Aquarium | plants | Java Fern | APPLIED / VERIFIED |
| D-03 | Planted Community Aquarium | plants | Anubias barteri | APPLIED / VERIFIED |
| E-01 | Red Cherry Shrimp | knowledgeBody.dietAndFeeding | “biofilm” → what-is-biofilm-and-why-do-shrimp-need-it | APPLIED / VERIFIED |
| E-02 | Red Rotala | knowledgeBody.co2 | “consistent CO₂” → why-does-a-planted-aquarium-need-co2 | APPLIED / VERIFIED |

### 14.2 Mutation totals

| Field | Rows applied | Documents touched |
|---|---:|---:|
| `relatedPosts` | 22 | 19 |
| `relatedProblems` | 11 | 9 |
| `plants` (Inspiration) | 3 | 2 |
| `knowledgeBody.dietAndFeeding` link annotation | 1 | 1 |
| `knowledgeBody.co2` link annotation | 1 | 1 |
| **Total** | **38** | **31** |

32 source+field patch commits (Red Cherry Shrimp received separate `relatedPosts` and body patches). Existing references and their order were preserved; each new reference has a unique `_key`; each body annotation adds one `markDef` and one mark on the exact approved text only.

### 14.3 A1-06 — SKIPPED, not applied

| Item | Value |
|---|---|
| Source | `J1Tx0fWCuGNPno99A6iAOg` (Golden Back Yellow Shrimp) |
| Target `_id` | `29185395-aafd-44b6-bb37-3f489d604a56` |
| Expected slug | `neocaridina-shrimp-reproduction-cycle` |
| Actual slug | `Slug neocaridina-shrimp-reproduction-cycle` |
| Action | **SKIPPED — MALFORMED TARGET SLUG**; no target substitution; slug not changed |

The post remains published but is excluded from this batch. It requires a separate slug/content decision (outside this authorization).

### 14.4 Post-write verification

| Check | Result |
|---|---|
| All 38 approved references/annotations exist exactly once | **38/38 PASS** |
| No unapproved target added to any modified field | PASS |
| Existing references preserved in their original order | PASS |
| No duplicate or broken reference introduced | PASS |
| Targets still published with expected type/slug | PASS |
| Body anchor visible text unchanged | PASS — “biofilm” and “consistent CO₂” still display exactly as before, now linked to the approved posts |
| Unmodified fields and unmodified `knowledgeBody` sections | PASS — snapshot comparison found no other change |
| Runtime routes | 22 affected routes: **200**, expected links present, 0 bad hrefs, 0 relation duplicates, 0 page errors |
| Body anchors rendered | PASS on `/invertebrates/neocaridina-davidi` and `/plants/red-rotala` |
| Mobile 390 px | PASS — no horizontal overflow |

Post-write coverage:

| Relationship | Before | After |
|---|---:|---:|
| Invertebrate docs with an article | 3/56 | **9/56** |
| Plant docs with an article | 26/62 | **37/62** |
| Species docs with an article | 38/218 | **40/218** |
| Equipment docs with a problem | 3/46 | **9/46** |
| Inspiration docs with plants | 0/10 | **2/10** |
| Entity bodies with an internal Post link | 0/430 | **2/430** |
| Coral docs with an article | 0/48 | 0/48 (unchanged; corpus gap) |

### 14.5 Checks

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | success (clean `.next` rebuild to avoid stale Sanity fetch cache) |
| Full `npx vitest run` | **564 tests / 559 pass**; same 5 pre-existing failures + `search.test.ts` suite failure; no delta |
| Runtime affected-route inspection | 22/22 expected link sets present; 0 bad hrefs; 0 errors |

**Final status: PASS** — all 38 authorized rows applied and verified; A1-06 recorded as SKIPPED — MALFORMED TARGET SLUG, pending separate handling.
