# Release report

## Status

**Release candidate is code-complete for the supportable scope and Preview-verified. Production NOT deployed.**

The remaining blocker is the live Sanity write/export credential: the local `SANITY_API_TOKEN` returns HTTP 401 for both mutation and dataset export. No production data was changed.

## Branch and commits

| Item | Value |
| --- | --- |
| Branch | `feat/master-audit-remediation-2026-11-29` |
| Worktree | `tmp/master-audit-2026-11-29` |
| Base | `8a33201` (`origin/main`) |
| Code commit | `45f544a` (`feat(audit): replace inch rule, consolidate diagnosis, add data remediation tooling`) |
| Preview deployment | `8156715589` |
| Preview URL | `https://aqua-mind-blog-py489vqqm-xing-zhuang-s-projects.vercel.app` |
| Production commit (unchanged) | `8a33201` |
| Production deployment (unchanged) | `8140717742` |

## What changed in this pass

### Tools / features

- Replaced the legacy 1-inch-per-gallon stocking calculator with a transparent screening review: no capacity number, no overstocked verdict, explicit unknown states, adult-size/footprint/group/filtration checks and assumptions.
- Updated the aggregate Aquarium Calculator to show the same screening review instead of “stocking capacity”.
- Consolidated `/tools/diagnostic` into `/problems/diagnose` with a permanent redirect; removed it from nav, sitemap, tool grid and related links.
- Added a browser-only save/like disclosure.
- Added an offline notice warning that cached guidance may be stale.
- Kept one newsletter form per page with a footer CTA.
- Removed the dead legacy `CompatibilityChecker` component that still carried the 1″/gallon hint.

### Data tooling

- Added `lib/migrations/remediation.ts` + 9 tests.
- Added `scripts/audit/remediate-data.mjs` with dry-run/execute, backup requirement, token verification, reference rewriting, delete-after-migrate and post-write verification.
- Refreshed the duplicate planner: 11 true merges + 2 retained Neocaridina varieties.
- Refreshed the scanner: 531 records, 3 blockers, 55 review warnings.
- Captured a public snapshot outside Git: 1,286 docs, SHA-256 `cd27be9e731e9ccee4650561ec5643536a141410d88dc6eae80d0e1c90186056`.

### Reports

- Updated ledger, data quality, features, QA, SEO, UI/UX, performance and schema reports.
- Added `MASTER_REMEDIATION_FINAL_REPORT.md`.

## Verification

| Gate | Result |
| --- | --- |
| `npx vitest run --pool=threads --maxWorkers=2` | 877/877 passed (72 files) |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` | exit 0 |
| `npm run build` | exit 0 |
| Local smoke | pass; 606 sitemap URLs |
| Local sitemap crawl | 606/606 passed |
| Preview access smoke | 17 routes pass without SSO |
| Preview sitemap crawl | 606/606 passed |
| Preview Lighthouse | 100/100/100 on home, posts, wiki, finder, compatibility, water interpreter, stocking |
| Preview browser console | 0 errors on checked routes |
| Mobile overflow | none at 320/390/768/1440 on 7 routes |
| Screenshots | desktop + 320/390 in `evidence/screenshots/` |

## Release blocker

**Sanity write/export credential is invalid.**

- `POST /data/mutate/production` with `{ "mutations": [] }` → HTTP 401.
- `GET /data/export/production` → HTTP 401.
- Evidence: `evidence/data-write-access-check.txt`.
- No mutation was attempted or performed. No secret was printed or committed.

This blocks the 18 field patches, 11 duplicate merges, 7 taxonomy corrections and the full dataset export required before mutation.

## Exact next command once a valid token is supplied

```bash
SANITY_API_TOKEN=<valid-editor-token> \
node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs \
  --execute --backup <fresh-full-dataset-export>
```

Then add `evidence/redirects-needed.json` to `next.config.js`, re-run scanner/planner/crawl, deploy production and run the production smoke checklist.

## Rollback

- Code rollback: revert `45f544a`; production is already on `8a33201`.
- Data rollback: none needed yet. If the migration executes, restore from the full export and the public/affected snapshots.
- Redirect rollback: remove the 13 entries from `next.config.js`.
