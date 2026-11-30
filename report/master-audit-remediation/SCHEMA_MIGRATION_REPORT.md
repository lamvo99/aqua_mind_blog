# Schema migration report

## Result

**No Sanity schema change and no production data mutation was performed.** The local `SANITY_API_TOKEN` is invalid for both mutation and export (HTTP 401), so the prepared data migration could not execute.

## Fields reused

The code and prepared migration use existing fields only:

- `slug.current`
- `excerpt`, `description`
- `scientificName`, `aliases`
- `category`
- `compatibleSpecies`, `compatiblePlants`, `compatibleInvertebrates`, `predatorPrey`, `relatedProblems`, etc.
- `post.slug`

No new schema type or field was required for the stocking review, diagnostic consolidation, save disclosure or offline notice.

## Prepared (not executed) data migration

`scripts/audit/remediate-data.mjs` will, once a valid token exists:

1. Patch 6 prose/encoding fields.
2. Patch 3 scientific-name cultivar formats.
3. Repair 2 slugs (`post`, `co-cylinder`).
4. Correct 7 problem categories using the existing `coral`/`pest` enum values.
5. Merge 11 duplicates:
   - rewrite every `{_ref: dropId}` to `{_ref: keepId}` in all referencing documents;
   - append the dropped display name to the keep record's `aliases`;
   - delete only after references are rewritten;
   - add one 301 per drop.
6. Verify post-write fields, deleted IDs and zero remaining references.

The exact manifest is in `evidence/data-remediation-manifest.json` and the redirect list in `evidence/redirects-needed.json`.

## Taxonomy model

`lib/problem-taxonomy.ts` already supports `coral` and `pest` alongside `fish`, `algae`, `water_quality`, `equipment`, `plant`, `invertebrate` and `other`. No enum widening was needed. The seven audited records can move to existing values:

- Coral health: Coral Bleaching, Brown Jelly Disease, RTN, STN → `coral`.
- Pests: Aiptasia, Hydra, Planaria → `pest`.

Legacy aliases (`water` → `water_quality`, `plants` → `plant`) remain supported.

## Backward compatibility

- Display-label helpers accept unknown values and fall back to title case.
- The stocking review keeps `validateStockingInput` and native inputs; the old numeric capacity API was removed only where it was used in this repo.
- The diagnostic redirect is permanent and preserves the legacy route as an entry point.
- No schema migration means no document-shape backward-compatibility risk.

## Required for execution

1. A valid Sanity Editor/Deploy token.
2. A fresh authenticated dataset export larger than 1 MB.
3. A quiet editorial window.
4. Then run the command in `RELEASE_REPORT.md`, add the 13 redirects and re-run the data/scanner/crawl gates.

## Rollback

- Code: revert `45f544a`.
- Data: restore from the full export plus the public/affected snapshots listed in `DATA_QUALITY_REPORT.md`.
- Redirects: remove the 13 prepared entries.
