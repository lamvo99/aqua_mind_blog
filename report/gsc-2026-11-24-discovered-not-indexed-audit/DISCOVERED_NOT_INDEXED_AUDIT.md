# GSC Discovered — Currently Not Indexed: Content & Internal-Linking Audit

**Task ID:** AQUA-GSC-DNI-AUDIT-2026-11-24  
**Audit date:** 2026-11-24  
**Mode:** Read-only audit; no source, Sanity, content, Git or deployment changes  
**Scope:** 374 URLs reported by Google Search Console as `Discovered — currently not indexed`  
**Production:** `https://www.aquamind.life` at `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

---

## 1. Executive summary

All **374** discovered URLs are technically eligible for indexing: every one returns HTTP 200 at the requested URL, is self-canonical, carries no `noindex`, has no `X-Robots-Tag`, and is present in the current 589-URL sitemap. There is **no P0 technical blocker** in this set. Google's decision not to index them is therefore better explained by **discovery strength, duplication, content completeness and site prioritization** than by crawlability.

The audit found three dominant patterns:

1. **Weak discovery, not broken discovery.** **189 of 374** URLs have exactly one exact inbound link, and that link is usually only the family hub (`/species`, `/plants`, `/corals`, `/invertebrates`, `/problems`, `/equipment`). No discovered URL has zero inbound links. The issue is a missing contextual second path, not orphanhood.
2. **Duplication is material.** The register contains **11 merge candidates** among the discovered set plus **four coral same-species pairs**, a **problem-page duplicate (Ich / White Spot)**, a **substrate duplicate**, three **fish same-species duplicates**, and two **invertebrate duplicates**. In three coral pairs, the discovered page is the **thinner duplicate of a richer page that is not in the GSC export**.
3. **Content is uneven by page type.** Problem pages are explicitly incomplete (25/25 at 5/11 sections, treatment unverified), equipment pages are spec-thin (median 125 content words; Brand/Model missing on all), coral pages are thin and carry a legacy reef flag, and all 181 species pages show a visible "Draft context — not approved" difficulty qualification. Species and invertebrate pages are otherwise substantive; long-form posts, styles and several hubs are adequate.

**Priority distribution:** P0 **0**, P1 **38**, P2 **197**, P3 **139**.  
**Action distribution:** KEEP_INDEX_TARGET **282**, IMPROVE_CONTENT **78**, MERGE_CANDIDATE **11**, NOINDEX_CANDIDATE **3**, NEEDS_MANUAL_REVIEW **0**.

The recommended sequence is: **consolidate duplicates and fix the problem cluster first**, then complete thin coral/plant/invertebrate/equipment pages, then add contextual internal links. Do **not** request indexing for all 374; submit only pages whose fix is live.

This audit does **not** claim that any action will cause Google to index a URL. It provides evidence-based remediation priorities.

---

## 2. Sources and audit date

| Source | Role |
|---|---|
| `report/gsc-2026-11-23-url-triage/url-triage.json` (538 GSC rows) | Base dataset; 374 discovered records |
| `report/gsc-2026-11-23-url-triage/url-triage.csv`, `url-triage-deduplicated.csv`, `sitemap-reconciliation.csv`, `internal-link-gaps.csv`, `summary.md`, `audit-metadata.json` | Prior reconciliation and findings |
| `report/gsc-2026-11-24-p1-release/GSC_P1_RELEASE_REPORT.md`, `CHECKPOINT.md` | Deployed baseline; confirms P1 scope and production state |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Current project state |
| `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` | Editorial evaluation standard |
| `aquarium_content_plan.xlsx` | Planned topic taxonomy |
| Live `https://www.aquamind.life/sitemap.xml`, `robots.txt`, 589 sitemap pages | Fresh production reconciliation |

Fresh crawl performed **2026-11-24** with the method in `evidence/crawl-method.md`.

---

## 3. Methodology and limitations

### 3.1 Method

- Crawled all **589** sitemap URLs (including all 374 targets) as server-rendered HTML.
- Captured status, final URL, canonical, meta robots, `X-Robots-Tag`, title, H1, H2–H4 headings, content text, word count, anchors, JSON-LD, tables, images and visible editorial flags.
- Rebuilt the internal-link graph: exact-URL inbound vs pathname-only inbound vs contextual inbound. Global nav paths were identified by ≥90% page frequency.
- Extracted stored scientific names and structured care parameters to test same-entity duplication.
- Computed 5-gram shingle similarity after removing repeated template lines.
- Classified every URL with a family-specific rule set and reviewed substantive duplicate pairs manually.

