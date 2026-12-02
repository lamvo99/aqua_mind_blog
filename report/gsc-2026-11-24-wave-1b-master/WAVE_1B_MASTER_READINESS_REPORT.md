# WAVE 1B MASTER READINESS REPORT
## Specialist Evidence Resolution, Final URL Decisions & Content Migration Readiness

**Task ID:** AQUA-GSC-W1B-MASTER-2026-11-24  
**Date:** 2026-11-24 / 2026-11-25 (fresh checks and external research)  
**Mode:** Read-only research, decision resolution and implementation-readiness planning  
**Status:** **PARTIAL** — the plan is complete; several factual decisions require qualified human specialist or editorial approval  
**Production changes:** **None**

---

## 1. Executive summary

Wave 1B reopened the prior 11-group / 22-URL package and resolved as much uncertainty as reliable evidence permits.

- **11 groups / 22 unique candidate URLs** were revalidated. **0** production, Sanity or inbound changes were found since the prior package; the 589-URL sitemap still contains **0** query URLs.
- **All 12 prior specialist-review items** have an explicit disposition:
  - **3** `RESOLVED_WITH_AUTHORITATIVE_EVIDENCE`
  - **4** `PARTIALLY_RESOLVED`
  - **1** `HUMAN_SPECIALIST_APPROVAL_REQUIRED`
  - **3** `EDITORIAL_DECISION_REQUIRED`
  - **1** `INSUFFICIENT_EVIDENCE`
- **6 groups** are `APPROVE_MERGE_AND_301`: W1-02, W1-03, W1-04, W1-05, W1-09, W1-10.
- **5 groups** are `APPROVE_MERGE_AFTER_CONTENT_REVIEW`: W1-01, W1-06, W1-07, W1-08, W1-11.
- **No group** is `APPROVE_KEEP_BOTH_DISTINCT`; the pairs remain same-entity/synonym/trade-form/morph collisions rather than distinct intents.
- **W1-11 is reversed from the prior package:** the accepted-name URL `/invertebrates/vittina-natalensis` is now the proposed primary, not the synonym `/invertebrates/neritina-natalensis`. The 5-link difference (16 vs 21) is quantified and outweighed by taxonomic clarity and long-term URL correctness; the 21 existing links must be updated.
- The **single consolidated implementation blueprint is complete as a plan but not fully executable**: six groups can proceed after standard content/metadata work; five are gated by veterinary, fish-care, snail-care or editorial decisions.

The task is **PARTIAL** because no qualified aquatic veterinarian, fish-care specialist, reef specialist or malacologist actually reviewed the pages. Internet sources are cited evidence; they are not a specialist sign-off.

---

## 2. Prior-vs-current reconciliation

| Check | Prior Wave 1 | Wave 1B current | Change |
|---|---|---|---|
| Production check | `2026-11-24T11:01:22.070Z` | `2026-11-24T16:57:18.417Z` | Fresh check |
| Sanity query | prior package | `2026-11-24T16:57:23.633Z` | Fresh read-only query |
| Sitemap | 589 URLs, 0 query | **589 URLs, 0 query** | None |
| Candidate URLs | 22 | **22** | None |
| HTTP 200 / self-canonical / indexable / in sitemap | 22 / 22 | **22 / 22** | None |
| Production field changes | — | **0** | None |
| Sanity document changes | — | **0** | None |
| Inbound-count changes | — | **0** | None |

Full machine-readable comparison: `evidence/prior-vs-current-reconciliation.json`; fresh technical state: `evidence/current-production-verification.json` and `.csv`.

No candidate has already been altered, redirected, noindexed or removed.

---

## 3. Final decisions

