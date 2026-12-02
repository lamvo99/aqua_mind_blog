# AQUAMIND Problem Editorial Triage - Summary

Read-only editorial research package for the 43 published Problem records. No Sanity write or content change was made.

## 43-record reconciliation

- Published Problem records reviewed: **43**
- Unique document IDs: **43**; unique slugs: **43**
- Missing or extra records relative to the Phase 3 queue: **0**
- PublishedAt: 32 present, 11 missing (all are published documents with no `publishedAt` value, not drafts)

## Review status

| Status | Count |
|---|---:|
| conflicting_evidence | 4 |
| insufficient_evidence | 8 |
| needs_editorial_review | 20 |
| ready_for_human_approval | 11 |

## Candidate field coverage

| Field | Records with a candidate |
|---|---:|
| severity | 38/43 |
| timeSensitivity | 38/43 |
| affectedTypes | 43/43 |
| tags | 43/43 |
| immediateAction | 43/43 |
| treatment | 31/43 |
| prevention | 43/43 |
| escalation | 43/43 |

## Confidence distribution

| Confidence | Count |
|---|---:|
| high | 20 |
| insufficient | 8 |
| low | 9 |
| medium | 6 |

## Categories and taxonomy observations

| Category as stored | Count |
|---|---:|
| algae | 13 |
| equipment | 4 |
| fish | 16 |
| plants | 2 |
| water | 8 |

No category value was normalized. Observations for editorial follow-up:

- `water` (8) and `plants` (2) are legacy values; the existing UI maps them to `water_quality` and `plant`.
- Five coral conditions (Aiptasia, Brown Jelly, Coral Bleaching, RTN, STN) are stored under `algae`; this is a taxonomy issue, not a reason to rewrite values here.
- Hydra and Planaria are stored under `algae`; both are animal hitchhikers/pests, another taxonomy mismatch.
- Two Ich pages exist: `ich-white-spot-disease` and `white-spot-disease`. They require a canonical/redirect decision before duplicate triage values are approved.

## Schema and representation notes

- `severity` accepts `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`; `timeSensitivity` accepts `MONITOR`, `ACT_SOON`, `ACT_NOW`.
- `affectedTypes` is an array limited to `fish`, `plant`, `coral`, `invertebrate`, `equipment`; `tags` is a free string array.
- `immediateAction`, `treatment`, `prevention`, and `escalation` are Portable Text arrays in Sanity. This package stores review text only; conversion to blocks is a separate approved write step.
- `evidenceSources` is an array of references to `evidenceSource` documents. None exist for these records, so the local source IDs in this package are not valid Sanity references and were not written anywhere.

## Common evidence gaps

- 0/43 records have `evidenceSources`, `claimConfidence`, `reviewStatus`, or `lastReviewedAt`. External sources in this package are not Sanity `evidenceSource` references.
- Drug/chemical treatment is withheld in most records because dose, product, species, system and legality are not established.
- Coral RTN/STN/Brown Jelly and several algae/pest topics lack authoritative aquarium-specific sources; they remain insufficient evidence rather than guessed.
- `insufficient_evidence` means at least one key triage decision lacks a specific source. Record-derived affected types/tags/context may remain, but severity/time are only retained where a cautious general source supports them, and treatment is blank unless supported.
- The 11 records without `publishedAt` are still visible published documents; the missing date is a metadata gap, not proof of draft status.

## High-risk records requiring specialist review

| Slug | Title | Severity | Time sensitivity |
|---|---|---|---|
| columnaris-cotton-mouth | Columnaris (Cotton Mouth) | HIGH | ACT_SOON |
| dropsy | Dropsy | HIGH | ACT_SOON |
| filter-crash | Filter Crash | HIGH | ACT_SOON |
| fish-gasping-surface | Fish Gasping at Surface | HIGH | ACT_NOW |
| high-ammonia | High Ammonia Poisoning | HIGH | ACT_NOW |
| ich-white-spot-disease | Ich (White Spot Disease) | HIGH | ACT_SOON |
| old-tank-syndrome | Old Tank Syndrome | HIGH | ACT_SOON |
| problem-brown-jelly-disease | Brown Jelly Disease | HIGH | ACT_NOW |
| problem-coral-bleaching | Coral Bleaching | HIGH | ACT_SOON |
| problem-heater-stuck-off | Heater Stuck Off | HIGH | ACT_NOW |
| problem-heater-stuck-on | Heater Stuck On | HIGH | ACT_NOW |
| problem-high-nitrite | High Nitrite | HIGH | ACT_NOW |
| problem-ph-crash | pH Crash | HIGH | ACT_NOW |
| problem-rapid-tissue-necrosis-rtn | Rapid Tissue Necrosis (RTN) | HIGH | ACT_NOW |
| temperature-shock | Temperature Shock | HIGH | ACT_SOON |
| velvet-disease-oodinium | Velvet Disease (Oodinium) | HIGH | ACT_SOON |
| white-spot-disease | White Spot Disease (Ich) | HIGH | ACT_SOON |

## Recommended editorial decisions

1. Approve severity/time-sensitivity only where a cited source supports the claim; do not convert the remaining blanks into defaults.
2. Decide the Ich canonical page and redirect strategy before approving either duplicate.
3. Separate generic water-quality stabilization from treatment claims; keep medication advice veterinary-guided.
4. Resolve the coral/animal-under-algae taxonomy mismatch in a separate taxonomy task, not by rewriting records here.
5. Create real Sanity `evidenceSource` documents before populating `evidenceSources`; local source IDs are not valid references.
6. For insufficient-evidence records, either commission specialist research or publish a conservative “not yet verified” state.

## Outputs

- `problem-editorial-triage.csv` / `.json` - 43 rows
- `dossiers/` - 43 Markdown dossiers
- `source-register.csv` / `.json` - 16 sources
- `PROBLEM_EDITORIAL_TRIAGE_SUMMARY.md` - this file

All sources accessed 2026-11-22.
