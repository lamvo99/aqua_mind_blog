# Release report

## Status

**DEPLOYED TO PRODUCTION AND VERIFIED.**

Live data remediation executed successfully, all gates passed, and production was deployed through the established `main` fast-forward workflow.

## Deployment

| Item | Value |
| --- | --- |
| Branch | `feat/master-audit-remediation-2026-11-29` |
| Merge | fast-forward `main` `8a33201..1eb2961` |
| Code commit | `1eb2961` |
| Production deployment ID | `8160756493` |
| Production deployment URL | `https://aqua-mind-blog-2ad3aqagj-xing-zhuang-s-projects.vercel.app` |
| Production alias | `https://www.aquamind.life` |
| Previous production | `8a33201` / `8140717742` |
| Preview deployment | `8158389581` — `https://aqua-mind-blog-gfao96k3h-xing-zhuang-s-projects.vercel.app` |

## Data remediation

- Full backup: `F:\AquaMind\backups\aquamind-production-full-20261130-115639.ndjson` (6,276,975 bytes, SHA-256 `385db785e6ccacc2f1e4be95b81a2791c93cdecc70e9a5bbcc55363a57ff2103`).
- 18 field patches executed and verified.
- 11 duplicate pairs merged; references rewritten before deletion; 3 canonical decisions corrected to the richer/referenced species records.
- 26 redundant slug prefixes removed.
- 38 static redirects + 1 middleware redirect + 1 Wave 1 redirect active.
- Final scanner: **0 blockers, 0 warnings**.
- Final duplicate planner: **0 merges**, 2 Neocaridina varieties retained.

## Verification

| Gate | Result |
| --- | --- |
| `npx vitest run --pool=forks --maxWorkers=1 --testTimeout=20000` | 879/879 passed |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` | exit 0 |
| `npm run build` | exit 0 |
| Data verification | pass |
| Redirect verification | 37/37 static + middleware pass |
| Local sitemap crawl | 597/597 |
| Preview sitemap crawl | 597/597 |
| Production sitemap crawl | 597/597 |
| Production access smoke | 17/17 |
| Production data routes | pass |
| Lighthouse production | 100/100/100 on home, plant detail, stocking, compatibility |
| Console errors | 0 on checked routes |

Evidence: `evidence/vitest-full.txt`, `evidence/sitemap-crawl.*`, `evidence/production-access.txt`, `evidence/production-crawl.txt`, `evidence/redirect-verification.json`, `evidence/data-route-check.json`, `evidence/production-lighthouse-*.json`, `evidence/full-export.txt`.

## Rollback

- Application: revert `1eb2961`, redeploy `8a33201`.
- Data: restore the full export above through the Sanity import workflow.
- Redirects: remove `lib/remediation-redirects.json` spread and `middleware.ts`.

## Residual items

Product-expansion suites and a few species-specific editorial judgements remain evidence-blocked; no fabricated data was added. See `MASTER_REMEDIATION_FINAL_REPORT.md` §12.
