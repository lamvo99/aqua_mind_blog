# Data quality report

Read-only audit of `zeohjejw/production`, 2026-11-29. No Sanity document was created, patched or deleted.

Commands:

```bash
node --experimental-strip-types scripts/audit/content-quality.mjs
node scripts/audit/inspect-data.mjs
node scripts/audit/duplicate-plan.mjs
```

Evidence:

- `evidence/content-quality.json`
- `evidence/content-quality.md`
- `evidence/data-inspection.json`
- `evidence/duplicate-merge-plan.json`
- `evidence/duplicate-merge-plan.md`

## Snapshot

| Metric | Value |
| --- | ---: |
| Published records scanned | 526 |
| Affected records | 73 |
| Hard blockers | 3 |
| Review warnings | 80 |

## Rules

`lib/content-quality.ts` separates hard publish blockers from editorial review:

**Blockers**

- CJK characters in English editorial fields.
- Windows-1252/UTF-8 mojibake (`Ã…`, `â€…`, `â‚…`, `Â…`).
- Missing display name.
- Missing or invalid slug.

**Review**

- Scientific-name syntax/capitalisation.
- Redundant collection prefix in slug (`plant-`, `coral-`, `equip-`, `problem-`, …).
- Malformed CO₂ slug (`co-cylinder`).
- Coral-health or pest problem stored under `algae`.
- Missing space after a period (`lips.Active`).
- “a” before a vowel (`a orange body`).

## Findings by rule

| Rule | Severity | Count |
| --- | --- | ---: |
| `scientific-name-syntax` | review | 32 |
| `redundant-slug-prefix` | review | 31 |
| `article-a-before-vowel` | review | 8 |
| `coral-problem-labelled-algae` | review | 4 |
| `pest-problem-labelled-algae` | review | 3 |
| `cjk-in-english` | blocker | 2 |
| `malformed-co2-slug` | review | 1 |
| `invalid-slug` | blocker | 1 |
| `missing-space-after-period` | review | 1 |

## Confirmed blockers

| Record | Field | Issue |
| --- | --- | --- |
| `limnobium-laevigatum` (Frogbit) | excerpt | CJK characters where “uptake” belongs |
| `salvinia-cucullata` (Salvinia) | excerpt | CJK characters where “uptake” belongs |
| post `Slug neocaridina-shrimp-reproduction-cycle` | slug | Invalid slug containing a space and capitals |

These are live documents. They were **not** modified in this pass because a production content write needs an explicit editorial approval and a fresh export, and the post slug change needs a 301 from the old URL.

## Duplicate pairs

All 11 audit pairs are still present. The planner recommends one keep record and one drop record per duplicate, with reference counts and a proposed 301.

| Taxon | Keep (proposed) | Drop (proposed) | Drop references |
| --- | --- | ---: | ---: |
| Gasteropelecus sternicla | Silver Hatchetfish | Hatchetfish | 0 |
| Poecilia sphenops | Molly | Short-finned Molly | 0 |
| Caulastrea furcata | Trumpet Coral | Candy Cane Coral | 0 |
| Stylophora pistillata | Stylophora Coral | Cat’s Paw Coral | 0 |
| Pocillopora damicornis | Pocillopora | Cauliflower Coral | 0 |
| Favia favus | Favia Brain Coral | Honeycomb Brain Coral | 0 |
| Rotala rotundifolia | Rotala rotundifolia | Red Rotala | 32 |
| Neocaridina davidi | Cherry Shrimp (Red Trade Form) | Red Cherry Shrimp | 37 |
| Neritina natalensis | Nerite Snail | Zebra Nerite Snail | 14 |
| Caridina dennerli | Sulawesi Cardinal Shrimp | Sulawesi Red Cherry Shrimp | 0 |

`Neocaridina blue-diamond` and `neocaridina-golden-back-yellow` are **not** duplicates. They are distinct colour/trade forms and should stay as varieties. The planner marks them `variety-keep`.

### Required execution runbook (not executed)

1. Freeze editorial writes for the affected collections.
2. Export the dataset (`sanity dataset export`) and store the archive outside git.
3. Re-run the planner and confirm reference counts.
4. Replace every reference to the drop ID with the keep ID in a single transaction.
5. Append the drop display name to `commonNames[]`/`aliases[]` on the keep record.
6. Delete the drop document.
7. Add a permanent 301 from the drop slug to the keep slug.
8. Re-run the scanner and crawl the affected URLs.
9. Reindex/revalidate the affected routes.

## What is safe to fix first

The two CJK descriptions and the malformed post slug are small, reversible edits. They should be included in the first approved data write because they are unambiguous encoding/URL defects, not taxonomic judgement calls.

## CI integration

`npm run audit:content` should run the scanner in report-only mode on a schedule. Adding `--fail-on-blocker` turns it into a publish gate once the three current blockers are cleared.