| Group | Prior primary | Final state | Final primary | Secondary / action | Confidence | Decision owner |
|---|---|---|---|---|---|---|
| W1-01 Ich | `/problems/white-spot-disease` | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `/problems/white-spot-disease` | `/problems/ich-white-spot-disease` → 301 | HIGH | Editorial + aquatic vet |
| W1-02 Stylophora | `/corals/stylophora-pistillata` | `APPROVE_MERGE_AND_301` | `/corals/stylophora-pistillata` | `/corals/stylophora-pistillata-catspaw` → 301 | HIGH | Editorial |
| W1-03 Caulastrea | `/corals/candy-cane-coral` | `APPROVE_MERGE_AND_301` | `/corals/candy-cane-coral` | `/corals/caulastrea-furcata` → 301 | HIGH | Taxonomy + editorial |
| W1-04 Favia | `/corals/honeycomb-brain-coral` | `APPROVE_MERGE_AND_301` | `/corals/honeycomb-brain-coral` | `/corals/favia-favus` → 301 | HIGH | Taxonomy + editorial |
| W1-05 Pocillopora | `/corals/cauliflower-coral` | `APPROVE_MERGE_AND_301` | `/corals/cauliflower-coral` | `/corals/pocillopora` → 301 | HIGH | Editorial |
| W1-06 Molly | `/species/poecilia-sphenops-molly` | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `/species/poecilia-sphenops-molly` | `/species/poecilia-sphenops` → 301 | MEDIUM | Fish-care specialist + editorial |
| W1-07 Hatchetfish | `/species/gasteropelecus-sternicla` | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `/species/gasteropelecus-sternicla` | `/species/gasteropelecus-sternicla-hatchetfish` → 301 | MEDIUM | Fish-care specialist + editorial |
| W1-08 Angelfish | `/species/pterophyllum-scalare` | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `/species/pterophyllum-scalare` | `/species/pterophyllum-scalare-marble` → 301 | MEDIUM | Fish-care specialist + editorial |
| W1-09 Aquasoil | `/equipment/aquarium-soil-substrate` | `APPROVE_MERGE_AND_301` | `/equipment/aquarium-soil-substrate` | `/equipment/aquasoil-substrate` → 301 | HIGH | Product editor |
| W1-10 Cherry Shrimp | `/invertebrates/neocaridina-davidi` | `APPROVE_MERGE_AND_301` | `/invertebrates/neocaridina-davidi` | `/invertebrates/neocaridina-davidi-cherry` → 301 | HIGH | Editorial |
| W1-11 Nerite | `/invertebrates/neritina-natalensis` | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | **`/invertebrates/vittina-natalensis`** | **`/invertebrates/neritina-natalensis` → 301** | MEDIUM | Snail-care reviewer + editorial |

### 3.1 W1-11 — why the prior choice was reversed

The prior package chose `/invertebrates/neritina-natalensis` because it had 21 exact inbound links vs 16 and a broader “Nerite Snail” title. Wave 1B re-evaluated that trade-off:

- **Taxonomy:** WoRMS and GBIF both treat `Neritina natalensis` as an unaccepted synonym of **`Vittina natalensis`**. A permanent redirect from an accepted-name URL to a synonym URL is the wrong long-term canonical signal.
- **Page scope:** the generic page describes **one species** (zebra/tiger/olive patterns, brackish reproduction, IUCN status), not a genus guide. It does not need a separate genus-level URL.
- **Link equity:** the difference is **5 exact inbound links** (21 vs 16), not 50. Both pages are in the same sitemap and have similar crawl status. The 21 links to the synonym can be updated directly; the 301 is the fallback.
- **Intent preservation:** the accepted-name page can carry the generic title/H1 **“Nerite Snail (Vittina natalensis)”**, aliases “Nerite Snail”, “Zebra Nerite”, “Tiger Nerite”, and the retained generic patterns/brackish content. The broad query intent is preserved without keeping a synonym canonical.
- **Risk:** the synonym URL loses 5 links; the accepted-name URL gains them. This is a bounded, quantifiable trade-off, not an unbounded SEO loss.

**Final:** primary `/invertebrates/vittina-natalensis`; secondary `/invertebrates/neritina-natalensis` → 301. Confidence **MEDIUM** because the temp/GH care values remain unresolved and the title/URL change needs editorial approval.

---

## 4. The 12 specialist-review items and dispositions

