# WAVE 1 ACTUAL REMEDIATION REPORT

**Task:** `AQUAMIND_WAVE1_ACTUAL_REMEDIATION_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`  
**Branch/HEAD:** `gsc-p1-release-2026-11-24` / `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`  
**Sanity dataset:** `production`  
**Production site:** `https://www.aquamind.life` (no code deployment in this task)

---

## 1. Status

**COMPLETED LOCALLY — Sanity content published; code/redirect release pending.**

> **Post-release update (2026-11-26):** released in commit `2af845c98b610daa340cd02fbb86e0c61db1ed25`; Vercel Production deployment `8077004762` succeeded; live QA on `https://www.aquamind.life` passed (0 failures). See `report/gsc-wave-1-release-2026-11-26/`.

| Area | Result |
|---|---|
| Approved groups executed | **W1-09 Aquasoil, W1-10 Cherry Shrimp** |
| Held groups mutated | **0** |
| Content migration rows applied | **3 document mutations** (W1-09 primary, W1-10 primary, W1-10 secondary) |
| Sanity field/link mutations applied | **29 / 29 succeeded, 0 failed** |
| W1-10 internal-link sources updated | **32 / 32 verified** |
| W1-09 internal-link source updated | **1 / 1 verified** |
| Blocked rows skipped | **2** (W1-10 aliases, W1-10 `reviewStatus`) |
| Active Wave 1 redirects (local code) | **2** (301 only for W1-09/W1-10) |
| Sitemap | **587 URLs**; two primaries included, two secondaries excluded |
| Held-group URLs | **9 secondaries remain 200/self-canonical/in sitemap** |
| TypeScript / lint / focused tests / build | **PASS / PASS / 11/11 / PASS** |
| Full suite | **628 passed / 5 failed** — all five are the documented baseline; no new failure |
| Commit / push / merge / deploy | **None** |
| Production code/redirects | **Unchanged** (Sanity content is published) |

This task does **not** claim that Google will index any URL. Indexing remains a search-engine decision.

---

## 2. Gate resolution and scope

The task authorised only the two groups already marked `READY_FOR_APPROVAL` in `report/gsc-wave-1-master-implementation/` and the Wave 1B matrices.

- **W1-09 Aquasoil:** primary `/equipment/aquarium-soil-substrate`; secondary `/equipment/aquasoil-substrate`.
- **W1-10 Cherry Shrimp:** primary `/invertebrates/neocaridina-davidi`; secondary `/invertebrates/neocaridina-davidi-cherry`.

No mutation was made to W1-01..W1-08 or W1-11. Their redirects remain disabled, their pages remain 200/self-canonical, and their URLs remain in the sitemap.

---

## 3. Content migration applied

Exact before/after values are also recorded in `evidence/sanity-mutation-plan.json`, `content-migration-applied.json`, and `content-migration-applied.csv`.

### 3.1 W1-09 — `IlX7xILobrukz7d5JnvloE` (`/equipment/aquarium-soil-substrate`)

| Row | Before | After | Status |
|---|---|---|---|
| Aliases | `null` | `["Aquasoil", "Aqua Soil"]` | APPLIED |
| Excerpt / selection guidance | `Active buffering substrates like ADA Amazonia, Tropica Soil, or Controsoil that lower pH and provide nutrients for planted tanks. Essential for soft-water plant setups.` | `Active buffering substrates such as ADA Aqua Soil, Tropica Aquarium Soil, or Controsoil lower pH and provide nutrients for planted tanks. Choose by tank size, buffering strength and grain size.` | APPLIED |
| High-tech framing | Secondary page said “Essential for high-tech aquascaping”; primary had no high-tech use-case line | Added pros item: `Suitable for high-tech aquascaping` | APPLIED |
| Generic/trade-label identity | `brand=null`, `model=null`; generic category record | Preserved; no brand/model or product-specific claim added | NO CHANGE |
| Duplicate generic description | Secondary page had a thinner duplicate description | Secondary removed from generated lists and redirected; its document is retained for rollback | APPLIED |

### 3.2 W1-10 — `invertebrate-neocaridina-davidi` (`/invertebrates/neocaridina-davidi`)

