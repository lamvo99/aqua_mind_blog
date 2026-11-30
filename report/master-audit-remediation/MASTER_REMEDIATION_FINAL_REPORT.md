# Master remediation — final report

**Date:** 2026-11-30
**Branch:** `feat/master-audit-remediation-2026-11-29`
**Worktree:** `tmp/master-audit-2026-11-29`
**Code commit:** `45f544a`
**Preview deployment:** `8156715589`
**Preview:** `https://aqua-mind-blog-py489vqqm-xing-zhuang-s-projects.vercel.app`
**Production:** unchanged at `8a33201` / deployment `8140717742`

## 1. Scope and completion status

The code, UI/UX, tooling, SEO, accessibility, crawl and Preview work is complete for the supportable scope. The live Sanity remediation is **prepared but not executed** because the local `SANITY_API_TOKEN` is invalid for mutation and dataset export (HTTP 401).

This is therefore **not a complete production release**. It is a Preview-verified release candidate plus an execution-ready data-remediation manifest.

## 2. Findings closed / open

Closed or verified in this pass:

- All 22 UI/UX findings, including the “Draft context” leak, reading time, raw enums, difficulty ordering, card icons, database menu, home H1/newsletter, save disclosure, offline state and the 1-inch stocking rule.
- Technical SEO: canonical host, metadata-in-head, OG image, no keywords, crawlable pagination, sitemap/robots, single-hop redirects.
- Diagnostic consolidation: `/tools/diagnostic` → permanent 301 to `/problems/diagnose`; removed from nav/sitemap/tools.
- Stocking: replaced the misleading capacity rule with a transparent screening review.
- Accessibility: Lighthouse 100 accessibility on seven routes after contrast/heading fixes.
- Preview: accessible without SSO, 606/606 sitemap crawl, no console errors, no overflow.
- Data quality: refreshed scanner and duplicate planner; exact 18-patch/11-merge/13-redirect manifest; 9 migration tests.

Open / blocked:

- Live Sanity writes: invalid token. This covers 3 hard blockers, 11 duplicate merges and 7 taxonomy corrections.
- Product expansion: reef/shrimp/predator/pond require verified fields/sources not present in the dataset.
- 31 redundant slug prefixes: reviewed as cosmetic valid URLs; a separate redirect-heavy SEO migration is safer than bundling them into this content fix.
- Residual biological contradictions and Vietnamese trade-name placement: require species-by-species editorial review; no blanket rewrite was applied.
- Real-device screen-reader/200% zoom checks: not run in this environment.

See `AUDIT_FINDING_LEDGER.md` for the full row-level ledger.

## 3. Code changes

### Tools / UX

- `lib/calculators/stocking.ts`: removed `INCHES_PER_GALLON` and numeric capacity; added `screenStocking` with adult-size, footprint, group-size and filtration checks, explicit unknowns and assumptions.
- `app/components/tools/StockingCalculator.tsx`: new accessible screening form/results.
- `app/tools/stocking/page.tsx`: new copy, metadata and how-to; no capacity guarantee.
- `app/components/tools/AquariumPlanner.tsx`: stocking card now shows the screening review and links to the full tool.
- `app/components/tools/CompatibilityChecker.tsx`: deleted dead legacy component with 1″/gallon hint.
- `/tools/diagnostic`: deleted page; permanent redirect; removed from nav/sitemap/related links.
- `app/components/LikeBookmark.tsx`: browser-only storage disclosure.
- `app/components/OfflineNotice.tsx`: offline stale-guidance warning.
- Newsletter form stacks at 320 px (previous overflow fixed).

### Data tooling

- `lib/migrations/remediation.ts`: pure taxonomy/text/slug/reference/merge helpers.
- `scripts/audit/remediate-data.mjs`: dry-run/execute, backup requirement, token verification, reference rewrite, delete-after-migrate, post-write verification.
- `scripts/audit/export-dataset.mjs`: authenticated export helper.
- `scripts/audit/snapshot-public.mjs`: read-only public document snapshot.
- `scripts/audit/crawl-sitemap.mjs`: full sitemap crawl.
- `scripts/audit/collect-affected.mjs`: affected-record before snapshot.
- `scripts/audit/duplicate-plan.mjs`: 11 pairs including the previously missed Ich pair.
- `lib/content-quality.ts`: reduced false positives for genus-only names, varieties and cultivars; removed “a unique” false positive.

## 4. Data mutation summary

**Executed: none.**

Prepared manifest:

- 18 field patches:
  - 6 prose/encoding fixes;
  - 3 scientific-name formats;
  - 2 slug repairs;
  - 7 taxonomy corrections.
- 11 duplicate merges with exact keep/drop IDs and reference counts (32, 37, 14, 60 on the high-reference drops).
- 13 single-hop 301 redirects.
- 2 Neocaridina colour forms explicitly retained (`blue-diamond`, `golden-back-yellow`).

