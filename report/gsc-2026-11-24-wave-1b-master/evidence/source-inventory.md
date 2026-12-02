# Source Inventory and Method — Wave 1B Master

**Task ID:** AQUA-GSC-W1B-MASTER-2026-11-24  
**Mode:** Read-only research, decision resolution and implementation-readiness planning  
**No production changes**

## 1. Prior package and project sources

| Source | Purpose | Status |
|---|---|---|
| `report/gsc-2026-11-24-merge-canonical-decisions/MERGE_CANONICAL_DECISION_REPORT.md` | Prior 11-group decisions | Read; reconciled |
| `report/gsc-2026-11-24-merge-canonical-decisions/merge-canonical-decision-matrix.csv` | Prior primary/secondary choices | Read; compared |
| `report/gsc-2026-11-24-merge-canonical-decisions/candidate-page-comparison.csv` | Prior 22-URL comparison | Read; compared |
| `report/gsc-2026-11-24-merge-canonical-decisions/redirect-and-canonical-proposal.csv` | Prior redirect proposals | Read; compared |
| `report/gsc-2026-11-24-merge-canonical-decisions/specialist-review-queue.csv` | The exact 12 queue rows | Read; each row mapped to SR-01..SR-12 |
| `report/gsc-2026-11-24-merge-canonical-decisions/CHECKPOINT.md` | Prior state | Read |
| `report/gsc-2026-11-24-merge-canonical-decisions/evidence/*` | Prior Sanity, production, content, link, taxonomy and validation evidence | Read; used as historical baseline |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/DISCOVERED_NOT_INDEXED_AUDIT.md` | Earlier audit context | Read |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/url-level-action-plan.csv` | 374-row audit; 11 merge rows | Read; 11 rows reconciled |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/duplication-and-cannibalization.csv` | Duplication groups | Read |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/priority-backlog.csv` | DD tasks | Read |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/internal-link-opportunities.csv` | Link context | Read |
| `report/gsc-2026-11-24-discovered-not-indexed-audit/CHECKPOINT.md` | Prior audit state | Read |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Current project state | Read |
| `report/gsc-2026-11-24-p1-release/*` | Deployed P1 baseline | Read |
| `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` | Editorial standard | Read |
| `aquarium_content_plan.xlsx` | Planned topic relationships only | Read; not treated as published/URL registry |
| `tmp/core-impl-worktree` source/config | Read-only context | Inspected; no edits |

## 2. Fresh current-state checks

**Production check:** `2026-11-24T16:57:18.417Z`  
**Sanity read-only query:** `2026-11-24T16:57:23.633Z`  
**Sitemap at check:** **589** URLs; query URLs: **0**  
**Prior production check:** `2026-11-24T11:01:22.070Z`

### Production method

- Fetched `https://www.aquamind.life/sitemap.xml` and all 22 candidate URLs with `redirect: manual`.
- Recorded HTTP status, redirect chain, final URL, canonical, meta robots, `X-Robots-Tag`, sitemap membership, title, H1, headings, content text, JSON-LD types and internal anchors.
- Rebuilt exact inbound links from the 589 sitemap pages; recorded every source page and anchor text.
- Compared the current values with the prior package. Result: **0 production changes, 0 Sanity changes, 0 inbound changes** for the 22 candidates.

### Sanity method

- Read-only GROQ query for the 22 candidate documents by type/slug.
- Captured `_id`, `_type`, `_rev`, `_updatedAt`, name/title, scientificName, slug, aliases, localNames, parentSpecies, waterType/category/group, care fields, review fields, related problems/posts/equipment, compatible species/equipment, coral neighbours and evidence sources.
- Also captured the two full problem documents and the 20 same-scientific-name peers.
- Token was read from `.env.local` in memory and **not stored** in any artifact.

## 3. External sources

Access date: **2026-11-25** (local). All sources are listed with exact URLs, dates and limitations in `specialist-source-register.csv`.

| ID | Source | Use |
|---|---|---|
| SRC-01 | Merck Veterinary Manual, Parasitic Diseases of Fish (2022-05-04) | Freshwater vs marine Ich; general treatment categories |
| SRC-02 | UF/IFAS FA006, Ichthyophthirius multifiliis (2023-02-22) | Freshwater Ich; life cycle; general treatment |
| SRC-04 | FishBase, Poecilia sphenops | Size, pH, dH, temp, minimum aquarium length |
| SRC-05 | Seriously Fish, Poecilia sphenops | Size, tank, temp, pH, GH |
| SRC-06 | Seriously Fish, Gasteropelecus sternicla | Size, tank, temp, pH, GH, lid |
| SRC-07 | BMLEH minimum requirements (1998-12-30) | Tank, temp, cover, schooling |
| SRC-08 | Fishipedia, Gasteropelecus sternicla | Tank, temp, pH, size |
| SRC-09 | Seriously Fish, Pterophyllum scalare | Size, tank, temp, pH, GH, temperament |
| SRC-10 | Practical Fishkeeping, Angelfish fact file (2025-07-16) | Tank, temp, pH, GH, breeding aggression |
| SRC-11 | Tetra, Angelfish (2019-09-27) | Temp, pH, GH |
| SRC-12 | ADA Aqua Soil series | Brand/product context |
| SRC-13 | Tropica Aquarium Soil | Active substrate context |
| SRC-14 | GBIF, Neocaridina davidi | Accepted species |
| SRC-15 | WoRMS, Vittina natalensis | Accepted name/synonym |
| SRC-16 | GBIF, Vittina natalensis | Accepted name/synonym |
| SRC-17 | IUCN Red List, Neritina natalensis (2010; assessed 2009) | Near Threatened status |
| SRC-18 | WoRMS, Caulastraea furcata | Accepted spelling |
| SRC-19 | WoRMS, Dipsastraea favus | Accepted name |
| SRC-20 | WoRMS, Stylophora pistillata | Accepted name |
| SRC-21 | WoRMS, Pocillopora damicornis | Accepted name |

Internal evidence IDs: `SITE-SANITY`, `SITE-PRODUCTION`, `SITE-GSC`.

## 4. Reusable source extracts

- `current-production-verification.csv` / `.json` — 22 fresh URL checks.
- `current-sanity-records.json` — 22 candidate docs, problem full docs, same-name peers.
- `current-internal-link-impact.json` — full inbound sources and anchors.
- `prior-vs-current-reconciliation.json` — no changes since the prior check.
- `specialist-source-register.csv` — source metadata and limitations.
- `claim-evidence-map.csv` — claim-to-source mapping.
- `validation-report.json` — completeness/PARTIAL validation.

## 5. Limitations

- No GSC query, impression, click or URL Inspection data. Search demand is `NOT AVAILABLE`.
- `lastCrawl = 1970-01-01` is a sentinel, not a date.
- No qualified aquatic veterinarian, fish-care specialist, reef specialist or malacologist reviewed the pages. Internet sources are evidence, not specialist sign-off.
- Production crawl is server-rendered HTML; client-only links may be missed.
- External sources can disagree; disagreements are preserved in the specialist matrix and claim map.
- The workbook is a thematic plan, not a URL/status registry.
- No Sanity writes, source edits, content edits, redirects, canonicals, sitemap edits, commits, pushes, merges or deployments were made.