| Queue item | Group | Question (short) | Status | Human review | Blocks redirect? |
|---|---|---|---|---|---|
| SR-01 | W1-01 | Freshwater vs marine scope; `waterType="both"` conflict | `RESOLVED_WITH_AUTHORITATIVE_EVIDENCE` | No (scope) | No |
| SR-02 | W1-01 | Treatment/medication/dose/temperature/escalation | `HUMAN_SPECIALIST_APPROVAL_REQUIRED` | **Yes — aquatic vet** | No (treatment content blocked) |
| SR-03 | W1-02..05 | Meaning of `reefCompatibility=true` / reef-safe claim | `EDITORIAL_DECISION_REQUIRED` | No; optional reef specialist | No |
| SR-04 | W1-06 | Molly size/tank/temp/GH conflicts | `PARTIALLY_RESOLVED` | **Yes — fish care** | Yes |
| SR-05 | W1-07 | Hatchetfish tank/temp/GH/size | `PARTIALLY_RESOLVED` | **Yes — fish care** | Yes |
| SR-06 | W1-08 | Angelfish difficulty/temperament/tank/temp/GH | `PARTIALLY_RESOLVED` | **Yes — fish care** | Yes |
| SR-07 | W1-08 | Marble morph-page policy | `EDITORIAL_DECISION_REQUIRED` | No (editorial) | No for merge-with-section |
| SR-08 | W1-09 | Is “Aquasoil” generic, product class or brand-specific? | `RESOLVED_WITH_AUTHORITATIVE_EVIDENCE` | No; product editor confirms | No |
| SR-09 | W1-10 | Cherry Shrimp trade-form policy/aliases | `EDITORIAL_DECISION_REQUIRED` | No (editorial) | No |
| SR-10 | W1-11 | Vittina/Neritina taxonomy, URL, temp/GH, IUCN | `PARTIALLY_RESOLVED` | **Yes — snail care + editorial** | Yes |
| SR-11 | W1-03/04 | Caulastrea→Caulastraea; Favia→Dipsastraea | `RESOLVED_WITH_AUTHORITATIVE_EVIDENCE` | No; taxonomy editor | No |
| SR-12 | ALL | Search-demand validation | `INSUFFICIENT_EVIDENCE` | No | No |

Counts: **3 resolved**, **4 partially resolved**, **1 human specialist required**, **3 editorial decisions**, **1 insufficient evidence**.

### 4.1 SR-01 — Ich scope (resolved)

Merck Veterinary Manual and UF/IFAS FA006 both state that **Ichthyophthirius multifiliis** is a freshwater parasite and that **Cryptocaryon irritans** is the similar marine parasite. The richer AquaMind page already names both. The legacy page has no `waterType`.

**Recommended answer:** scope the page as **freshwater I. multifiliis**, add a **separate marine Cryptocaryon differential note**, set `waterType=freshwater`, and do not combine treatment protocols. Claim map: `CLM-01`, `CLM-02`, `CLM-03`.

### 4.2 SR-02 — Ich treatment (human specialist required)

Merck and UF/IFAS describe treatment categories (e.g., copper sulfate, formalin, salinity, repeated timing), but this is general guidance, not a review of the AquaMind page. No qualified aquatic veterinarian reviewed the page. The task forbids inventing dose, concentration, duration, temperature protocol or escalation.

**Recommended answer:** **do not publish treatment/dose/duration/temperature protocol.** Retain non-treatment sections; add only a neutral “seek aquatic veterinary advice” statement; obtain aquatic veterinarian review before any treatment content. Claim map: `CLM-04`, `CLM-05`.

### 4.3 SR-03 — Reef compatibility flag (editorial)

All four coral pairs store `reefCompatibility=true` with **empty `reefSafetyMeaning`**. Production renders a “Legacy flag” note. There is no defined semantic meaning; no external source can retroactively define the site field.

**Recommended answer:** treat as **neutral/unknown**; do not render an unqualified “reef safe” claim. In a future approved change, add a `reefSafetyMeaning` definition or remove the claim. Do not edit now. Claim map: `CLM-06`.

### 4.4 SR-04 — Molly values (partially resolved)

- FishBase: max **7.5 cm SL**, common 4.0 cm TL; pH 7.5–8.2; dH 11–30; temp 18–28 °C; minimum aquarium **length 60 cm** (not 60 L).
- Seriously Fish: max **80 mm SL**; **90×30 cm (~81 L)**; temp **21–28 °C**; pH 7.0–8.5; GH **15–30**.

**Recommended answer:** use **81 L, 21–28 °C, pH 7.0–8.5, GH 15–30**. Adult size: record **12 cm only with an explicit TL basis** and a note “7.5–8 cm SL per FishBase/Seriously Fish”; otherwise record 8 cm SL. Do **not** keep 10 cm/60 L/22 °C/GH blank as verified. Claim map: `CLM-07`, `CLM-08`, `CLM-09`.

### 4.5 SR-05 — Hatchetfish values (partially resolved)

