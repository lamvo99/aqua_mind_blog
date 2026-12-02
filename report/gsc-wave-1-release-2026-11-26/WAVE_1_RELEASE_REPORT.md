# WAVE 1 RELEASE & PRODUCTION QA REPORT

**Task:** `AQUAMIND_WAVE1_RELEASE_AND_PRODUCTION_QA_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **RELEASED & VERIFIED IN PRODUCTION**  
**Commit:** `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Release branch:** `release/wave1-2026-11-26`  
**Production alias:** `https://www.aquamind.life`

---

## 1. Executive summary

The already-applied W1-09 Aquasoil and W1-10 Cherry Shrimp remediation is now released and verified live.

| Item | Result |
|---|---|
| Files committed | **6** allowlisted files only |
| Diff | **+459 / -3** |
| Commit | `2af845c98b610daa340cd02fbb86e0c61db1ed25` |
| Main update | `d11640e..2af845c` fast-forward, no force push |
| Vercel Preview deployment | `8076982080`, success |
| Vercel Production deployment | `8077004762`, success |
| Production alias | `https://www.aquamind.life` |
| W1-09 secondary | **301** → `/equipment/aquarium-soil-substrate` |
| W1-10 secondary | **301** → `/invertebrates/neocaridina-davidi` |
| Production sitemap | **588 URLs**; primaries present, secondaries absent |
| W1-10 internal links | **32 / 32 PASS** |
| W1-09 internal link | **1 / 1 PASS** |
| Wave 1 URL QA | **22 / 22 PASS** |
| P1 redirects | **3 / 3 PASS** |
| Unknown URL | **404** |
| TypeScript / lint / focused tests / build | PASS / PASS / 11/11 / PASS |
| Full suite | **650 passed / 5 failed** — all five known baseline failures |
| Unrelated changes staged/committed | **None** |
| Active worktree pre-existing entries | **74 preserved** |

Google recrawl/indexing is **not guaranteed** by deployment. The technical remediation is live and eligible for recrawl.

---

## 2. Release-state adaptation

The active implementation worktree was still at `c4a54a2` with **74 pre-existing uncommitted entries**. `origin/main` had advanced to `d11640e` because of the separately released reef-dosing feature.

To avoid mixing the 74 entries and to preserve the reef-dosing release:

- A clean release worktree was created at `tmp/wave1-release-worktree` from **current `origin/main` (`d11640e`)**.
- Only the six allowlisted files were copied/changed.
- `app/sitemap.ts` was combined so it keeps the reef-dosing `/tools/reef-dosing` entry **and** adds the Wave 1 source filter.
- No merge commit, rebase of the active worktree, force push, stash, reset, clean or destructive checkout was used.
- The active worktree remains untouched at `c4a54a2` with its 74 entries.

This was a release rebase onto the current main, not an improvised merge.

---

## 3. Exact commit and files

**Commit:** `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Message:** `fix(seo): release Wave 1 aquasoil and shrimp redirects`  
**Parent:** `d11640e` (reef-dosing release)

| File | Change |
|---|---|
| `lib/database.ts` | Applies active Wave 1 canonical substitution to `getDatabaseList` and `getDatabaseCompareItems` |
| `lib/wave1-redirects.json` | W1-09/W1-10 `READY_FOR_ACTIVATION`; other nine groups unchanged and disabled |
| `lib/wave1-redirects.ts` | 301 mapping; sitemap source filter; canonical substitution helper |
| `next.config.js` | Maps the two active groups to `statusCode: 301`; P1 redirects intact |
| `app/sitemap.ts` | Filters enabled redirect sources; preserves `/tools/reef-dosing` |
| `tests/wave1-redirects.test.ts` | 11 tests: two active groups, 301s, held groups, sitemap, list substitution |

Staged diff: **6 files, 459 insertions, 3 deletions.** No `package.json`, lockfile, report, Phase 3/problem-triage file, or unrelated content was staged.

### `lib/database.ts` dependency

The file is **required** for the W1-09/W1-10 link update:

- Four generated collections (`beginner-freshwater`, `beginner-invertebrates`, `nano-aquarium`, `shrimp-aquarium`) and the `/invertebrates` and `/equipment` listings are built from database queries.
- Without the canonical substitution, those pages would continue to generate links to the two secondary URLs even after the 301s went live.
- The substitution puts the canonical record in the secondary’s slot and removes the duplicate canonical entry, preserving the 18-item collection display cap.
- The diff is limited to the import and two return statements; no unrelated hunk.

---

## 4. Validation

| Check | Command | Exit | Result |
|---|---|---:|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **0** | PASS |
| Lint | `npm run lint` | **0** | PASS |
| Focused Wave 1 | `npx vitest run tests/wave1-redirects.test.ts` | **0** | **11 / 11 PASS** |
| Full suite | `npm test -- --maxWorkers=2` | **1** | **650 passed / 5 failed** (52 passed files / 5 failed files) |
| Production build | `NEXT_DIST_DIR=.next-release npm run build` | **0** | PASS |
| Local QA | `next start -p 3100` + 33-link crawl + 22-URL crawl | — | **0 failures** |

The five full-suite failures are the documented baseline and are unchanged:

1. `tests/search.test.ts` — suite import error: cannot find `@/lib/search`.
2. `tests/compare.test.ts` — four-vs-five database types.
3. `tests/compatibility.test.ts` — `ok` severity expectation.
4. `tests/phase9-ux.test.ts` — category count and `databaseNav` route prefixes.
5. `tests/spec10n-integration.test.ts` — old compatibility-checker query text.

The release worktree (clean current `main`) collected 655 tests versus 633 in the active worktree; the difference is the clean base/reef-dosing tests, not new failures. No test was deleted, skipped, weakened or rewritten.

---

## 5. Deployment

Vercel Git integration created two deployments for the commit:

| Environment | Deployment ID | State | URL |
|---|---:|---|---|
| Preview | `8076982080` | success | `https://aqua-mind-blog-jegl7nq1w-xing-zhuang-s-projects.vercel.app` |
| **Production** | **`8077004762`** | **success** | `https://aqua-mind-blog-kdxg441lu-xing-zhuang-s-projects.vercel.app` |