| Row | Before | After | Status |
|---|---|---|---|
| Trade-name continuity | Overview described the species and colour morphs but did not restate the trade-form relationship | Added: `The red "Cherry Shrimp" trade form is one of these colour morphs, not a separate species; the species-level care on this page applies to it.` | APPLIED |
| Earlier source history | Primary water section had current ranges only | Added: `Earlier trade-form sources listed pH 6.5–7.5 and 18–26 °C. Those values are retained as source history only; the species-level ranges above remain the care reference.` | APPLIED |
| Related posts | 2 refs: `how-to-set-up-a-neocaridina-shrimp-tank`, `how-to-cycle-a-shrimp-tank` | 4 refs: the original two plus `the-easiest-aquarium-fish-for-beginners` and `20-30l-nano-aquarium-the-perfect-choice-for-beginners` | APPLIED |
| Duplicate care sections | Primary and secondary both carried care/parameter sections | Species-level primary care retained; secondary care was not copied into the primary; secondary retained for redirect/rollback | APPLIED |
| Aliases | Existing aliases: `Red Cherry Shrimp`, `RCS`, `Cherry Red Shrimp`, `Cherry Shrimp`, `Caridina davidi` | Preserved. Proposed `Cherry Shrimp (Red Trade Form)` was **not** added because the row is marked `BLOCKED_BY_EDITORIAL_DECISION` | SKIPPED |
| `reviewStatus` | `null` | Proposed `IN_REVIEW` was **not** applied because the row is marked `BLOCKED_BY_EDITORIAL_DECISION` | SKIPPED |

### 3.3 W1-10 — `5oQB2MZ7gmZXjdwFqSs4kl` (`/invertebrates/neocaridina-davidi-cherry`)

| Row | Before | After | Status |
|---|---|---|---|
| Related posts | `the-easiest-aquarium-fish-for-beginners`, `20-30l-nano-aquarium-the-perfect-choice-for-beginners` | `[]` — both refs moved to the primary so post pages link to the canonical record | APPLIED |
| Document | Published trade-form record | Retained, not deleted; now a 301 source | NO DELETE |

### 3.4 Skipped rows

| Group | Document | Field | Reason |
|---|---|---|---|
| W1-10 | `invertebrate-neocaridina-davidi` | `aliases` | `BLOCKED_BY_EDITORIAL_DECISION` in the approved Sanity mutation package; existing aliases already preserve both trade terms. |
| W1-10 | `invertebrate-neocaridina-davidi` | `reviewStatus` | `BLOCKED_BY_EDITORIAL_DECISION`; no review-status change was made. |

---

## 4. Sanity mutations and publication status

All writes went to the **published** documents in the production dataset. No draft was created or published.

| Document | Fields | `_rev` before | `_rev` after | `_updatedAt` after | Status |
|---|---|---|---|---|---|
| `IlX7xILobrukz7d5JnvloE` (W1-09) | `aliases`, `excerpt`, `pros` | `sebdKYryWZgYP2rm3nnvlu` | `SX9zd7vNby3Sw1BdAtS11u` | `2026-11-26T02:39:12Z` | PUBLISHED |
| `invertebrate-neocaridina-davidi` (W1-10) | `relatedPosts`, `knowledgeBody` | `H7ydt045wGXQqlBbVxxcYb` | `QrIEUoYy3d5CBif391K47P` | `2026-11-26T02:39:14Z` | PUBLISHED |
| `5oQB2MZ7gmZXjdwFqSs4kl` (W1-10) | `relatedPosts` | `6qLw2pLgYP1DIYD0rlNgTY` | `SX9zd7vNby3Sw1BdAtS1te` | `2026-11-26T02:39:16Z` | PUBLISHED |

The remaining **26** link mutations are recorded individually in `evidence/sanity-mutation-log.json` with each document ID, `_rev` before/after, `_updatedAt` before/after, field list and `APPLIED` status.

- Total mutations: **29**
- Succeeded: **29**
- Failed: **0**
- Before-snapshot: `evidence/sanity-before.json`
- After-snapshot: `evidence/sanity-after.json`
- Mutation log: `evidence/sanity-mutation-log.json`