- Seriously Fish: **40 mm SL**, **120×30 cm (~108 L)**, temp **20–28 °C**, pH 5.0–7.5, GH **1–12**.
- BMLEH: **80 cm tank**, **23–29 °C**, cover required, schooling.
- Fishipedia: **~100 L**, 23–27 °C, pH 6.8–7.2, 4 cm average/6 cm max.
- FishLore: 20 gal, 23–27 °C, GH 4–15.

**Recommended answer:** use **80 L minimum**, with a note that Seriously Fish recommends **120×30 cm (~108 L)**; temp **23–28 °C**; pH **5.0–7.5**; GH **1–12**; group **6+**; tight lid. Adult size: **4 cm SL** per Seriously Fish; **6.5 cm TL** is plausible but needs a basis note and reviewer confirmation. Claim map: `CLM-10`, `CLM-11`, `CLM-12`, `CLM-13`.

### 4.6 SR-06 — Angelfish values (partially resolved)

- Seriously Fish: **150 mm SL**, **100×40 cm (~200 L)**, temp **24–30 °C**, pH 6.0–7.4, GH **0–15**.
- Practical Fishkeeping: **120×40×50 cm**, 24–30 °C, pH 6–7.5, GH 0–15; aggressive when breeding.
- Tetra: 24–30 °C, pH 6.0–7.5, GH 5–19.

**Recommended answer:** use **200 L (100×40×50 cm) for a group**, with **120×40×50 cm** as a practical minimum; temp **24–30 °C**; GH **2–15**; temperament **“Peaceful; semi-aggressive when breeding”**; difficulty is editorial — **Intermediate** recommended for a large territorial cichlid. Claim map: `CLM-14`, `CLM-15`, `CLM-16`.

### 4.7 SR-07 — Marble morph policy (editorial)

Marble is a colour morph of `Pterophyllum scalare`; both pages are full 900+ word care guides with conflicting values. The Marble page has unique appearance and predator/prey content; the species page has species-level relations and posts.

**Recommended answer:** **merge Marble into the Angelfish species page as a short, scoped “Marble variant” section** (appearance, selection, morph-specific caveats). Do not keep a second full care guide. If a separate morph page is later desired, it must be short, identification-focused and must not duplicate species care. Claim map: `CLM-17`.

### 4.8 SR-08 — Aquasoil identity (resolved for the current record)

The Sanity record has **no brand or model** and describes a generic active substrate. ADA markets “Aqua Soil” as a brand product line (Amazonia), and Tropica markets “Aquarium Soil” as an active substrate. The current page uses the generic/trade label, not a specific brand/model.

**Recommended answer:** treat the current record as a **generic active-soil category label**, not a product-specific page. Merge into Aquarium Soil Substrate; preserve “aquasoil”/“Aqua Soil” as an alias and the high-tech framing; do not create brand-specific claims. Claim map: `CLM-18`, `CLM-19`, `CLM-20`.

### 4.9 SR-09 — Cherry Shrimp trade-form policy (editorial)

The trade-form Sanity excerpt explicitly says it is the same species as Red Cherry Shrimp and **“not a separate species.”** GBIF accepts `Neocaridina davidi`. The trade form has **32** exact inbound links vs **22** for Red Cherry.

**Recommended answer:** merge the trade form into Red Cherry; preserve “Cherry Shrimp”, “Red Cherry Shrimp” and trade-name continuity as aliases/source history; update the 32 inbound links; **no standalone colour-morph page**. Claim map: `CLM-21`, `CLM-22`.

### 4.10 SR-10 — Nerite taxonomy, URL and care (partially resolved)

- WoRMS: `Neritina natalensis` is **unaccepted**; `Vittina natalensis` is accepted (AphiaID 1353177; synonym 818788).
- GBIF: `Vittina natalensis` accepted (10152671); `Neritina` synonym.
- IUCN: `Neritina natalensis` assessed **Near Threatened** in **2010** (last assessed 2009; “Needs updating”).
- Scope: the generic “Nerite Snail” page describes **one species**, not a genus guide.
- Links: **21** exact inbound for the synonym page vs **16** for the accepted-name page.
- Care: temp **20 vs 22 °C**, GH **6–20**; no authoritative husbandry source was found in this review. Wikipedia’s 22–26 °C is not a specialist review.