- Production deployment created: `2026-11-26T05:05:22Z`.
- Production alias: **`https://www.aquamind.life`**.
- The direct deployment URL is Vercel-authenticated; the public alias was used for QA.
- Production deployment source SHA: `2af845c98b610daa340cd02fbb86e0c61db1ed25`.

---

## 6. Live production QA

Evidence: `evidence/production-qa.json`, `production-link-verification.csv`, `production-wave1-22.csv`, `production-p1-redirects.csv`.

### 6.1 Redirects

| URL | Status | Location |
|---|---:|---|
| `/equipment/aquasoil-substrate` | **301** | `https://www.aquamind.life/equipment/aquarium-soil-substrate` |
| `/invertebrates/neocaridina-davidi-cherry` | **301** | `https://www.aquamind.life/invertebrates/neocaridina-davidi` |
| `/tools/setup-planner` | 308 | `/setup-planner` |
| `/plants/java-moss` | 308 | `/plants/taxiphyllum-barbieri` |
| `/corals/acan-lords` | 308 | `/corals/acan-lord` |
| `/tools/definitely-missing` | **404** | — |

Both Wave 1 redirects are single-hop 301s to the approved canonical targets.

### 6.2 Canonical destinations and content

| Check | Result |
|---|---|
| `/equipment/aquarium-soil-substrate` | 200, self-canonical, no `noindex` |
| New W1-09 excerpt and high-tech pros | Present |
| `/invertebrates/neocaridina-davidi` | 200, self-canonical, no `noindex` |
| Trade-name note and earlier-source history | Present |
| Related article “The Easiest Aquarium Fish for Beginners” | Present |

### 6.3 Sitemap

- Status 200; valid XML.
- **588 URLs**.
- `/equipment/aquarium-soil-substrate` present.
- `/invertebrates/neocaridina-davidi` present.
- `/equipment/aquasoil-substrate` absent.
- `/invertebrates/neocaridina-davidi-cherry` absent.
- `/tools/reef-dosing` preserved.

### 6.4 Internal links

- **33 / 33 source pages PASS**: 32 W1-10 sources + 1 W1-09 source.
- Every source returned 200, contained **zero** secondary-slug references, and at least one canonical-path reference.
- The four collections and two listings render the canonical record once; no duplicate secondary card remains.
- Oscar’s predator-prey card and the 25 other species compatibility cards point to the primary.

### 6.5 Wave 1 URL set

- **22 / 22 PASS**.
- 11 primaries: 200, self-canonical, in sitemap.
- 2 active secondaries: 301, excluded from sitemap.
- 9 held secondaries: 200, self-canonical, still in sitemap.
- No held group was accidentally activated.

### 6.6 Unrelated behavior

- `/tools/reef-dosing` remains 200 with the correct title.
- P1 redirects remain 308 and intact.
- Unknown route is a true 404, not a soft 200.

---

## 7. Git state and preservation

| Location | Before release | After release |
|---|---|---|
| Active worktree `tmp/core-impl-worktree` | 74 entries | **74 entries, untouched** |
| Release worktree `tmp/wave1-release-worktree` | clean at `d11640e` | clean at `2af845c` |
| Root checkout | 701 entries | **720 entries** (701 + 19 release report/evidence files) |

- The active worktree’s pre-existing 74 entries were not reset, cleaned, stashed or overwritten.
- `tsconfig.json` in the release worktree was restored after a Next.js build side effect; it was not committed.
- `.next-release` was removed after QA; it was not committed.
- No force push, reset, clean, stash or branch-strategy change. The only checkout was a targeted restore of the release worktree's `tsconfig.json` after a Next.js build side effect; it was clean before the build and did not touch user work.
- `main` advanced by fast-forward `d11640e..2af845c`.
- Only the six allowlisted source files are in the release commit.

---

## 8. Residual issues (separated from completed work)

- The five full-suite failures are pre-existing baseline failures; they do not reference the released files.
- The other nine Wave 1 groups remain gated and unchanged.
- The W1-10 primary stores four related-post references; the shared `RelatedArticles` module displays three. The fourth (“Nano Aquarium”) is stored but outside the three-item display cap. This is not an internal-link failure.
- Google recrawl/indexing is not guaranteed; only technical eligibility is established.

---

## 9. Deliverables

Root: `F:\AquaMind\aqua_mind_blog\report\gsc-wave-1-release-2026-11-26\`

- `WAVE_1_RELEASE_REPORT.md`
- `CHECKPOINT.md`
- `evidence/production-deployment-status.json`
- `evidence/deployment-status.json` (Preview)
- `evidence/production-qa.json`
- `evidence/production-link-verification.csv`
- `evidence/production-wave1-22.csv`
- `evidence/production-p1-redirects.csv`
- `evidence/local-qa.json`, `local-link-verification.csv`, `local-wave1-22.csv`
- `evidence/tsc.log`, `lint.log`, `focused-tests.log`, `full-tests.log`, `build.log`
- `evidence/server.log`, `production-quickcheck.json`, `production-postdeploy-quickcheck.json`

Updated:
- `report/AQUA_BLOG_CURRENT_STATE.md`

**Final status: released, deployed and verified in production.**
