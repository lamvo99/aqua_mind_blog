# Data quality report

Production dataset `zeohjejw/production`, remediated 2026-11-30. All mutations were executed with a fresh full export and post-write verification.

## Final scanner result

Command: `node --no-warnings --experimental-strip-types scripts/audit/content-quality.mjs`

| Metric | Before | After |
| --- | ---: | ---: |
| Records scanned | 531 | 520 |
| Affected records | 50 | **0** |
| Hard blockers | 3 | **0** |
| Review warnings | 55 | **0** |
| Duplicate merges | 11 planned | **0 planned / 0 remaining** |

Evidence: `evidence/content-quality.json`, `evidence/content-quality.md`, `evidence/duplicate-merge-plan.json`.

## Backup

- Path: `F:\AquaMind\backups\aquamind-production-full-20261130-115639.ndjson`
- Bytes: 6,276,975
- SHA-256: `385db785e6ccacc2f1e4be95b81a2791c93cdecc70e9a5bbcc55363a57ff2103`
- Documents: 1,305 (includes drafts)
- Verified: file exists, first line parses as JSON, export checksum recorded.

A public read-only snapshot also exists at `F:\AquaMind\backups\aquamind-public-snapshot-20261130-111034.ndjson` (1,286 docs).

## Executed changes

### 1. Field patches (18)

| Record | Change |
| --- | --- |
| `limnobium-laevigatum` | CJK `nutrient吸收` → `nutrient uptake` |
| `salvinia-cucullata` | CJK `nutrient吸收` → `nutrient uptake` |
| `briareum-asbestinum` | `A encrusting` → `An encrusting` |
| `limnophila-aromatica` | `A aromatic` → `An aromatic` |
| `pseudocheilinus-hexataenia` | `on a orange body` → `on an orange body` |
| `salarias-fasciatus` | `lips.Active` → `lips. Active` |
| `alternanthera-reineckii-mini` | `Alternanthera reineckii Mini` → `… 'Mini'` |
| `ludwigia-super-red` | `Ludwigia sp. Super Red` → `… 'Super Red'` |
| `scarlet-temple` | `Alternanthera reineckii Rosanervig` → `… 'Rosanervig'` |
| post `Slug neocaridina-shrimp-reproduction-cycle` | → `neocaridina-shrimp-reproduction-cycle` |
| `co-cylinder` | → `co2-cylinder` |
| 7 problem records | Algae → `coral` (4) / `pest` (3) |

### 2. Duplicate merges (11 + 3 canonical corrections)

All 11 audited pairs were merged. References were rewritten before deletion and verified to be zero.

| Type | Final canonical | Deleted |
| --- | --- | --- |
| species | Silver Hatchetfish (`gasteropelecus-sternicla`) | Hatchetfish |
| species | Short-finned Molly (`poecilia-sphenops`) | Molly (`poecilia-sphenops-molly`) |
| coral | Trumpet Coral (`caulastrea-furcata`) | Candy Cane Coral |
| coral | Stylophora Coral (`stylophora-pistillata`) | Cat’s Paw Coral |
| coral | Pocillopora (`pocillopora`) | Cauliflower Coral |
| coral | Favia Brain Coral (`favia-favus`) | Honeycomb Brain Coral |
| plant | Rotala rotundifolia (`rotala-rotundifolia`) | Red Rotala |
| invertebrate | Red Cherry Shrimp (`neocaridina-davidi`) | Cherry Shrimp trade-form record |
| invertebrate | Zebra Nerite Snail (`vittina-natalensis`) | Nerite Snail (`neritina-natalensis`) |
| invertebrate | Sulawesi Cardinal Shrimp (`caridina-dennerli`) | Sulawesi Red Cherry Shrimp |
| problem | Ich (White Spot Disease) (`ich-white-spot-disease`) | White Spot Disease (Ich) |

Three canonical decisions were corrected after the first merge pass because the initial planner preferred a trade-form/synonym record over the more complete, more referenced species record:

- `invertebrate-neocaridina-davidi` restored; `5oQB2MZ7gmZXjdwFqSs4kl` deleted; 37 refs rewritten.
- `invertebrate-vittina-natalensis` restored; `5oQB2MZ7gmZXjdwFqSs8fJ` deleted; 29 refs rewritten.
- `species-poecilia-sphenops` restored; `PZ8Kai1VvEL468NS2LLaqK` deleted; 0 refs.

Aliases from both records were retained on the canonical record.

Neocaridina `blue-diamond` and `golden-back-yellow` were retained as distinct colour/trade varieties.

### 3. Slug prefix cleanup (26)

Removed redundant `coral-`, `plant-`, `equip-`, `problem-` prefixes and verified every target slug. Examples:

- `coral-gorgonian` → `gorgonian`
- `equip-co2-diffuser` → `co2-diffuser`
- `plant-java-fern-windelov` → `java-fern-windelov`
- `problem-coral-bleaching` → `coral-bleaching`

Evidence: `evidence/slug-prefix-manifest.json`, `evidence/slug-prefix-execution.txt`.

## Redirects

38 static remediation redirects are active in `lib/remediation-redirects.json` (merged duplicates + de-prefixed slugs + `co-cylinder`). The malformed post slug is handled by `middleware.ts` because Next cannot match a literal space in a static redirect. Wave 1 adds the `neocaridina-davidi-cherry → neocaridina-davidi` redirect.

- Static redirect verification: **37/37 pass** (encoded post URL checked separately by middleware).
- Post middleware redirect: **pass**.
- No chains or loops; superseded Wave 1 groups are marked and cannot activate.

## Verification

- `scripts/audit/verify-remediation.mjs` → **DATA VERIFICATION PASS**
- Scanner → **0 blockers, 0 warnings**
- Duplicate planner → **0 merges**
- All 18 patches re-fetched and matched.
- All deleted IDs absent; zero references remain.
- All redirect targets return 200 with the expected content.
- Full sitemap crawl: 597/597 local and Preview.

Evidence: `evidence/data-verification.json`, `evidence/data-route-check.json`, `evidence/redirect-verification.json`.

## Remaining editorial notes

- 31 redundant-slug warnings are resolved (26 true prefixes; 5 semantic `fish-`/`plant-` problem slugs were correctly not treated as redundant).
- Biological contradictions and Vietnamese trade-name placement remain editorial review items; no unverified blanket rewrite was applied.
- The full export remains outside Git for rollback.