No document was created, patched or deleted.

## 5. Backup and rollback

Authenticated full dataset export could not be created because export returns HTTP 401. Available snapshots:

| Snapshot | Location | Size / hash |
| --- | --- | --- |
| Public documents | `F:\AquaMind\backups\aquamind-public-snapshot-20261130-111034.ndjson` | 1,286 docs; 6,106,052 bytes; SHA-256 `cd27be9e731e9ccee4650561ec5643536a141410d88dc6eae80d0e1c90186056` |
| Affected records | `F:\AquaMind\backups\aquamind-affected-before-1796008674515.json` | 52 full documents |

Limitation: the public snapshot excludes drafts/assets. A full authenticated export is required before executing mutations.

Rollback:

- Code: revert `45f544a`.
- Data: restore from the full export (once created) or the affected-record snapshot.
- Redirects: remove the 13 prepared entries.

## 6. Redirects

Active in this pass:

- `/tools/setup-planner` → `/setup-planner` (308).
- `/tools/diagnostic` → `/problems/diagnose` (308).

Prepared but **not active** until the data write:

- 11 duplicate-slug redirects.
- `Slug neocaridina-shrimp-reproduction-cycle` → `neocaridina-shrimp-reproduction-cycle`.
- `co-cylinder` → `co2-cylinder`.

List: `evidence/redirects-needed.json`.

## 7. Schema changes

None. The taxonomy migration uses the existing `coral` and `pest` enum values. See `SCHEMA_MIGRATION_REPORT.md`.

## 8. Stocking model provenance

The review intentionally has **no bioload coefficient** because no calibrated 20–30-tank dataset exists in the repository. Its checks are transparent heuristics:

- adult size ≥ 15 cm → review;
- tank length < 4× adult body length → review (explicitly labelled conservative);
- schooling group < 6 → review;
- filter turnover < 4×/h → review;
- missing data → unknown, never pass.

Sources/assumptions are shown in the UI and tested. This satisfies the task’s instruction to avoid false precision rather than invent coefficients.

## 9. Verification

| Gate | Result |
| --- | --- |
| Full tests | **877/877 passed**, 72 files (`--pool=threads --maxWorkers=2`) |
| TypeScript | exit 0 |
| ESLint | exit 0 |
| Build | exit 0 |
| Local smoke | pass; 606 sitemap URLs |
| Local sitemap crawl | 606/606 pass |
| Preview access | pass without SSO |
| Preview sitemap crawl | 606/606 pass |
| Preview Lighthouse | 100/100/100 on home, posts, wiki, finder, compatibility, water interpreter, stocking |
| Preview console | 0 errors on checked routes |
| Overflow | none at 320/390/768/1440 on 7 routes |
| Content scanner | 531 records; 3 blockers, 55 review (report-only) |
| Duplicate planner | 11 merges + 2 retained varieties; 0 executed |
| Remediation dry-run | 18 patches, 11 merges, 13 redirects, 0 warnings |

Evidence: `evidence/vitest-full.txt`, `evidence/build.txt`, `evidence/local-smoke.txt`, `evidence/sitemap-crawl.*`, `evidence/preview-access.txt`, `evidence/preview-qa.md`, `evidence/data-remediation-manifest.json`, `evidence/data-write-access-check.txt`.

## 10. Screenshots

`evidence/screenshots/`:

- `home-desktop.jpeg`
- `home-320.png`, `home-390.png`
- `stocking-desktop.jpeg`
- `stocking-320.png`, `stocking-390.png`
- `compatibility-320.png`, `compatibility-390.png`

Mobile images are same-origin iframe renders at the named CSS width, not physical-device captures. They were reviewed for overflow and layout.

## 11. Deployment state

- Preview deployment `8156715589` for commit `45f544a` is successful and verified.
- Production remains `8a33201` / `8140717742`.
- No production deployment occurred because the data P0s are unresolved.

## 12. Exact residual blocker and smallest next action

**Blocker:** `SANITY_API_TOKEN` in `.env.local` is not authorized for Sanity mutations or dataset export.

Evidence:

- `POST /data/mutate/production` with an empty transaction → HTTP 401.
- `GET /data/export/production` → HTTP 401.

**Smallest action needed:** provide a valid Sanity Editor/Deploy token (or run the prepared command in an environment where one is configured). Then:

```bash
SANITY_API_TOKEN=<valid-editor-token> \
node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs \
  --execute --backup <fresh-full-dataset-export>
```

After that: add the 13 redirects, rerun scanner/planner/crawl, deploy production, and run production smoke.

## 13. Honest completion statement

The code/UI/SEO/accessibility/Preview scope is complete and green. The live-data remediation is **not** complete because the required credential is invalid. Production is intentionally unchanged. No fabricated data or fake completion is claimed.