The Sanity client did not return a transaction ID in its `commit()` result; the immutable document revision IDs and timestamps above are the recorded mutation identifiers. No token or secret is stored in any artifact.

---

## 5. Internal links

### 5.1 W1-10: 32 sources

| Family | Count | Change |
|---|---:|---|
| Species compatibility refs | 26 | 20 `compatibleInvertebrates` refs replaced with the primary ID; 5 duplicates removed where the primary was already present; Oscar’s `predatorPrey` ref replaced with the primary ID |
| Setup collections | 4 | `beginner-freshwater`, `beginner-invertebrates`, `nano-aquarium`, `shrimp-aquarium` now render the canonical record in the secondary’s slot |
| Post | 1 | `/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners` now receives the primary record via `getDatabaseItemsReferencingPost`; the secondary’s post refs were cleared |
| Invertebrate listing | 1 | `/invertebrates` renders the canonical record once; no secondary link |

**Duplicate removals (primary already present):** `betta-macrostoma`, `botia-almorhae`, `microdevario-kubotai`, `hyphessobrycon-pulchripinnis`, `xiphophorus-maculatus`.

**Reference integrity:** `evidence/reference-integrity.json` — 35 species reference the primary; **0 duplicate primary refs**; **0 secondary refs**.

### 5.2 W1-09: 1 source

- `/equipment` now renders `/equipment/aquarium-soil-substrate` in the secondary’s slot; `/equipment/aquasoil-substrate` is absent from the listing.

### 5.3 Verification

`evidence/internal-link-verification-after.csv` contains **33 rows** (32 W1-10 + 1 W1-09): all fetched 200, all have **zero** occurrences of the secondary slug and a positive occurrence of the canonical path. **33 / 33 PASS.**

Note: the shared `RelatedArticles` component displays three related posts. The primary W1-10 document stores all four migrated post refs; the “Nano Aquarium” post is the fourth and is therefore stored but not visible in that three-item module. This is a display cap, not a missing Sanity migration.

---

## 6. Redirects, canonical, robots and sitemap

Local `next start` on port 3100 after a clean build (`NEXT_DIST_DIR=.next-wave1`):

| Check | Result |
|---|---|
| `/equipment/aquasoil-substrate` | **301** → `http://localhost:3100/equipment/aquarium-soil-substrate` |
| `/invertebrates/neocaridina-davidi-cherry` | **301** → `http://localhost:3100/invertebrates/neocaridina-davidi` |
| `/equipment/aquarium-soil-substrate` | 200, self-canonical, no `noindex`, new excerpt + high-tech pros |
| `/invertebrates/neocaridina-davidi` | 200, self-canonical, no `noindex`, trade-name/source-history blocks present |
| Sitemap | 200; **587 URLs** (was 589); both primaries included; both secondaries excluded |
| Existing P1 redirects | 308 preserved: `/tools/setup-planner` → `/setup-planner`, `/plants/java-moss` → `/plants/taxiphyllum-barbieri`, `/corals/acan-lords` → `/corals/acan-lord` |
| Unknown route | 404 |
| All 22 Wave 1 URLs | **22 / 22 PASS**: 11 primaries 200/self-canonical/in sitemap; 2 active secondaries 301/excluded; 9 held secondaries 200/self-canonical/in sitemap |

Evidence:

- `evidence/redirect-verification-after.csv`
- `evidence/wave1-22-url-verification-after.csv`
- `evidence/wave1-22-url-verification-after.json`
- `evidence/local-verification.json`

---

## 7. Code changes prepared

| File | Change |
|---|---|
| `lib/wave1-redirects.json` | W1-09/W1-10 set to `READY_FOR_ACTIVATION` with `contentMigrated=true`, factual/editorial flags true; the other 9 groups unchanged |
| `lib/wave1-redirects.ts` | Added database/collection item substitution; active redirect returns `statusCode: 301` |
| `next.config.js` | Maps active groups to `statusCode: 301`; comment updated; other 9 groups remain inactive |
| `lib/database.ts` | `getDatabaseList` and `getDatabaseCompareItems` now substitute active redirect sources with the canonical record, preserving capped collection visibility |
| `app/sitemap.ts` | Already wired by the prior master task to filter enabled redirect sources; no additional change in this task |
| `tests/wave1-redirects.test.ts` | 11 tests: exactly two active groups, 301 mapping, held groups disabled, sitemap filtering, in-place canonical substitution |

