# AQUAMIND — DATABASE TAXONOMY & SCHEMA REVIEW

**Phase:** Database Coverage Phase 1
**Date:** 2026-11-20
**Status:** PARTIAL — schema and published data audited; content-production workflow source unavailable.
**Mode:** read-only. No schema, Sanity data, code or content change.

---

## 1. Published inventory

| Family | Published | Drafts | Valid detail routes | Core-field complete | Core completeness |
|---|---:|---:|---:|---:|---:|
| Species / fish | 218 | 1 | 218 | 217 | 99.5% |
| Plants | 62 | 1 | 62 | 59 | 95.2% |
| Corals | 48 | 0 | 48 | 41 | 85.4% |
| Invertebrates | 56 | 4 | 56 | 50 | 89.3% |
| Equipment | 46 | 0 | 46 | 26 | 56.5% |
| Problems | 43 | 0 | 43 | 21 | 48.8% |
| Inspiration | 10 | 0 | 10 | 10 | 100% |
| Posts | 37 | 8 | 36 canonical (1 malformed slug) | — | — |
| Tools (Sanity docs) | 9 | 0 | 13 routes (incl. static) | — | — |
| Learning paths (`collection`) | 4 | 0 | 4 | — | — |
| Setup collections (generated) | 8 | 0 | 8 | — | — |
| Categories | 40 | 0 | 10 indexable (30 empty/noindex) | — | — |

Core-field definitions used for this table are in §3. Draft counts came from the raw published/draft dataset via read-only queries; drafts are excluded from all published coverage and search/index checks.

---

## 2. Actual schema field inventory

### Species (`sanity/schemaTypes/species.ts`)
Identity: name, scientificName, slug, family, origin, excerpt, localNames, aliases, group, parentSpecies, publishedAt.
Care: sizeCm, tankSizeMinL, tempMinC/Max, phMin/Max, ghMin/Max, diet, temperament, waterZone, schooling, difficulty, waterType, aquariumStyle, region, isPredator, reefCompatibility.
Compatibility: compatibleSpecies, compatiblePlants, compatibleInvertebrates, suitableEquipment, relatedProblems, incompatibleSpecies, predatorPrey, reefInteractionDetail.
Body/links: knowledgeBody, relatedPosts, mainImage, seo.

### Plant (`plant.ts`)
name, scientificName, slug, excerpt, seo, localNames, aliases, group, publishedAt, light, co2, growth, difficulty, placement, temp/ph, propagation, aquariumStyle, region, growthForm, redPlant, suitableEquipment, relatedProblems, relatedPosts, feedingMode, substrateType, fertilizationPlan, gh/kh, height/spread, flowTolerance, parMin/Max, knowledgeBody.

### Coral (`coral.ts`)
name, scientificName, slug, excerpt, seo, localNames, aliases, group, publishedAt, light, flow, difficulty, coralType, placement, aggression, reefCompatibility, reefSafetyMeaning, photosynthetic, suitableEquipment, relatedProblems, aquariumStyle, temp/tolerance, mainImage, relatedPosts, growthForm, par/flow, salinity, pH, dKH, Ca, Mg, NO3, PO4, feedingType, growthRate, spacing, aggressionTraits, coralNeighbors, care evidence/confidence, suitabilityConditions, growthRisk, knowledgeBody.

### Invertebrate (`invertebrate.ts`)
name, scientificName, slug, excerpt, localNames, aliases, parentSpecies, publishedAt, waterType, group, sizeCm, temp/ph, difficulty, diet, temperament, aquariumStyle, region, reefCompatibility, compatibleSpecies, suitableEquipment, relatedProblems, mainImage, relatedPosts, salinity/gh/kh, calcium/stability requirements, riskFlags, moltingType, minTankVolumeL, breedingDifficulty, maturityRequirement, biofilmRequirement, predatorPrey, knowledgeBody.

### Equipment (`equipment.ts`)
name, brand, model, slug, category, excerpt, publishedAt, flowRateLh, powerW, tankSizeMinL/Max, aquariumStyle, pros, cons, mainImage, relatedPosts, waterType, turnoverPerH, ratedCapacity, compatibleEquipment, relatedProblems, knowledgeBody.

### Problem (`problem.ts`)
title, slug, excerpt, publishedAt, category, waterType, symptoms, causes, whatToCheck, whatNotToDo, relatedPosts, relatedTools, howToDistinguish, immediateAction, treatment, recovery, prevention, monitoring, escalation, tags, affectedTypes, severity, timeSensitivity, whenToSeekHelp, claimConfidence, evidenceSources.

### Inspiration (`inspiration.ts`)
title, slug, excerpt, publishedAt, style, tankSizeL, difficulty, plants, hardscape, equipment, mainImage, relatedPosts.

---

## 3. Field completeness and core-profile definition