**Recommended answer:** primary **`/invertebrates/vittina-natalensis`**; redirect `/invertebrates/neritina-natalensis`; preserve “Nerite Snail”, “Zebra Nerite”, “Tiger Nerite” aliases; set title/H1 “Nerite Snail (Vittina natalensis)”; retain generic patterns/brackish/IUCN details with the 2010/needs-updating caveat; **hold temp/GH for snail-care review**. Claim map: `CLM-23`–`CLM-26`.

### 4.11 SR-11 — Taxonomy corrections (resolved)

- WoRMS: `Caulastrea furcata` is an **incorrect subsequent spelling**; accepted **`Caulastraea furcata`** (AphiaID 289577).
- WoRMS: `Favia favus` is a **superseded combination**; accepted **`Dipsastraea favus`** (AphiaID 718748).

**Recommended answer:** correct `scientificName`; keep `Caulastrea furcata` and `Favia favus` as aliases for search continuity. This is metadata correction, not a care-value change. Claim map: `CLM-27`, `CLM-28`.

### 4.12 SR-12 — Search demand (insufficient evidence)

No GSC query, impression, click or URL Inspection data is available. `lastCrawl=1970-01-01` is a sentinel. **Do not claim demand.** URL choices are structural/editorial. Claim map: `CLM-29`.

---

## 5. Entity, taxonomy and factual findings

| Group | Identity finding | Taxonomy status | Factual status |
|---|---|---|---|
| W1-01 | Same freshwater disease; marine Cryptocaryon is a separate differential | N/A (disease identity) resolved | Scope resolved; treatment unverified |
| W1-02 | Same species `Stylophora pistillata`; Cat’s Paw is a common name | Accepted (WoRMS 206982) | Care values align |
| W1-03 | Same species; `Caulastrea` is a misspelling | Accepted `Caulastraea furcata` (WoRMS 289577) | Care values align |
| W1-04 | Same species; `Favia favus` is superseded | Accepted `Dipsastraea favus` (WoRMS 718748) | Care values align; waterType saltwater |
| W1-05 | Same species `Pocillopora damicornis`; Cauliflower is a common name | Accepted (WoRMS 206953) | Care values align |
| W1-06 | Same species `Poecilia sphenops`; short-finned is a form | Accepted (GBIF 5203748) | 81 L/21–28/GH15–30 supported; size basis unresolved |
| W1-07 | Same species `Gasteropelecus sternicla`; Hatchetfish/Silver are common names | Accepted (GBIF 2355737) | Tank/size/temp/GH source disagreement |
| W1-08 | Same species `Pterophyllum scalare`; Marble is a colour morph | Accepted (GBIF 5208518) | 200 L/24–30/GH up to 15 supported; difficulty/temperament editorial |
| W1-09 | Generic active-soil category; no brand/model | N/A; generic label resolved | No care conflict; both thin |
| W1-10 | Same species `Neocaridina davidi`; trade form is not separate | Accepted (GBIF 11689892) | No care conflict |
| W1-11 | Same species; `Neritina` is a synonym; generic page is one species | Accepted `Vittina natalensis` (WoRMS/GBIF) | Temp/GH unresolved; IUCN 2010 NT needs updating |

**Taxonomy citations:** WoRMS taxon URLs and GBIF usage keys are in `evidence/specialist-source-register.csv`. **Claim-to-source mapping:** `evidence/claim-evidence-map.csv`.

---

## 6. Current technical state

All 22 candidate URLs were freshly checked:

- **HTTP 200** at the requested URL.
- **Final URL = requested URL**; no redirect chain.
- **Self-canonical**.
- **`index, follow`**; no `X-Robots-Tag`.
- **In the 589-URL sitemap**; **0** query URLs.
- No candidate has already been altered.

| Group | Primary inbound | Secondary inbound |
|---|---:|---:|
| W1-01 | 61 | 1 |
| W1-02 | 1 | 1 |
| W1-03 | 2 | 2 |
| W1-04 | 2 | 2 |
| W1-05 | 1 | 1 |
| W1-06 | 1 | 1 |
| W1-07 | 1 | 1 |
| W1-08 | 2 | 1 |
| W1-09 | 89 | 1 |
| W1-10 | 22 | 32 |
| W1-11 | **16 (Vittina)** | **21 (Neritina)** |

These are current values, not historical. The full source lists and anchors are in `evidence/current-internal-link-impact.json`.

---

## 7. Content migration summary

`content-migration-map.csv` contains **70 section/element rows** across all 11 groups. The future merged page is a coherent single page role, not a concatenation.

