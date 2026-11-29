# Baseline — master audit remediation

Date: 2026-11-29  
Branch: `feat/master-audit-remediation-2026-11-29`  
Worktree: `tmp/master-audit-2026-11-29`  
Starting commit: `8a33201` (`origin/main`, utility suite release)

## Production state at start

- Production alias: `https://www.aquamind.life`
- Production commit before this task: `8a33201`
- Last verified production deployment: `8140717742`
- Preview deployment `8140551736` is still SSO-blocked (`302` → Vercel SSO); no authenticated Preview session or bypass token exists in this environment.

## Stack

| Item | Version |
| --- | --- |
| Next.js | 15.5.22 |
| React | 19.2.7 |
| Sanity client | 7.22.1 |
| Vitest | 4.1.10 |
| Node.js | 22.17.0 |
| Package manager | npm |

## Route inventory

The production build exposes the app routes under `app/`: home, posts, all database collections and detail pages, wiki, finder, tools (15), setup planner, problems + SOS, inspiration, learn, hubs, collections, styles, search, legal pages, feed, llms.txt, robots and sitemap. The local sitemap returns 599 unique absolute URLs.

## Baseline test result (before remediation)

Command: `npx vitest run`

- Test files: 64 (59 passed, 5 failed)
- Tests: 794 (789 passed, 5 failed)
- Baseline failures:
  1. `tests/search.test.ts` — imported the removed `@/lib/search` module.
  2. `tests/compare.test.ts` — expected four compare collections; the shipped config has five (invertebrates added).
  3. `tests/compatibility.test.ts` — fixture used legacy string entries instead of `{ slug }` compatible entries.
  4. `tests/phase9-ux.test.ts` — asserted hard-coded navigation counts and an outdated `databaseNav` prefix allowlist.
  5. `tests/spec10n-integration.test.ts` — asserted the pre-utility-suite compatibility GROQ string.

All five were stale tests, not product regressions. They were corrected to assert the shipped contracts (see `QA_MATRIX.md`); none were deleted, skipped or weakened.

## Baseline Audit data snapshot

Read-only query: `scripts/audit/content-quality.mjs` against `zeohjejw/production`.

- Records scanned: 526 published documents across species, invertebrates, plants, corals, equipment, problems, inspiration and posts.
- Initial findings: 73 affected records, 3 blockers, 80 review warnings.
- Duplicate pairs from the audit: all 11 pairs still present (Neocaridina has four records; two are distinct colour forms).

## Disturbance check

No reset, clean, stash, checkout-over, rebase or force-push was performed. Uncommitted work in `tmp/core-impl-worktree` and all other worktrees was left untouched. This worktree was created from `origin/main` and only contains this task's changes.