| Family | Core fields used | Complete / total |
|---|---|---:|
| Species | waterType, difficulty, sizeCm, tankSizeMinL, tempMin/Max, pH min/max, diet, temperament | 217/218 (99.5%) |
| Plant | difficulty, light, co2, growth, placement, temp min/max, pH min/max | 59/62 (95.2%) |
| Coral | coralType, difficulty, light, flow, placement, aggression, temp min/max | 41/48 (85.4%) |
| Invertebrate | waterType, group, difficulty, sizeCm, temp min/max, pH min/max, diet, temperament | 50/56 (89.3%) |
| Equipment | category, tankSizeMinL | 26/46 (56.5%) |
| Problem | category, waterType, symptoms, causes, whatToCheck, whatNotToDo | 21/43 (48.8%) |
| Inspiration | style, tankSizeL, difficulty | 10/10 (100%) |

### Sparse field counts

- Species: `ghMin/Max` 132/218; `origin` 131/218; `region` 180/218; `compatibleSpecies` **2/218**; `compatiblePlants` 107; `compatibleInvertebrates` 100; `suitableEquipment` 131; `relatedProblems` 131; `relatedPosts` 40; `parentSpecies` 3; `incompatibleSpecies` 2; `communitySuitability` **0/218**; `reefCompatibility` 34/218.
- Plants: `region` **0/62**; `relatedPosts` 37/62; `suitableEquipment` 52; `relatedProblems` 52; `growth`/`placement`/temp/pH 59/62.
- Corals: `relatedPosts` **0/48**; `suitableEquipment` 36/48; `relatedProblems` 36/48; `flow` 43/48; `placement` 43/48; `aggression` 41/48.
- Invertebrates: `region` **0/56**; `relatedPosts` 9/56; `suitableEquipment` 3/56; `compatibleSpecies` 1/56; `reefCompatibility` 27/56; size/temp/pH/diet/temperament 50/56.
- Equipment: `waterType` **0/46**; `brand` **0/46**; `flowRateLh` 6/46; `powerW` 24/46; `tankSizeMinL` 26/46; `compatibleEquipment` 1/46; `relatedProblems` 9/46 (after WEB-03G); `relatedPosts` 21/46; `pros`/`cons` 37/46.
- Problems: `waterType` 21/43; `affectedTypes` **0/43**; `severity` **0/43**; `timeSensitivity` **0/43**; `tags` **0/43**; `immediateAction`/`treatment`/`recovery`/`prevention`/`monitoring`/`escalation`/`whenToSeekHelp`/`claimConfidence`/`evidenceSources` **0/43**; symptoms/causes/whatToCheck/whatNotToDo 43/43.
- Inspiration: `plants` 2/10; `equipment` **0/10**; `relatedPosts` 9/10.

---

## 4. Taxonomy map and conflicts

### 4.1 Observed values

| Dimension | Values (published counts) | Assessment |
|---|---|---|
| Species waterType | freshwater 162, saltwater 54, brackish 2 | GOOD |
| Species difficulty | Intermediate 109, Beginner 81, Advanced 25, Expert 3 | GOOD |
| Species temperament | Peaceful 128, Semi-aggressive 58, Aggressive 32 | GOOD |
| Species diet | Omnivore 99, Carnivore 92, Herbivore 23, Micropredator 4 | GOOD |
| Species aquariumStyle | 17 labels incl. Community 122, Betta/Nano 68, Predator 45, Mixed Reef 39, Shrimp 37, Planted 12, FOWLR 5, Brackish 2, two “Anemone/Clownfish” spellings | **INCONSISTENT** — style/system mixed, duplicate labels |
| Species region | 10 broad regions; no Vietnam; 38 missing | **PARTIAL** |
| Coral type | lps 22, soft 11, sps 11, nps 4 | GOOD (lowercase storage, uppercase UI) |
| Coral light | 6 values incl. None 4 | GOOD but 6-label scale |
| Coral flow | 5 values, 5 missing | GOOD/PARTIAL |
| Plant light / CO₂ | 5 each; CO₂ None 27 | GOOD |
| Plant placement | 6 values, 3 missing | GOOD/PARTIAL |
| Invertebrate group | shrimp 25, snail 12, crab 6, starfish 4, anemone 4, other 2, urchin 2, worm 1 | GOOD |
| Invertebrate waterType | freshwater 28, saltwater 27, brackish 1 | GOOD |
| Equipment category | Other 17, Test Kit 7, Pump 5, Light 4, CO₂ System 4, Filter 4, Substrate 3, Heater 2 | GOOD |
| Equipment waterType | **0/46** | **MISSING** |
| Equipment brand | **0/46** | **MISSING** |
| Problem category | fish 16, algae 13, water 8, equipment 4, plants 2 | **INCONSISTENT** — legacy water/plants (10) vs new water_quality/plant vocabulary |
| Problem waterType | 21/43; freshwater 10, both 9, saltwater 2 | PARTIAL |
| Problem severity / time / affected / tags | 0/43 each | **MISSING** |
| Inspiration style | 7 labels, matches style pages | GOOD |

### 4.2 Concrete conflicts

