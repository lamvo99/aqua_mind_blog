# Data quality report

Read-only audit of `zeohjejw/production`, refreshed 2026-11-30.

Commands:

```bash
node --no-warnings --experimental-strip-types scripts/audit/content-quality.mjs
node scripts/audit/inspect-data.mjs
node scripts/audit/duplicate-plan.mjs
node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs
```

Evidence:

- `evidence/content-quality.json` / `.md`
- `evidence/data-inspection.json`
- `evidence/duplicate-merge-plan.json` / `.md`
- `evidence/affected-records-before.json`
- `evidence/data-remediation-manifest.json`
- `evidence/redirects-needed.json`
- `evidence/data-write-access-check.txt`
- `evidence/public-snapshot.txt`

## Snapshot

| Metric | Value |
| --- | ---: |
| Public records scanned | 531 |
| Affected records | 50 |
| Hard blockers | 3 |
| Review warnings | 55 |
| Public documents in snapshot | 1,286 |

The scanner now avoids false positives for valid genus-level names (`Palythoa spp.`), varieties (`Anubias barteri var. nana`) and cultivars (`Microsorum pteropus 'Narrow'`), and no longer flags “a unique/user” as an article error. That is why review warnings dropped from the earlier 80 to 55.

## Confirmed blockers

| Record | Field | Issue |
| --- | --- | --- |
| `limnobium-laevigatum` (Frogbit) | excerpt | CJK characters where “nutrient uptake” belongs |
| `salvinia-cucullata` (Salvinia) | excerpt | CJK characters where “nutrient uptake” belongs |
| post `Slug neocaridina-shrimp-reproduction-cycle` | slug | Invalid slug with a space and capitals |

## Prepared remediation manifest

The dry-run planner produced **18 field patches, 11 duplicate merges and 13 redirects** with zero warnings.

### Field patches

- 6 mechanical prose fixes: the two CJK excerpts, “A encrusting”, “A aromatic”, “a orange body”, `lips.Active`.
- 3 scientific-name formatting fixes: `'Mini'`, `'Super Red'`, `'Rosanervig'`.
- 2 slug repairs: malformed post slug and `co-cylinder` → `co2-cylinder`.
- 7 taxonomy corrections: 4 coral-health records to `coral`, 3 pest records to `pest`.

### Duplicate merges

All 11 taxonomic pairs are confirmed, with exact IDs and reference counts:

| Type | Keep | Drop | References |
| --- | --- | --- | ---: |
| species | Silver Hatchetfish (`gasteropelecus-sternicla`) | Hatchetfish (`gasteropelecus-sternicla-hatchetfish`) | 0 |
| species | Molly (`poecilia-sphenops-molly`) | Short-finned Molly (`poecilia-sphenops`) | 0 |
| coral | Trumpet Coral (`caulastrea-furcata`) | Candy Cane Coral (`candy-cane-coral`) | 0 |
| coral | Stylophora Coral (`stylophora-pistillata`) | Cat’s Paw Coral (`stylophora-pistillata-catspaw`) | 0 |
| coral | Pocillopora (`pocillopora`) | Cauliflower Coral (`cauliflower-coral`) | 0 |
| coral | Favia Brain Coral (`favia-favus`) | Honeycomb Brain Coral (`honeycomb-brain-coral`) | 0 |
| plant | Rotala rotundifolia (`rotala-rotundifolia`) | Red Rotala (`red-rotala`) | 32 |
| invertebrate | Cherry Shrimp (`neocaridina-davidi-cherry`) | Red Cherry Shrimp (`neocaridina-davidi`) | 37 |
| invertebrate | Nerite Snail (`neritina-natalensis`) | Zebra Nerite Snail (`vittina-natalensis`) | 14 |
| invertebrate | Sulawesi Cardinal Shrimp (`caridina-dennerli`) | Sulawesi Red Cherry Shrimp (`caridina-dennerli-red-cherry`) | 0 |
| problem | Ich (White Spot Disease) (`ich-white-spot-disease`) | White Spot Disease (Ich) (`white-spot-disease`) | 60 |

`neocaridina-blue-diamond` and `neocaridina-golden-back-yellow` are retained as distinct colour/trade forms. They are **not** merge candidates.

This resolves the earlier “11 pairs vs 12 candidates” discrepancy: there are 11 taxonomic pairs, 11 true merges, and 2 retained Neocaridina varieties (13 candidate records total). The Ich pair was missing from the earlier planner because it matched by title, not `scientificName`.

## Execution blocker

The local `SANITY_API_TOKEN` cannot authenticate mutations or dataset export:

- `POST /data/mutate/production` with `{ "mutations": [] }` → **HTTP 401**
- `GET /data/export/production` → **HTTP 401**

See `evidence/data-write-access-check.txt`. No mutation was attempted or performed. The token value is not printed or committed.

A read-only public snapshot was still captured outside Git:

- Path: `F:\AquaMind\backups\aquamind-public-snapshot-20261130-111034.ndjson`
- Documents: 1,286
- Bytes: 6,106,052
- SHA-256: `cd27be9e731e9ccee4650561ec5643536a141410d88dc6eae80d0e1c90186056`
- Limitation: this is a public-document logical snapshot, not the authenticated full dataset export (drafts/assets are not included).

A full affected-record snapshot also exists outside Git: `F:\AquaMind\backups\aquamind-affected-before-1796008674515.json`.

## Required execution command once a valid token exists

```bash
SANITY_API_TOKEN=<valid-editor-token> \
node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs \
  --execute --backup <fresh-full-dataset-export>
```

The script refuses to execute without a backup file larger than 1 MB and a verified write token, rewrites references before deleting duplicates, and verifies post-write IDs/fields/reference counts.

After execution:

1. Add the 13 redirects from `evidence/redirects-needed.json` to `next.config.js`.
2. Re-run the scanner until hard blockers = 0 and justified warnings = 0.
3. Re-run the duplicate planner; expected true merges = 0.
4. Crawl old and new URLs for one-hop 301s and 200 canonical targets.
5. Re-run sitemap/product tests and Preview QA.

## Review warnings intentionally not rewritten

- `redundant-slug-prefix` (31): existing indexed URLs. Rewriting 31 slugs is a separate, redirect-heavy migration; the route already namespaces the collection. These are cosmetic, not broken URLs. A batch slug migration should be planned with SEO ownership, not bundled into a content fix.
- Biological contradictions (Betta, Blue Devil, Oscar/Koi difficulty): require species-by-species source review. The audit’s examples are recorded; no blanket changes were applied.
- Remaining `article-a-before-vowel` matches are valid “a unique” phrases.
- Vietnamese trade names should move to `localNames` per record; this requires an editorial pass and is not a mechanical replacement.
