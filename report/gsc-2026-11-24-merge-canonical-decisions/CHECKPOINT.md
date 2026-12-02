# Checkpoint — GSC Wave 1 Merge & Canonical Decision

**Task ID:** AQUA-GSC-DNI-W1-MERGE-DECISIONS-2026-11-24  
**Date:** 2026-11-24  
**Status:** **PASS** — decision-ready proposal; no implementation  
**Mode:** Read-only investigation and planning

## 1. Completion

| Item | Result |
|---|---:|
| Audit `MERGE_CANDIDATE` rows | 11 |
| Candidate source URLs | 11 |
| Candidate groups | 11 |
| Unique candidate URLs (source + counterpart) | 22 |
| Candidate URLs compared individually | 22 / 22 |
| Groups with one explicit outcome | 11 / 11 |
| `MERGE_AND_REDIRECT` | 11 |
| `KEEP_BOTH_DISTINCT` / differentiation | 0 |
| Confidence HIGH / MEDIUM / LOW | 7 / 4 / 0 |
| Redirect proposals (301) | 11 |
| Self-canonical keep proposals | 11 |
| Specialist review rows | 12 |
| Validation | `evidence/validation-report.json` — **PASS**, no fatal issues |

## 2. Decisions

| Group | Primary (keep) | Secondary (301 proposal) | Confidence |
|---|---|---|---|
| W1-01 | `/problems/white-spot-disease` | `/problems/ich-white-spot-disease` | HIGH |
| W1-02 | `/corals/stylophora-pistillata` | `/corals/stylophora-pistillata-catspaw` | HIGH |
| W1-03 | `/corals/candy-cane-coral` | `/corals/caulastrea-furcata` | HIGH |
| W1-04 | `/corals/honeycomb-brain-coral` | `/corals/favia-favus` | HIGH |
| W1-05 | `/corals/cauliflower-coral` | `/corals/pocillopora` | HIGH |
| W1-06 | `/species/poecilia-sphenops-molly` | `/species/poecilia-sphenops` | MEDIUM |
| W1-07 | `/species/gasteropelecus-sternicla` | `/species/gasteropelecus-sternicla-hatchetfish` | MEDIUM |
| W1-08 | `/species/pterophyllum-scalare` | `/species/pterophyllum-scalare-marble` | MEDIUM |
| W1-09 | `/equipment/aquarium-soil-substrate` | `/equipment/aquasoil-substrate` | HIGH |
| W1-10 | `/invertebrates/neocaridina-davidi` | `/invertebrates/neocaridina-davidi-cherry` | HIGH |
| W1-11 | `/invertebrates/neritina-natalensis` | `/invertebrates/vittina-natalensis` | MEDIUM |

All 11 are `MERGE_AND_REDIRECT`. The primary is chosen by entity scope, content completeness, exact inbound links and page role. The 11 secondary URLs are proposed for 301 after content migration; the 11 primary URLs remain self-canonical.

## 3. Unresolved issues

The URL decisions are resolvable for all 11 groups, but the following must be reviewed before implementation/content migration:

- **W1-01 Ich:** freshwater vs marine scope, `waterType` inconsistency, treatment/escalation unverified. Aquatic veterinarian.
- **W1-02..W1-05 corals:** legacy `reefCompatibility: true` with no `reefSafetyMeaning`; no unqualified reef-safe claim. Reef specialist.
- **W1-06 Molly:** 10 vs 12 cm, 60 vs 81 L, temp min 22 vs 21 °C, GH missing vs 15–30. Fish specialist.
- **W1-07 Hatchetfish:** 60 vs 80 L, temp min 23 vs 24 °C, GH missing vs 4–12. Fish specialist.
- **W1-08 Angelfish:** Beginner vs Intermediate, Peaceful vs Semi-aggressive, 100 vs 120 L, temp max 28 vs 30 °C, GH max 10 vs 12; morph-page policy. Fish specialist + editorial.
- **W1-09 Aquasoil:** product/category identity confirmation. Product editor.
- **W1-10 Cherry Shrimp:** trade-form alias policy. Editorial/SEO.
- **W1-11 Nerite:** synonym slug vs accepted-name URL; temp 20 vs 22 °C; GH missing vs 6–20. Malacology/taxonomy + snail-care reviewer.
- **W1-03/W1-04:** taxonomy data edits (Caulastrea → Caulastraea furcata; Favia favus → Dipsastraea favus). Confirmed by WoRMS; data edit required.
- **All:** search demand `NOT AVAILABLE`; URL choice is structural/editorial, not demand-validated.

## 4. Exact output paths

Root: `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-merge-canonical-decisions\`

| File | Contents |
|---|---|
| `MERGE_CANONICAL_DECISION_REPORT.md` | Full decision report, 11 group sections |
| `merge-canonical-decision-matrix.csv` | 11 group rows, 27 required columns |
| `candidate-page-comparison.csv` | 22 candidate URL rows |
| `redirect-and-canonical-proposal.csv` | 22 rows: 11 `SELF_CANONICAL_KEEP` + 11 `301_REDIRECT_PROPOSAL` |
| `specialist-review-queue.csv` | 12 unresolved questions |
| `CHECKPOINT.md` | This file |
| `evidence/method-and-sources.md` | Method, source inventory, taxonomy and limitations |
| `evidence/sanity-documents.json` | Read-only GROQ result for 22 candidates + same-name peers |
| `evidence/sanity-problems-full.json` | Full triage fields for the two Ich records |
| `evidence/taxonomy-verification.json` | WoRMS/GBIF responses |
| `evidence/production-candidates.json` | 22 live URL checks + sitemap snapshot |
| `evidence/production-check.csv` | 22-row technical summary |
| `evidence/candidate-analysis.json` | Per-URL Sanity + production + inbound merge |
| `evidence/content-comparison.json` | Headings, unique sections/lines, factual conflicts |
| `evidence/link-impact.json` | Per-URL inbound sources, anchors, relations |
| `evidence/page-snapshots.json` | 22 metadata + text excerpts |
| `evidence/page-snapshots/` | 22 page text snapshots |
| `evidence/validation-report.json` | Independent validation (PASS) |

## 5. Git / worktree state

### Before the task

- Root checkout: `F:\AquaMind\aqua_mind_blog`
  - HEAD `48148acf499714b04dcdb6af9fcee5649dd2b462`, branch `main`
  - **595** status entries (including the prior audit artifacts)
- Active worktree: `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`
  - HEAD `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`, branch `gsc-p1-release-2026-11-24`
  - **68** pre-existing uncommitted entries
- `origin/main`: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

### After the task

- Root checkout: same HEAD, same branch, **634** status entries
  - The **+39** entries are exactly the new files under `report/gsc-2026-11-24-merge-canonical-decisions/`
  - No tracked source/config file was edited by this task
- Active worktree: same HEAD/branch, **68** entries unchanged
- `origin/main`: unchanged
- No staging, commit, push, merge, branch creation, deploy, reset, clean, stash or destructive checkout

## 6. Confirmation of no changes

- No source code or configuration change.
- No Sanity write, mutation, import, delete or publish/unpublish.
- No article body, metadata, reference, slug, category, schema or publication change.
- No redirect, canonical, noindex, sitemap or robots change.
- No internal-link implementation.
- No Git staging, commit, push, merge, branch creation or deployment.
- No automatic merge or deletion of records.

## 7. Next step

**Human approval is required before any implementation.** Do not begin implementation from this checkpoint. After approval, the sequence is: specialist review → content migration → redirects/canonicals → internal-link updates → sitemap update → monitor/re-audit.
