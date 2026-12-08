# Baseline Test Report — AquaMind Content Production Pipeline (Phase 0)

**Date:** 2026-12-07  
**Branch / commit:** `main` / `9f2a407`  
**Node:** `v22.17.0`  
**npm:** `10.9.2`  
**Working tree:** clean except the supplied `docs/content-pipeline/` pack (untracked)  
**Purpose:** establish the pre-implementation baseline so new failures are never confused with existing ones.

---

## 1. Commands and results

| Command | Result | Duration / notes |
|---|---|---|
| `npm run lint` | **PASS** (exit 0) | Next.js ESLint config |
| `npx tsc --noEmit` | **PASS** (exit 0) | TypeScript strict |
| `npm run seo:check` | **PASS** — 44/44 tests, 5 files | SEO regression suite |
| `npx vitest run --pool=forks --maxWorkers=1 --testTimeout=30000` | **PASS** — 909/909 tests, 76 files | ~423 s; all component tests use `happy-dom` |
| `npm run build` | **PASS** (exit 0) | Next.js 15.5.22 production build |
| Local production smoke (earlier release verification) | **PASS** — 600 sitemap URLs | Not re-run as part of this baseline; no application code changed |
| Production smoke (earlier release verification) | **PASS** — 600 sitemap URLs | Not re-run as part of this baseline |

### Raw logs

- Full Vitest log: `report/baseline-vitest.txt` (generated during this audit)
- Build log: `report/baseline-build.txt` (generated during this audit)

These are audit artifacts, not application code.

---

## 2. Pre-existing failures

**None.** All baseline quality gates passed before any pipeline implementation.

---

## 3. Baseline coverage relevant to the pipeline

| Area | Existing coverage | Pipeline gap |
|---|---|---|
| Public routes/components | 76 test files, 909 tests | No admin routes |
| SEO/canonical/sitemap | 44 dedicated tests | No admin noindex test |
| Sanity public queries | Indirect via route tests | No draft/Sanity mapping tests |
| API handlers | Comments/newsletter tests | No admin API/auth tests |
| Auth | None | Must add |
| PostgreSQL | None | Must add |
| XLSX import | None | Must add |
| Workflow state/approvals | None | Must add |
| AI provider adapters | None | Must add |
| Image rights/provenance | None | Must add |
| n8n webhook signatures | None | Must add |

---

## 4. Build and middleware facts observed during baseline

- Build output reports `ƒ Middleware 34 kB`.
- `.next/server/middleware-manifest.json` lists **only** `/posts/:path*`.
- `proxy.ts` is not represented in the manifest. This confirms the Studio Basic Auth in `proxy.ts` is inactive under Next.js 15.5.
- No `.env.local` secret value was printed or committed.

---

## 5. Baseline commands for future phases

Use the same commands after each phase:

```bash
npm run lint
npx tsc --noEmit
npm run seo:check
npx vitest run --pool=forks --maxWorkers=1 --testTimeout=30000
npm run build
```

When the pipeline is added, also run:

```bash
npm run test:acpp          # to be added in Phase 1
npm run db:migrate         # to be added in Phase 1 (requires DATABASE_URL)
npm run test:acpp:e2e      # to be added in Phase 8 (requires staging Sanity + DB)
```

---

## 6. Environment readiness checklist

| Requirement | Status |
|---|---|
| Node 22 | ready |
| Next.js build | ready |
| Sanity read/write token | present (value not recorded) |
| Sanity production dataset | present |
| Sanity staging dataset | **missing** |
| PostgreSQL | **missing** |
| `DATABASE_URL` | **missing** |
| OpenAI key | **missing** |
| Anthropic key | **missing** |
| n8n URL/secret | **missing** |
| Image provider key | **missing** |
| XLSX parser dependency | **missing** |
| Runtime schema validator as direct dependency | **missing** (`zod` is transitive only) |

Phase 1 can proceed with repository interfaces and mocks. Phase 3 integration and Phase 7/8 E2E require the missing infrastructure.
