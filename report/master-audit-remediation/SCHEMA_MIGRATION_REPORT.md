# Schema migration report

## Result

**No Sanity schema change and no production migration was performed in this branch.**

The task permits schema extensions, but every field must be consumed by a real feature and migrated safely. The remediation in this pass is code-only: metadata, rendering, labels, units, rate limiting, audit tooling and UI copy. None of it requires a schema change.

## Fields already present and reused

The detail and utility work relies on existing fields, including:

- Species: `waterType`, `sizeCm`, `tankSizeMinL`, `minTankLengthCm`, `minTankWidthCm`, `tempMinC/MaxC`, `phMin/Max`, `ghMin/Max`, `temperament`, `waterZone`, `schooling`, `diet`, `isPredator`, `compatibleSpecies`, `incompatibleSpecies`, `predatorPrey`.
- Corals/plants/invertebrates/equipment: the care fields already projected by `lib/database.ts` and `lib/compare.ts`.
- Problems: `category`, `symptoms`, `excerpt`.
- Posts: `body`, `publishedAt`, `author`, `categories`, `tags`.
- Social/meta: `seo.metaTitle`, `seo.metaDescription`, `mainImage`.

## Proposed migrations (not executed)

| Migration | Why it is needed | Risk | Prerequisite |
| --- | --- | --- | --- |
| `commonNames[] {lang,name,isPrimary}` backfill | Merge duplicate display names without deleting valid local names | Low–medium | Duplicate approval + dataset export |
| Canonical enums (`waterType: marine`, difficulty rank, placement multi-select, problem taxonomy) | Remove duplicate/raw values from filters and cards | Medium | Per-collection mapping review and dry-run counts |
| `completenessScore` / `editorialStatus` | Gate thin pages and unpublished editorial context | Medium | Editorial workflow decision |
| `reviewedBy`, `reviewedAt`, `sources[]` | Show real E-E-A-T signals only when a reviewer/source exists | Medium | Named reviewer and source records |
| Shrimp/reef/predator/pond fields | Unlock new vertical tools | High | Verified sources, formulas, product composition |
| `redirect {from,to,statusCode}` | Data-driven 301s for merged records/slug changes | Medium | Reference migration + crawl verification |

## Why no migration was run

1. The duplicate merges are live, destructive changes (delete + reference rewrite) and need explicit editorial approval and a fresh export.
2. The two CJK blockers and malformed post slug are unambiguous, but patching production Sanity changes live pages before a deployment; the safe sequence is approval → export → patch → redirect → verify.
3. Adding the proposed fields without a consuming feature would create dead schema, which the task explicitly forbids.

## Backward compatibility

All code changes are additive:

- `lib/site.ts` re-exports the existing canonical constant through `lib/listing-seo.ts`; no consumer break.
- Display-label helpers accept `null`/unknown values and fall back to readable title case.
- Reading time falls back to hiding the label, never to a fabricated number.
- Comment sanitisation and rate limiting preserve the existing request/response contract.
- The compatibility checker keeps its URL parameters and adds a unit-system selector with value conversion.

## Rollback

This branch can be reverted as a whole. No production data changed, so there is no data rollback to perform for this pass.