### 3.2 Editorial standard

The audit follows the AquaMind workflow: people-first usefulness, a real reader problem, information gain, factual completeness, originality/trust, cluster relevance, and no word-count magic. It does not invent expertise, first-hand experience, data or scientific claims. Where evidence was insufficient, the row is marked P2/P3 or `NEEDS_MANUAL_REVIEW`, not asserted as fact.

### 3.3 Limitations

- **No GSC inspection fields.** The export has `issueGroup`, `lastCrawl`, `statusText` and crawl fields; it does not have `coverageState`, `indexingState`, `crawledAs`, crawl time or referring page.
- **No query/impression/click data.** Priority is editorial/structural, not demand-validated.
- **No real crawl date.** `lastCrawl = 1970-01-01` is an export sentinel on all 374; it is never treated as a crawl date.
- **Server-rendered crawl only.** Client-only links may be missed. This matches the prior triage, so the comparison is consistent.
- **No Sanity/editorial source read.** Content was evaluated from the live rendered page, not the CMS record.
- **No aquarist/veterinary verification.** Disease/treatment recommendations require specialist review.
- **Template similarity is not duplication.** High Jaccard between distinct species is recorded as template similarity, not as a merge.
- **No external authority/Core Web Vitals.** Neither is part of this audit.
- **No production changes.** Redirects/canonicals/noindex recommendations are proposals only.

---

## 4. Reconciliation and data integrity

| Check | Result |
|---|---:|
| Discovered rows in source | 374 |
| Unique discovered URLs | 374 |
| Duplicate rows | 0 |
| Present in current 589-URL sitemap | 374 / 374 |
| HTTP 200 at requested URL | 374 / 374 |
| Final URL equals requested URL | 374 / 374 |
| Self-canonical | 374 / 374 |
| Meta robots `index, follow` | 364 |
| Meta robots absent (default indexable) | 10 (all category archives) |
| `X-Robots-Tag` present | 0 |
| Indexable after all checks | 374 / 374 |
| Zero exact inbound | 0 |
| Exactly one exact inbound | 189 |
| Exact inbound equals pathname inbound | 374 / 374 |
| GSC `last_crawl = 1970-01-01` | 374 / 374 (sentinel) |
| Sitemap query URLs | 0 |

**Prior vs current:** the 189 one-inbound set is **identical** to the prior triage set. All 374 remain 200, self-canonical, indexable and in the sitemap. No status/canonical/robots/sitemap regression was detected. Word counts differ because this audit excludes global nav/footer/cookie boilerplate; that is methodological, not evidence of content change.

**P1 release interaction:** the 2026-11-24 P1 release changed `/posts` query handling and added Java Moss / Acan Lords redirects. None of the 374 discovered URLs is a query URL or one of those legacy redirect sources; no P1 regression affects this set. Sitemap remains **589 URLs, 0 query URLs**; `robots.txt` allows `/`, disallows `/studio`, and declares the sitemap.

**Data-integrity conclusion:** the dataset is clean and complete for this scope. The 374 are a real, unique set; no row was lost, duplicated or redirected.

---

## 5. Findings by URL family