No schema, dependency, database V1 or unrelated content change.

---

## 8. Tests and build

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **exit 0** |
| Lint | `npm run lint` | **exit 0** |
| Focused Wave 1 tests | `npx vitest run tests/wave1-redirects.test.ts` | **11 / 11 pass** |
| Full suite | `npm test -- --maxWorkers=2` | **628 passed / 5 failed** (52 passed files / 5 failed files) |
| Clean production build | `NEXT_DIST_DIR=.next-wave1 npm run build` | **exit 0** |

Baseline failures in the full suite (all pre-existing; none reference the changed files):

1. `tests/search.test.ts` — suite import error: cannot find `@/lib/search` (file absent on this baseline).
2. `tests/compare.test.ts` — `compare config > covers all four database types`.
3. `tests/compatibility.test.ts` — `known compatible pair with no other issues → ok severity`.
4. `tests/phase9-ux.test.ts` — `each category has a count` and `all databaseNav hrefs are valid routes`.
5. `tests/spec10n-integration.test.ts` — `compatibility-checker query dereferences the entry ref`.

No test was deleted, skipped, weakened or rewritten. The first local build used the existing `.next` cache and served stale Sanity content; a clean build into `.next-wave1` after the mutations produced the verified output. Logs: `evidence/tsc.log`, `lint.log`, `focused-tests.log`, `full-tests.log`, `build.log`, `build-clean.log`.

---

## 9. Git state and preservation

- Worktree before this task: **73** status entries (pre-existing Phase 3, problem-triage and Wave 1 files).
- Worktree after this task: **74** entries — the original 73 are preserved; the only new entry is `lib/database.ts`.
- Files changed by this task inside the worktree:
  - `lib/database.ts`
  - `lib/wave1-redirects.json`
  - `lib/wave1-redirects.ts`
  - `next.config.js`
  - `tests/wave1-redirects.test.ts`
  - `app/sitemap.ts` (already modified by the prior Wave 1 master task; unchanged here)
- No commit, push, merge, branch creation, deploy, reset, clean, stash, force-push or destructive checkout.
- The root checkout was not reset or committed. Root status before the final report files was **694** entries (674 pre-existing per the prior checkpoint + 20 new evidence files); final root status is **700** entries after adding the consolidated report/checkpoint/CSVs and updating the Wave 1 report paths.
- Temporary build output `.next-wave1` and temporary helper scripts were removed after verification.
- `tsconfig.json` was restored after Next.js modified it during the build; it is clean.

### Exact release recommendation (not executed)

Source release from `tmp/core-impl-worktree`:

```text
git add lib/database.ts lib/wave1-redirects.json lib/wave1-redirects.ts next.config.js app/sitemap.ts tests/wave1-redirects.test.ts
```

Do **not** stage `package.json`, the worktree `report/` changes, `lib/phase3-data-quality.ts`, the Phase 3/problem-triage reports, or any other pre-existing worktree entry.

Reports in the root checkout:

```text
report/gsc-wave-1-actual-remediation/
report/AQUA_BLOG_CURRENT_STATE.md
report/gsc-wave-1-master-implementation/WAVE_1_MASTER_IMPLEMENTATION_REPORT.md
report/gsc-wave-1-master-implementation/CHECKPOINT.md
```

A separate release task remains required to commit, push, deploy and verify the production redirects/sitemap. Until then, **production code and redirects are unchanged**.

---

## 10. Final status

- **Completed locally:** yes.
- **Sanity content published:** yes (production dataset).
- **Code released/deployed:** no.
- **Production redirects active:** no (local code only).
- **Production indexing guaranteed:** no; never claimed.

The two approved groups are now complete as far as the authorised content, Sanity, link and local verification work allows. The remaining nine Wave 1 groups stay untouched and gated.
