# Schema migration report

## Result

**No Sanity schema change was required or made.** The live data remediation used existing fields and existing enum values, executed successfully, and was verified.

## Data changes executed

- 18 field patches: 6 prose/encoding, 3 scientific-name formats, 2 slugs, 7 taxonomy categories.
- 11 duplicate merges: references rewritten before delete; 3 canonical decisions corrected to the species record.
- 26 slug prefixes removed with redirects.
- Final scanner: 0 blockers, 0 warnings; duplicate planner: 0 merges.

Exact IDs and before/after values: `evidence/executed-changes-summary.json`, `evidence/data-remediation-manifest.json`, `evidence/canonical-correction.json`, `evidence/slug-prefix-manifest.json`.

## Taxonomy model

`lib/problem-taxonomy.ts` already supports `coral` and `pest` alongside `fish`, `algae`, `water_quality`, `equipment`, `plant`, `invertebrate` and `other`. The seven records moved to existing values:

- Coral health: Coral Bleaching, Brown Jelly, RTN, STN → `coral`.
- Pests: Aiptasia, Hydra, Planaria → `pest`.

Legacy aliases (`water` → `water_quality`, `plants` → `plant`) remain supported.

## Backward compatibility

- Slug changes preserve document `_id` and all references; only `slug.current` changed.
- Duplicate merges append dropped display names to `aliases`, so search/display continuity is retained.
- Redirects preserve old URLs.
- No document shape changed; no schema migration or Studio deploy was needed.

## Rollback

- Full export: `F:\AquaMind\backups\aquamind-production-full-20261130-115639.ndjson`
- SHA-256: `385db785e6ccacc2f1e4be95b81a2791c93cdecc70e9a5bbcc55363a57ff2103`
- Restore through the Sanity import workflow, then remove the remediation redirects and middleware if reverting the code as well.