1. **Legacy problem categories:** `water` and `plants` remain stored on 10 records while the schema’s preferred values are `water_quality` and `plant`. UI normalization masks this, but stored taxonomy is inconsistent and cannot be used cleanly for filters or search facets.
2. **Species style vocabulary mixes systems and styles:** “Community”, “Betta / Nano”, “Predator”, “Mixed Reef”, “Shrimp”, “Planted”, “Fish Only”, “FOWLR”, “African Cichlid”, “Pond / Outdoor”, “Brackish”, plus two spellings of “Anemone/Clownfish”. A single multi-select field carries style, system and species-group concepts.
3. **`isPredator` vs style:** 68 species have `isPredator=true`, while only 45 have `aquariumStyle=Predator` and 6 `Marine Predator`. Neither field alone is a complete predator discovery filter.
4. **No native-region taxonomy:** 5 species mention Vietnam in `origin`, but `region` has no Vietnam value; `region` filters exist for species yet no record has `region=Vietnam`.
5. **Region filters with empty data:** plant and invertebrate filters expose `region`, but `region` is 0/62 and 0/56 populated.
6. **Equipment suitability gap:** `waterType` and `brand` are entirely empty; 20/46 lack tank size and 40/46 lack flow rate, making equipment filters/suitability incomplete.
7. **Problem triage gap:** severity, time sensitivity, affected types, tags and every action/treatment field are empty, so the problem triage UI can only show “urgency not yet classified” and symptoms/causes/checks.
8. **Coral article gap:** 0/48 `relatedPosts`; the coral family has no editorial onward path.
9. **Inspiration equipment gap:** 0/10 equipment references and only 2/10 plant references.
10. **Compatibility sparsity:** species `compatibleSpecies` 2/218 and `incompatibleSpecies` 2/218; compatibility is not a reliable discovery dimension at family scale.

---

## 5. Schema sufficiency

**No schema change is required for the first implementation batch.** Existing fields can represent the intended concepts:

- Native/local coverage: `region`, `origin`, `localNames`, `aliases`.
- Predator/system coverage: `isPredator`, `aquariumStyle`, `communitySuitability` (currently empty).
- Problem triage: existing severity/timeSensitivity/affectedTypes/tags/action fields.
- Equipment suitability: existing waterType/brand/tankSize/flow/power.
- Coral caveats: existing `reefCompatibility`, `reefSafetyMeaning`, `suitabilityConditions`, `growthRisk`, evidence fields.
- Setup/system discovery: existing generated collections and style pages; FOWLR is a collection/content gap, not a schema gap.
- Search coverage: `problem`, `inspiration` and collection documents already exist; search indexing/type selection is code, not schema.

### Candidate schema changes — none approved

No new field is justified yet. The gaps are predominantly **missing data, missing UI filters, or editorial work**. If Phase 2 proves a native-range facet cannot be served by `region`/`origin`, a controlled `nativeRange` field could be proposed later, but that requires a separate schema decision and migration plan.

### Data/UI proposals (not schema)

1. Normalize problem categories to `water_quality`/`plant` (data backfill) or formally retain legacy aliases with a mapping test.
2. Populate problem triage/action fields with evidence-backed content; do not infer safety claims.
3. Populate equipment `waterType`, `brand`, tank range, flow/power from verified sources.
4. Decide a single predator discovery source: `isPredator` filter, `aquariumStyle` normalization, or both with documented semantics.
5. Add a controlled region vocabulary/alias map that includes Vietnam/Mekong; populate species/plant/invertebrate region.
6. Normalize `aquariumStyle` labels (spelling and concept boundaries).
7. Add coral article links only when coral-specific articles exist.
8. Extend search indexing/type filters to problems, inspiration and setup collections after an approved Phase 2 code change.

---

## 6. Environment / system coverage snapshot

| System | Evidence | Status |
|---|---|---|
| Freshwater community | 162 freshwater species; Community style 122; beginner collection | GOOD |
| Planted / low-tech | 62 plants; 27 CO₂=None; low-tech collection; 15 low-tech filter result | GOOD |
| Shrimp | 25 shrimp records; 19 freshwater shrimp result; shrimp collection | GOOD |
| Predator | 68 `isPredator`; 45 Predator style; no predator collection | PARTIAL |
| FOWLR | 5 species style FOWLR; no published FOWLR collection (`fowlr` unpublished) | THIN |
| Reef / mixed reef | 48 corals; 54 saltwater fish; beginner reef collection; no marine hub | PARTIAL |
| Soft / LPS / SPS | 11 soft, 22 LPS, 11 SPS, 4 NPS; 22 LPS / 11 SPS filter results | GOOD for records, THIN for articles |
| Nano marine | Nano marine collection; 18 species links | PARTIAL |
| Brackish | 2 species, 1 invertebrate; no collection/hub | THIN |
| Native Vietnam | 5 origin mentions; no region value; search 0; 16/17 workbook topics unmapped | MISSING/THIN |
| Paludarium | style page + inspiration; no setup collection; workbook sheet out-of-scope | PARTIAL/OUT_OF_SCOPE |
| Pond / outdoor | 3 species style; workbook out-of-scope | OUT_OF_SCOPE |

---

## 7. Verdict

The schema is broad and sufficient for Phase 2. The main taxonomy problem is **not missing fields**; it is inconsistent stored vocabulary and empty high-value fields. The next phase should prioritize data completion, filters/search, and a controlled native-region vocabulary before proposing any schema expansion.
