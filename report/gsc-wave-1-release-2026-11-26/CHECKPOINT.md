# Checkpoint — Wave 1 Release & Production QA

**Task:** `AQUAMIND_WAVE1_RELEASE_AND_PRODUCTION_QA_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **RELEASED & VERIFIED IN PRODUCTION**  
**Commit:** `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Branch:** `release/wave1-2026-11-26`  
**Main:** `d11640e..2af845c` fast-forward  
**Production alias:** `https://www.aquamind.life`

---

## 1. Release summary

| Item | Result |
|---|---|
| Files committed | 6 allowlisted files |
| Diff | +459 / -3 |
| Vercel Preview | `8076982080`, success |
| Vercel Production | `8077004762`, success |
| W1-09 `/equipment/aquasoil-substrate` | 301 → `/equipment/aquarium-soil-substrate` |
| W1-10 `/invertebrates/neocaridina-davidi-cherry` | 301 → `/invertebrates/neocaridina-davidi` |
| Production sitemap | 588 URLs; primaries present, secondaries absent |
| W1-10 links | 32 / 32 PASS |
| W1-09 links | 1 / 1 PASS |
| Wave 1 URLs | 22 / 22 PASS |
| P1 redirects | 3 / 3 PASS |
| Unknown URL | 404 |
| TypeScript / lint / focused / build | PASS / PASS / 11/11 / PASS |
| Full suite | 650 passed / 5 baseline failures |
| Unrelated changes committed | None |
| Active worktree | 74 pre-existing entries preserved |

---

## 2. Commit and files

Commit: `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
Message: `fix(seo): release Wave 1 aquasoil and shrimp redirects`

```text
app/sitemap.ts
lib/database.ts
lib/wave1-redirects.json
lib/wave1-redirects.ts
next.config.js
tests/wave1-redirects.test.ts
```

The release was built in a clean worktree from current `origin/main` (`d11640e`) because the active worktree was at `c4a54a2` with 74 uncommitted entries and `main` had advanced by the reef-dosing release. `app/sitemap.ts` was combined to keep `/tools/reef-dosing` and add the Wave 1 filter. No merge commit or force push was used.

---

## 3. Deployment

| Environment | ID | State | URL |
|---|---:|---|---|
| Preview | `8076982080` | success | `https://aqua-mind-blog-jegl7nq1w-xing-zhuang-s-projects.vercel.app` |
| **Production** | **`8077004762`** | **success** | `https://aqua-mind-blog-kdxg441lu-xing-zhuang-s-projects.vercel.app` |

- Production alias: `https://www.aquamind.life`
- Production source SHA: `2af845c98b610daa340cd02fbb86e0c61db1ed25`
- Production deployment created: `2026-11-26T05:05:22Z`

---

## 4. Live QA evidence

- `evidence/production-qa.json` — failures **0**; 33 sources PASS, 22 Wave 1 URLs PASS, 3 P1 redirects PASS, 404, sitemap 588.
- `evidence/production-link-verification.csv` — 33 rows, all PASS.
- `evidence/production-wave1-22.csv` — 22 rows, all PASS.
- `evidence/production-p1-redirects.csv` — 3 rows, all PASS.
- `evidence/production-deployment-status.json` — Production ID 8077004762, success.
- `evidence/deployment-status.json` — Preview ID 8076982080, success.

Key live checks:

- Both secondaries are single-hop 301s to the approved primary URLs.
- Both primaries are 200, self-canonical and have no `noindex`.
- W1-09 excerpt/high-tech pros and W1-10 trade-name/source-history blocks are present.
- Sitemap has 588 URLs; both primaries present, both secondaries absent, `/tools/reef-dosing` preserved.
- All 33 source pages have zero secondary-slug references and at least one canonical-path reference.
- Nine held secondaries remain 200/self-canonical/in sitemap.
- P1 redirects remain 308; unknown URL 404.

---

## 5. Tests/build

- `npx tsc --noEmit --incremental false` — exit 0.
- `npm run lint` — exit 0.
- `npx vitest run tests/wave1-redirects.test.ts` — 11/11 pass.
- `npm test -- --maxWorkers=2` — 650 passed / 5 failed; the five are the known baseline (`search`, `compare`, `compatibility`, `phase9-ux` ×2, `spec10n`).
- `NEXT_DIST_DIR=.next-release npm run build` — exit 0.
- Local QA before push — 33/33 links, 22/22 Wave 1 URLs, 588-URL sitemap, P1/404.

No test was deleted, skipped, weakened or rewritten.

---

## 6. Git / preservation

| Location | Before | After |
|---|---|---|
| Active worktree | 74 entries | 74 entries, untouched |
| Release worktree | clean at `d11640e` | clean at `2af845c` |
| Root checkout | 701 entries | **720 entries** (701 + 19 release report/evidence files) |

- No reset, clean, stash, force push or branch-strategy change. The only checkout was a targeted restore of the release worktree's `tsconfig.json` after a Next.js build side effect; it was clean before the build and did not touch user work.
- The active worktree’s 74 pre-existing entries are preserved.
- `tsconfig.json` was restored after the build side effect; `.next-release` was removed.
- Only the six allowlisted files were committed.

---

## 7. Residual issues

- The five full-suite failures are the documented baseline and are unrelated to the release.
- The other nine Wave 1 groups remain gated.
- W1-10 stores four related-post refs; the shared module displays three. The fourth (“Nano Aquarium”) is stored but outside the display cap.
- Google recrawl/indexing is not guaranteed; technical remediation is live and eligible for recrawl.