| Family | URLs | KEEP | IMPROVE | MERGE | NOINDEX | One-inbound | Median content words | Key finding |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Fish species profiles | 181 | 172 | 6 | 3 | 0 | 128 | 729 | Substantive but template-heavy; all 181 show a draft difficulty label; 128 have only the `/species` link; three same-species duplicates. |
| Aquatic plant profiles | 52 | 46 | 6 | 0 | 0 | 3 | 309 | Strong sourced profiles; three thin pages; cultivar overlap; one same-species duplicate outside the discovered set. |
| Invertebrate profiles | 42 | 35 | 5 | 2 | 0 | 13 | 340 | Strong source comparisons; two exact duplicates; Caridina/Neocaridina morph proliferation; three thin pages. |
| Coral profiles | 32 | 17 | 11 | 4 | 0 | 20 | 346 | All 32 carry a legacy reef flag; 20 one-inbound; four same-species duplicate pairs. |
| Problem / disease guides | 25 | 0 | 24 | 1 | 0 | 18 | 288 | 25/25 incomplete at 5/11 sections, treatment unverified, urgency unclassified. |
| Equipment reference cards | 22 | 2 | 19 | 1 | 0 | 6 | 125 | Spec-thin; Brand/Model missing on all; suitable tank missing on 12/22; one substrate duplicate. |
| Blog category archives | 10 | 4 | 3 | 0 | 3 | 0 | 221 | Thin navigational lists; three one-article archives; all 10 omit meta robots. |
| Aquascape inspiration | 4 | 0 | 4 | 0 | 0 | 1 | 58 | 44–63 words; no tank/equipment/stocking detail. |
| Aquascaping styles | 2 | 2 | 0 | 0 | 0 | 0 | 250 | Adequate principles; example build specs missing. |
| Knowledge hubs | 2 | 2 | 0 | 0 | 0 | 0 | 121 / 277 | Pillar layer is thin; equipment hub shares its H1/title with a category archive. |
| Long-form articles | 2 | 2 | 0 | 0 | 0 | 0 | 3,952 | Strong 3,346/4,559-word guides; new URLs awaiting recrawl; topic overlap watch. |

**Priority by family:** P1 — species 3, plants 3, corals 9, invertebrates 5, problems 13, equipment 5. P2 — species 126, plants 3, corals 15, invertebrates 15, problems 12, equipment 15, category 6, inspiration 4, hubs index 1. P3 — the remaining 139.

---

## 6. Content-quality and intent patterns

### 6.1 Technical eligibility is not the problem

Every URL is a clean, indexable HTML page with a title, H1, description and self-canonical. There is no accidental `noindex`, no redirect, no 404, no missing sitemap entry and no server-shell failure. The only metadata inconsistency is that all **10 category archives omit the robots meta tag**; they are indexable by default, with no `X-Robots-Tag`.

### 6.2 The database is substantive but template-driven

Species, plant, coral and invertebrate records share a strong database template. Species pages have 12–19 sections, care parameters, related plants/invertebrates/equipment/problems and a practical verdict. This is real utility, not filler. However:

- **206 of 374** pages contain "draft": 181 species show "Draft context — not approved" and 25 problem pages show "Draft / in review".
- **171 of 374** pages contain "not recorded"; **39** contain "conflict"; **20** contain "synonym"; **23** contain "alias". The pages are transparent about missing or conflicting data, but the unresolved state is visible to readers.
- **32 coral pages** carry a legacy reef-compatibility boolean that the page itself says is "not established".
- **25 problem pages** are the extreme case: all show 5/11 sections, "Not yet reviewed", "Treatment not yet verified" and "Urgency not yet classified".

### 6.3 Intent is mostly informational; equipment is commercial

- Species/plants/corals/invertebrates: informational care intent.
- Problems: informational/urgency, with health-risk sensitivity.
- Equipment: commercial investigation ("what to buy / how to size"), but the pages are reference cards, not buying guidance.
- Categories/hubs: navigational.
- Inspiration: inspirational/visual.
- Posts: long-form informational.

### 6.4 Thinness is concentrated, not universal

The thin pages are identifiable:

- **Corals under 250 words:** 5 (plus the Cat's Paw duplicate).
- **Plants under 200 words:** 3.
- **Invertebrates under 220 words:** 3.
- **Equipment under 120 words:** 5 (plus the Aquasoil duplicate).
- **Inspiration:** all 4 at 44–63 words.
- **Categories:** three at one article; all have only a one-sentence intro.

The species and most plant/invertebrate/coral pages are not thin by this measure. Their problem is discovery and duplication, not missing text.

### 6.5 Freshness and trust

Database pages cite sources (GBIF 87 pages, Tropica 53, WoRMS 41, Wikipedia 38, LiveAquaria 17, FishBase 9, Seriously Fish 8, Aquarium Co-Op 7) but do not consistently show retrieval or review dates. The visible "draft/legacy/not recorded" language is honest, but on an indexable page it reads as unfinished. Adding a real review date and resolving draft labels is a trust improvement, not a cosmetic one.

---

## 7. Internal-linking findings

### 7.1 The one-inbound pattern

**189/374** URLs have exactly one exact inbound link. The source is almost always the family hub:

| Family | One-inbound | Typical single source |
|---|---:|---|
| Species | 128 | `/species` |
| Corals | 20 | `/corals` |
| Problems | 18 | `/problems` |
| Invertebrates | 13 | `/invertebrates` |
| Equipment | 6 | `/equipment` |
| Plants | 3 | `/plants` |
| Inspiration | 1 | `/inspiration` |

No discovered URL is orphaned. The page is one click from its hub, but it has no contextual second path from a related page. That is a weak discovery signal, especially for 128 species and 20 corals.

### 7.2 The link graph is skewed by generic mapping blocks

The same "Suitable Plants / Compatible Invertebrates / Suitable Equipment / Related Problems" blocks repeat on species pages. They send many links to a small set:

- Equipment: Aquarium Soil Substrate 89, Internal Filter 85, Wave Maker 76, Return Pump 69, Air Pump 62.
- Plants: Red Rotala 33, Rotala sp. h'ra 28, Anacharis 21.
- Invertebrates: Cherry Shrimp 32, Rabbit Snail 29, Blue Crayfish 28, Vampire Crab 25.

Meanwhile most records get only the hub link. The graph is **template-generated, not reader-journey-generated**. The fix is not "add more links everywhere"; it is to add 2–3 genuinely relevant links where a reader would need them (similar species, related coral, health risk, build list).

### 7.3 Anchor text and link types

Anchors on hub listings and related blocks are generally the entity name, which is descriptive. Global nav links (home, database, family hubs, legal) account for the high inbound counts on hub pages but are **navigational**, not contextual. The audit separates exact/path/contextual counts so hub inbound is not confused with editorial links.

### 7.4 Opportunity register

`internal-link-opportunities.csv` contains **147** contextual opportunities covering **93 unique targets**, including **36** of the 189 one-inbound URLs. They are grouped by relationship type: same-genus species (27), goldfish hub/spoke (13), corals (10), problems (11), problem cross-links (9), layout plants/corals/equipment (20), post mentions (53), and hub-to-database (4). Each row has an anchor concept, reader-journey rationale, confidence and a note that no such link existed in the 2026-11-24 crawl.

**Important:** 53 of the 147 are post-to-database links based on an actual entity mention in the post text. They are not a quota. The implementation should link the first useful mention, not every occurrence.

---

## 8. Cluster and content-plan findings

### 8.1 Workbook vs site

The content plan is a Vietnamese thematic plan, not a URL registry. It has no slug/status columns. The site's actual architecture is database families + knowledge hubs + blog categories + posts + styles + inspiration. The mapping is structural, not one-to-one. See `evidence/content-plan-map.md`.

**Planned themes with no published family in scope:** Terrarium/Paludarium, Buy/Sell/Community, DIY, Social Media. These are opportunities, not defects in the 374. No planned topic was assumed published.

### 8.2 Architecture observations

- **Hubs are the intended pillar layer**, but there are only two hub pages in the discovered set (121 and 277 words) and the equipment hub shares its H1/title with the equipment category archive.
- **Category archives duplicate `/posts` filtering and the hubs.** Three have one article; all have a one-sentence intro. They are navigation, not strong search landing pages.
- **The problem cluster is larger than the discovered set.** 44 problem pages exist; 25 are discovered, 19 are outside the GSC export. Some are duplicates (`ich-white-spot-disease` vs `white-spot-disease`), and several overlap long-form posts.
- **Species/plant/coral proliferation.** The site has eight Carassius auratus pages, four Caridina cantonensis pages, four Neocaridina davidi pages, multiple Rotala/Ludwigia/Alternanthera cultivars and four coral same-species pairs. Some are legitimate trade forms; some are exact duplicates. A page standard is needed.
- **Equipment intent mismatch.** The workbook plans equipment reviews; the site has 22 thin reference cards. The gap is buying/selection guidance, not more cards.

### 8.3 Duplication register

`duplication-and-cannibalization.csv` has **33 rows**: 14 STRONG, 12 MODERATE, 7 ASSESSED_KEEP_DISTINCT. The strongest cases:

| Pair / group | Evidence | Resolution |
|---|---|---|
| Cat's Paw ↔ Stylophora | Same scientific name `Stylophora pistillata`; 235 vs 398 words | Consolidate Cat's Paw into Stylophora |
| Trumpet ↔ Candy Cane | Same `Caulastrea furcata`; 268 vs 384 words; Candy Cane not in GSC | Consolidate into the richer record |
| Favia Brain ↔ Honeycomb Brain | Same `Favia favus`; 258 vs 390 words | Consolidate into Honeycomb |
| Pocillopora ↔ Cauliflower | Same `Pocillopora damicornis`; 227 vs 390 words | Consolidate into Cauliflower |
| Aquasoil ↔ Aquarium Soil | Same substrate role; 85 vs 123 words | Consolidate into Aquarium Soil |
| Cherry Shrimp trade form ↔ Red Cherry | Meta says "same species… not a separate species" | Consolidate; keep alias |
| Neritina ↔ Vittina natalensis | GBIF synonym | Consolidate; keep alias |
| Short-finned Molly ↔ Molly | Same `Poecilia sphenops`; conflicting 12 cm/81 L vs 10 cm/60 L | Consolidate and reconcile |
| Marble Angelfish ↔ Angelfish | Same `Pterophyllum scalare`; conflicting temperament/tank values | Consolidate or scope as a variant |
| Hatchetfish ↔ Silver Hatchetfish | Same `Gasteropelecus sternicla`; 417 vs 923 words | Consolidate into the richer record |
| Ich ↔ White Spot Disease | Same disease under two slugs; legacy slug receives species links | Consolidate; choose one canonical |

**Template similarity is not duplication.** Ocellaris/Percula (0.58 Jaccard), the tetra group and the goldfish breeds are distinct species/breeds with a shared template. They are recorded as "assessed — keep distinct" and need differentiation/comparison links, not merges.

---

## 9. Priority model

The model uses five criteria: editorial/search-intent value, content-quality gap, internal-link weakness, cluster importance, and duplication/cannibalization. The conceptual score is `2E + 2G + L + C + 2D` (max 14), but family-specific rules override it where a page type has a different role.

- **P0:** material technical/data-integrity issue. **None.**
- **P1:** substantiated duplicate; explicit incompleteness on a high-intent page; thin page below the family threshold; or a page whose current state would mislead readers.
- **P2:** index-worthy but one-inbound; moderate thinness; category/hub/inspiration work; morph/cultivar strategy; cross-type overlap.
- **P3:** adequate content, 2+ inbound, no demonstrated defect; keep and monitor.

Confidence is HIGH for directly observed facts (status/canonical/robots, same scientific name, explicit flags), MEDIUM for editorial judgments (one-inbound priority, thinness thresholds, disease associations, merge target choice). No row uses LOW because every URL had a fresh crawl and a known page type; uncertainty is expressed in `index_worthiness` and P2/P3. The full rule table is in `evidence/priority-model.md`.

---

## 10. Key risks and unknowns

1. **No demand data.** Without queries/impressions, priority cannot be validated against actual demand. It is structural and editorial.
2. **YMYL risk in the problem cluster.** Treatment/dosage content must be verified by a qualified reviewer; publishing unverified treatment is worse than leaving the page incomplete.
3. **Merge target decisions are editorial.** The richer page is not always the right canonical (head term vs depth). Molly, Angelfish, Ich and the goldfish cluster need a deliberate choice.
4. **GSC latency.** A recrawl may not reflect the 2026-11-24 production state; do not interpret "still discovered" as a failed fix too early.
5. **Template similarity false positives.** High text similarity between distinct species is expected. Only same-scientific-name/explicit-synonym cases are treated as duplicates.
6. **Broader cluster may be larger.** 19 problem pages are outside the GSC export and 27 species pages are outside the discovered set; duplicates may exist there too.
7. **Unresolved taxonomy.** Some records use trade names (`Rotala sp. h'ra`, `Ludwigia sp. Super Red`, `Caridina sp.`); source conflicts are visible and should not be flattened.
8. **No CWV/authority data.** If Google is discounting the site at the domain level, on-page fixes alone may not change indexing. This audit cannot measure that.
9. **No Sanity source.** Publication status and content history were not read from the CMS.
10. **No implementation.** Redirects, canonicals and noindex are proposals; nothing was changed.

---

## 11. Recommended next actions

### Wave 1 — remove ambiguity (0–2 weeks)

1. Consolidate the 11 merge candidates, starting with the four coral pairs and the Ich/White Spot duplicate. Preserve aliases and update internal links.
2. Complete the problem-page sections and verify treatment/escalation for the 13 high-risk pages. Do not promote the cluster before this.
3. Expand the five thin coral profiles, three thin plant profiles and three thin invertebrate profiles.
4. Complete equipment specs and buying guidance; merge Aquasoil into Aquarium Soil Substrate.

### Wave 2 — strengthen discovery (2–4 weeks)

5. Add "Similar species" modules to the 128 one-inbound species, starting with the 27 verified same-genus opportunities.
6. Add related-coral links to the 20 one-inbound corals.
7. Add problem links from species/coral/equipment pages at the point of risk.
8. Add post-to-database links only where the post already mentions the entity (53 opportunities, capped per post).
9. Differentiate the goldfish breeds and the Caridina/Neocaridina morphs; add hub/spoke links.
10. Curate or noindex the one-article category archives; make robots directives explicit.

### Wave 3 — polish and measure (4–6 weeks)

11. Turn the four inspiration records into build specifications; enrich hubs/styles.
12. Add review/source dates and remove visible draft labels after editorial approval.
13. Re-crawl and re-audit with a fresh GSC export; compare the same 374-row schema.
14. Do **not** bulk-request indexing. Submit only pages whose fix is live and documented.

### What not to do

- Do not request indexing for all 374.
- Do not mass-rewrite the 181 species pages; their content is substantive. Fix the draft label and add contextual links.
- Do not merge distinct species/breeds just because their templates are similar.
- Do not add links to every mention or every sibling; cap at 2–3 relevant links per page.
- Do not publish unverified treatment/dosage content.

---

## 12. Top 10 highest-priority URLs

| # | URL | Priority | Why |
|---:|---|---|---|
| 1 | `/problems/ich-white-spot-disease` | P1 | Duplicate of `/problems/white-spot-disease`; 5/11 sections; treatment unverified. High-demand disease with a split canonical. |
| 2 | `/corals/stylophora-pistillata-catspaw` | P1 | Same species as `/corals/stylophora-pistillata`; 235 vs 398 words; two competing coral pages. |
| 3 | `/corals/caulastrea-furcata` | P1 | Same species as the richer Candy Cane Coral (384 words), which is not in the GSC export. |
| 4 | `/corals/favia-favus` | P1 | Same species as the richer Honeycomb Brain Coral (390 words). |
| 5 | `/corals/pocillopora` | P1 | Same species as the richer Cauliflower Coral (390 words). |
| 6 | `/problems/velvet-disease-oodinium` | P1 | High-risk marine disease; 5/11 sections; treatment unverified; 1 inbound link. |
| 7 | `/problems/columnaris-cotton-mouth` | P1 | Contagious bacterial disease; 5/11 sections; treatment unverified; 1 inbound link. |
| 8 | `/species/poecilia-sphenops` | P1 | Same species as Molly; conflicting 12 cm/81 L vs 10 cm/60 L care values. |
| 9 | `/species/gasteropelecus-sternicla-hatchetfish` | P1 | Thin duplicate (417 words) of the richer Silver Hatchetfish (923 words). |
| 10 | `/equipment/aquasoil-substrate` | P1 | Duplicate substrate record (85 words) of Aquarium Soil Substrate; no unique buying value. |

**Immediate next tier:** Marble Angelfish, Cherry Shrimp trade form, Nerite synonym, the five thin coral profiles, the three thin plant profiles, the three thin invertebrate profiles, and the five sub-120-word equipment cards.

---

## 13. Deliverables

All paths are under `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`:

- `DISCOVERED_NOT_INDEXED_AUDIT.md` — this report
- `url-level-action-plan.csv` — 374 rows, one per discovered URL
- `cluster-summary.csv` — 11 clusters
- `internal-link-opportunities.csv` — 147 contextual opportunities
- `duplication-and-cannibalization.csv` — 33 substantiated/assessed rows
- `priority-backlog.csv` — 30 grouped tasks
- `CHECKPOINT.md` — completion status, Git state, blockers
- `evidence/` — crawl method, revalidation, link graph, content metrics, duplication pairs, template similarity, sitemap/robots snapshots, page snapshots, content-plan map, priority model, GSC reconciliation, post mentions

---

## 14. Explicit no-change statement

**No source code, configuration, Sanity content, schema, article body, metadata, slug, category, reference or publication status was changed. No commit, push, merge, deploy, redirect, canonical, noindex or sitemap change was made.** This is a read-only audit; every recommendation is a proposal for a later, separately authorized task.
