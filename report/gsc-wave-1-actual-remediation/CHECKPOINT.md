# Checkpoint — Wave 1 Actual Remediation

**Task:** `AQUAMIND_WAVE1_ACTUAL_REMEDIATION_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **COMPLETED LOCALLY — Sanity content published; code/redirect release pending**  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`  
**Branch/HEAD:** `gsc-p1-release-2026-11-24` / `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`  
**Sanity dataset:** `production`

> **Post-release update (2026-11-26):** released in commit `2af845c98b610daa340cd02fbb86e0c61db1ed25`; Vercel Production deployment `8077004762` succeeded; live QA passed. See `report/gsc-wave-1-release-2026-11-26/`.

---

## 1. Final state

| Item | Result |
|---|---:|
| Approved groups executed | 2 (W1-09, W1-10) |
| Held groups mutated | 0 |
| Sanity mutations applied | 29 / 29 |
| Sanity mutation failures | 0 |
| Content document mutations | 3 |
| W1-10 link/reference mutations | 26 |
| W1-10 link sources verified | 32 / 32 |
| W1-09 link sources verified | 1 / 1 |
| Blocked rows skipped | 2 |
| Active local Wave 1 redirects | 2 (301) |
| Sitemap URLs | 587 (was 589) |
| All 22 Wave 1 URLs re-verified | 22 / 22 PASS |
| TypeScript / lint | PASS / PASS |
| Focused tests | 11 / 11 PASS |
| Full suite | 628 PASS / 5 baseline failures |
| Build | PASS |
| Commit / push / merge / deploy | None |
| Production code/redirects | Unchanged |

---

## 2. Exact changes

### W1-09 — `IlX7xILobrukz7d5JnvloE`

- `aliases`: `null` → `["Aquasoil", "Aqua Soil"]`
- `excerpt`: replaced with the exact approved selection/sizing copy
- `pros`: added `Suitable for high-tech aquascaping`
- `brand`/`model`: verified null; no product claim added
- Secondary `/equipment/aquasoil-substrate`: 301 → primary; removed from generated lists and sitemap

### W1-10 — primary `invertebrate-neocaridina-davidi`

- `knowledgeBody.overview`: added the trade-form continuity note
- `knowledgeBody.waterParameters`: added the earlier-source history note
- `relatedPosts`: 2 → 4 refs (added the two posts migrated from the secondary)
- Existing aliases preserved; blocked `aliases` and `reviewStatus` rows skipped

### W1-10 — secondary `5oQB2MZ7gmZXjdwFqSs4kl`

- `relatedPosts`: 2 → `[]` after migration to the primary
- Document retained for redirect/rollback; `/invertebrates/neocaridina-davidi-cherry` → 301

### Links

- 26 species references updated (20 replacements, 5 duplicate removals, 1 Oscar predator-prey replacement)
- 4 generated collections now render the canonical record in the secondary’s slot
- 1 post page and 1 invertebrate listing now link to the canonical record
- Reference integrity: 35 species reference the primary; 0 duplicate primary refs; 0 secondary refs

---

## 3. Evidence paths

Root: `F:\AquaMind\aqua_mind_blog\report\gsc-wave-1-actual-remediation\`

| File | Contents |
|---|---|
| `WAVE_1_ACTUAL_REMEDIATION_REPORT.md` | Consolidated report |
| `CHECKPOINT.md` | This file |
| `content-migration-applied.json` / `.csv` | Rows applied, skipped, before/after |
| `evidence/sanity-mutation-plan.json` | Exact dry-run plan |
| `evidence/sanity-before.json` | Pre-write snapshots |
| `evidence/sanity-after.json` | Post-write records and reference graph |
| `evidence/sanity-mutation-log.json` | 29 mutations with document IDs, revisions, timestamps, status |
| `evidence/reference-integrity.json` | 35 species / 0 duplicates / 0 secondary refs |
| `evidence/local-verification.json` | 33 source pages + primary content checks |
| `evidence/internal-link-verification-after.csv` | 33 source rows, all PASS |
| `evidence/redirect-verification-after.csv` | W1 + P1 redirect checks |
| `evidence/wave1-22-url-verification-after.csv` / `.json` | All 22 Wave 1 URLs |
| `evidence/tsc.log`, `lint.log`, `focused-tests.log`, `full-tests.log` | Test/build logs |
| `evidence/build.log`, `build-clean.log` | Build logs |
| `evidence/server*.log` | Local runtime logs |

---

## 4. Baseline test failures (pre-existing, not introduced)

- `tests/search.test.ts` — missing `@/lib/search` import
- `tests/compare.test.ts` — four-vs-five database types
- `tests/compatibility.test.ts` — `ok` severity expectation
- `tests/phase9-ux.test.ts` — category count and `databaseNav` route prefixes
- `tests/spec10n-integration.test.ts` — old compatibility-checker query text

No changed file is referenced by these failures. `tests/wave1-redirects.test.ts` passes 11/11.

---

## 5. Git / safety

- Worktree status before: **73** entries.
- Worktree status after: **74** entries; the original 73 are preserved; only `lib/database.ts` is newly modified.
- No staging, commit, push, merge, branch creation, deploy, reset, clean, stash, force-push or destructive checkout.
- Temporary `.next-wave1` and helper scripts removed.
- `tsconfig.json` restored after a Next.js build side effect; clean.
- Root checkout was not reset; only report files were added/updated.

### Release recommendation (not executed)

Source files:

```text
lib/database.ts
lib/wave1-redirects.json
lib/wave1-redirects.ts
next.config.js
app/sitemap.ts
tests/wave1-redirects.test.ts
```

Do not stage the pre-existing `package.json`, worktree `report/` changes, Phase 3/problem-triage files, or any other unrelated worktree entry.

---

## 6. Status boundary

- **Sanity content:** published.
- **Local code/redirects:** verified.
- **Production code/redirects:** unchanged; no release yet.
- **Production indexing:** not guaranteed; no claim made.
- **Next step:** separately authorised release task to commit/push/deploy the six source files and verify production redirects, canonicals, sitemap and links.