| Action | Rows |
|---|---:|
| `KEEP_PRIMARY` | 18 |
| `MIGRATE_SECONDARY_TO_PRIMARY` | 12 |
| `HOLD_FOR_FACT_CHECK` | 12 |
| `REMOVE_DUPLICATE` | 9 |
| `KEEP_AS_ALIAS_OR_METADATA` | 9 |
| `MERGE_AND_REWRITE` | 6 |
| `NOT_APPLICABLE` | 3 |
| `DO_NOT_PUBLISH_UNVERIFIED` | 1 |

Key preservation requirements:

- **W1-01:** freshwater/marine distinction, richer symptoms/causes/what-to-check/what-not-to-do, legacy “Recommended” section, related water-change post. Treatment is `DO_NOT_PUBLISH_UNVERIFIED`.
- **W1-02:** Cat’s Paw alias, rounded-tip appearance and color forms.
- **W1-03:** Trumpet alias, trumpet-polyp/night-feeding/color forms.
- **W1-04:** Favia Brain alias, honeycomb pattern/night-feeding/color forms, saltwater waterType.
- **W1-05:** Pocillopora alias and the cautiously worded hardiness/beginner-SPS note.
- **W1-06:** Molly head term, all useful short-finned sections/relations, after care-value review.
- **W1-07:** surface-dwelling behavior, jumping and tight-lid requirement.
- **W1-08:** Marble color pattern and predator/prey content, as a scoped section.
- **W1-09:** Aquasoil alias, high-tech context, pros/cons, tank range and examples.
- **W1-10:** Cherry Shrimp alias/trade-name continuity, source history, useful related posts.
- **W1-11:** generic Nerite scope/patterns/brackish reproduction, accepted-name metadata, GH/calcium/escape/shell-pattern details, with temp/GH held.

`blocks_migration` is `YES`/`PARTIAL` on the rows whose factual dependency is unresolved (treatment, Molly size, Hatchetfish values, Angelfish values, Nerite temp/GH).

---

## 8. Sanity field-change summary

`sanity-field-change-proposal.csv` contains **43 field-level proposals**.

| Category | Rows |
|---|---:|
| `FACTUAL` | 16 |
| `SEO` | 12 |
| `EDITORIAL` | 10 |
| `TAXONOMY` | 3 |
| `CONTENT_METADATA` | 2 |

Key proposals:

- **W1-01:** `waterType` null → `freshwater`; title → “Ich (White Spot Disease)”; richer excerpt; `reviewStatus` → `IN_REVIEW`.
- **W1-02/03/04/05:** add aliases; define `reefSafetyMeaning` as neutral/legacy; correct `scientificName` for Caulastraea and Dipsastraea; set Favia waterType to saltwater.
- **W1-06:** `sizeCm` 10 → 12 with explicit TL basis; `tankSizeMinL` 60 → 81; `tempMinC` 22 → 21; `ghMin` null → 15; `ghMax` null → 30; alias “Short-finned Molly”.
- **W1-07:** `tempMinC` 24 → 23; `ghMin` 4 → 1; keep tank 80 L and add 120×30 cm preference; size basis note.
- **W1-08:** `tankSizeMinL` 120 → 200; `ghMax` 12 → 15; difficulty/temperament retained with editorial notes; no second full morph guide.
- **W1-09:** aliases “Aquasoil”/“Aqua Soil”; expand excerpt/selection guidance; no brand claim.
- **W1-10:** add trade-form alias; review state; no standalone morph page.
- **W1-11:** name → “Nerite Snail”; keep `scientificName` Vittina; aliases; **hold** temp 20/22 and GH 6–20 for snail-care review.

No Sanity writes were made.

---

## 9. Internal-link and redirect impact

`redirect-internal-link-plan.csv` contains **22 rows**: 11 `SELF_CANONICAL_KEEP` and 11 `301_REDIRECT_PROPOSAL`.

| Group | Secondary inbound | Main impact |
|---|---:|---|
| W1-01 | 1 | Ich page has 61 already on the primary; update the `/problems` hub link |
| W1-02 | 1 | Update `/corals` |
| W1-03 | 2 | Update beginner-reef collection + `/corals` |
| W1-04 | 2 | Update beginner-reef collection + `/corals` |
| W1-05 | 1 | Update `/corals` |
| W1-06 | 1 | Update `/species` |
| W1-07 | 1 | Update `/species` |
| W1-08 | 1 | Update `/species` |
| W1-09 | 1 | Aquarium Soil already has 89; update `/equipment` |
| W1-10 | 32 | Update 32 species/collection/post links to Red Cherry |
| W1-11 | 21 | Update 21 species/collection/post links to Vittina |

