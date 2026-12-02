# Checkpoint — GSC Discovered Not Indexed Audit

**Task:** AQUA-GSC-DNI-AUDIT-2026-11-24  
**Date:** 2026-11-24  
**Status:** **PASS** — 374 / 374 discovered URLs audited exactly once  
**Mode:** Read-only; no source, Sanity, content, Git or deployment changes

## 1. Completion

| Item | Result |
|---|---|
| Discovered URLs in source | 374 |
| Unique URLs | 374 |
| URLs in `url-level-action-plan.csv` | 374 |
| URLs missing from the plan | 0 |
| Duplicate plan rows | 0 |
| Fresh production checks | 374 / 374 HTTP 200, self-canonical, indexable, in sitemap |
| Exact vs pathname inbound | Rebuilt; exact = path for 374 / 374 |
| One-inbound URLs | 189 (identical set to the prior triage) |
| Zero-inbound URLs | 0 |
| Priority distribution | P0 0 / P1 38 / P2 197 / P3 139 |
| Action distribution | KEEP 282 / IMPROVE 78 / MERGE 11 / NOINDEX 3 / MANUAL 0 |
| Validation | `evidence/validation-report.json` — overall **PASS**, no fatal issues |

## 2. Exact output paths

Root: `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`

| File | Rows / contents |
|---|---|
| `DISCOVERED_NOT_INDEXED_AUDIT.md` | Full audit report |
| `url-level-action-plan.csv` | 374 rows, 35 columns |
| `cluster-summary.csv` | 11 cluster rows |
| `internal-link-opportunities.csv` | 147 contextual opportunities |
| `duplication-and-cannibalization.csv` | 33 substantiated/assessed rows |
| `priority-backlog.csv` | 30 grouped tasks |
| `CHECKPOINT.md` | This file |
| `evidence/crawl-method.md` | Method and limitations |
| `evidence/production-revalidation.csv` / `.json` | 374-row production check |
| `evidence/internal-link-graph.csv` / `.json` | 374-row inbound graph |
| `evidence/content-metrics.csv` | 374-row content metrics |
| `evidence/duplication-pairs.json` | Duplication register |
| `evidence/template-similarity.json` | 143 within-family template pairs |
| `evidence/sitemap-snapshot.json` | 589 sitemap URLs |
| `evidence/robots.txt` | Fetched robots.txt |
| `evidence/gsc-source-reconciliation.json` | Row counts, sentinel, prior-vs-current |
| `evidence/post-mentions.json` | Post-to-entity mentions |
| `evidence/content-plan-map.md` | Workbook-to-site mapping |
| `evidence/priority-model.md` | Priority/confidence rules |
| `evidence/validation-report.json` | Independent validation |
| `evidence/page-snapshots.json` + `page-snapshots/` | 13 representative pages |

## 3. Git / worktree state

### Before the audit (recorded at the start)

- Root checkout: `F:\AquaMind\aqua_mind_blog`
  - HEAD `48148acf499714b04dcdb6af9fcee5649dd2b462`, branch `main`
  - Dirty, 558 status entries; behind `origin/main`
- Active worktree: `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`
  - HEAD `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`, branch `gsc-p1-release-2026-11-24`
  - 68 pre-existing uncommitted entries (package.json, current-state report, Phase 3, Problem Editorial)
- `origin/main`: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

### After the audit

- Root checkout: same HEAD `48148acf499714b04dcdb6af9fcee5649dd2b462`, branch `main`
  - 594 status entries; the **+36** entries are exactly the new files under `report/gsc-2026-11-24-discovered-not-indexed-audit/`
  - No tracked source/config file was edited by this audit
- Active worktree: same HEAD `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`, same branch, **68** entries unchanged
- `origin/main`: unchanged `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- No staging, commit, push, merge or deploy occurred

## 4. Confirmation of no changes

- No source code or configuration change.
- No Sanity write, import, mutation, schema change or content change.
- No article body, metadata, tag, category, reference, slug or publication-status change.
- No redirect, canonical, noindex or sitemap change.
- No commit, push, merge, force-push or history rewrite.
- No deployment.
- All recommendations are proposals for a separately authorized task.

## 5. Unresolved blockers

None for the audit scope.

Known limitations, not blockers:

- No GSC URL Inspection fields beyond `issueGroup`/`lastCrawl`/`statusText`.
- `lastCrawl = 1970-01-01` is a sentinel, not a date.
- No query/impression/click data, so priority is editorial/structural.
- Server-rendered crawl only; client-only links may be missed.
- No Sanity source or veterinary verification.
- Template similarity is not treated as duplication.

## 6. Recommended next task

**GSC DNI Remediation Wave 1** — separately authorized implementation:

1. Consolidate the 11 merge candidates (coral same-species pairs, Ich/White Spot, substrate, Molly/Angelfish/Hatchetfish, Cherry Shrimp/Nerite).
2. Complete the 25 problem pages and verify the 13 high-risk treatment/escalation pages.
3. Expand the five thin coral, three thin plant, three thin invertebrate and five sub-120-word equipment pages.
4. Add the 147 internal-link opportunities in waves, starting with the 27 verified same-genus species links and the problem-risk links.
5. Re-crawl and re-audit after 4–6 weeks with a fresh GSC export.

Do **not** bulk-request indexing for the 374.