**Gates:** no redirect before (1) primary URL approved, (2) content migration complete, (3) factual blockers resolved, (4) references/internal links reviewed, (5) destination 200 and self-canonical. Secondary URL is removed from the sitemap only after the redirect is live.

**No broad link insertion** is proposed. The 32/21 link updates are existing links that already point to the secondary; they are not a new-link quota.

---

## 10. Blockers and human approval needs

| Group | Readiness | Blocker / owner |
|---|---|---|
| W1-02..W1-05 | `READY_AFTER_EDITORIAL_REVIEW` | Reef-flag semantics; taxonomy data edits for W1-03/04. Editorial lead + taxonomy editor |
| W1-09 | `READY_FOR_APPROVAL` | Content expansion; product editor confirmation |
| W1-10 | `READY_FOR_APPROVAL` | Update 32 links; alias policy confirmation |
| W1-01 | `BLOCKED_BY_SPECIALIST` | Aquatic veterinarian for treatment content (SR-02) |
| W1-06 | `BLOCKED_BY_SPECIALIST` | Fish-care reviewer for size basis/final values (SR-04) |
| W1-07 | `BLOCKED_BY_SPECIALIST` | Fish-care reviewer for tank/size/temp/GH (SR-05) |
| W1-08 | `BLOCKED_BY_SPECIALIST` | Fish-care reviewer + editorial morph policy (SR-06/SR-07) |
| W1-11 | `BLOCKED_BY_SPECIALIST` | Snail-care reviewer for temp/GH (SR-10) |

**No qualified specialist review is available in this task.** The task is therefore **PARTIAL**. Do not treat the cited internet sources as a veterinarian/fish-care/reef/malacology sign-off.

---

## 11. Consolidated implementation sequence

The detailed plan is in `WAVE_1B_IMPLEMENTATION_BLUEPRINT.md`. The order is:

1. **Approve** the 11 final decisions and the 6/5 readiness split.
2. **Metadata/taxonomy edits** that do not depend on specialist review: W1-03/04 scientificName, W1-11 accepted-name/title/aliases, W1-01 waterType/alias, coral `reefSafetyMeaning` neutral.
3. **Specialist/editorial gates:** aquatic vet (W1-01 treatment), fish care (W1-06/07/08), snail care (W1-11), editorial (reef flag, morph policy, trade-form alias).
4. **Content migration** per `content-migration-map.csv`; no concatenation; resolve or hold factual conflicts.
5. **Sanity field changes** per `sanity-field-change-proposal.csv`.
6. **Internal-link updates** per `redirect-internal-link-plan.csv`.
7. **Redirects/canonicals** only after gates clear; 301 secondary → primary; primary remains self-canonical.
8. **Sitemap** remove secondary after redirect is live; verify primary 200/self-canonical/indexable.
9. **Monitor** GSC/production for 4–6 weeks; re-audit with fresh GSC data.

---

## 12. Acceptance criteria for the future implementation task

1. 11 groups / 22 URLs accounted for; no unapproved redirect.
2. Every redirect has a verified 200/self-canonical destination.
3. Content migration follows the section map; no duplicate care concatenation.
4. All factual holds are resolved or explicitly retained as “unverified” with a reviewer/date.
5. Taxonomy corrections are applied; legacy names remain aliases.
6. Reef-safe claims are neutral/qualified; no unqualified “reef safe”.
7. W1-11 uses the accepted-name URL and updates 21 links; title/H1 preserves generic intent.
8. Cherry Shrimp updates 32 links; no standalone morph page.
9. Sitemap contains primary, not secondary; no redirect chains.
10. No source/Sanity/content/Git/deploy change occurs outside the approved implementation task.

---

## 13. Explicit no-change statement

**This is a read-only decision and planning package. No source code, configuration, Sanity content, schema, article body, metadata, reference, slug, alias, category, publication status, redirect, canonical, sitemap, robots or internal-link change was made. No staging, commit, push, merge, branch creation, deployment, reset, clean, stash, force push or destructive checkout occurred.** The pre-existing root/worktree state was preserved.

Do not begin implementation from this report. Approve the package and the named specialist/editorial gates first.
