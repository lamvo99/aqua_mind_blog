# AQUAMIND — GSC DISCOVERED NOT INDEXED: CONTENT & INTERNAL-LINKING AUDIT

**Task ID:** AQUA-GSC-DNI-AUDIT-2026-11-24  
**Priority:** High  
**Mode:** Read-only audit, evidence-based prioritization  
**Target:** 374 URLs in Google Search Console status `Discovered – currently not indexed`  
**Do not:** edit source, mutate Sanity, rewrite/publish content, commit, push, merge, or deploy.

---

## 1. Objective

Perform one consolidated, evidence-based audit of the 374 URLs currently reported by GSC as `Discovered – currently not indexed`.

The goal is **not** to force all 374 URLs into Google's index. The goal is to determine which URLs deserve indexing, identify why Google may not be prioritizing them, and produce a defensible remediation plan based on content usefulness, search intent, topical architecture, internal linking, duplication/cannibalization risk, and technical discoverability.

Deliver a prioritized URL-level action plan with supporting evidence. Do not make changes during this task.

## 2. Mandatory project paths and safety rules

Project root:
`F:\AquaMind\aqua_mind_blog\`

Canonical task/instruction files:
`F:\AquaMind\aqua_mind_blog\phase\`

Canonical reports, CSV/JSON, audit outputs, evidence, and checkpoints:
`F:\AquaMind\aqua_mind_blog\report\`

Active source worktree (inspect only; no source edits for this task):
`F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

**Persistent path policy — mandatory:**
- Save all task/instruction `.md` files only in the root `phase\` directory.
- Save all reports, CSV/JSON, audit outputs, evidence, and checkpoints only in the root `report\` directory.
- Do not create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`.
- Do not silently fall back to worktree paths. If root `phase\` or `report\` is unavailable, stop and report the blocker.
- Do not move/copy source code between root and worktree to satisfy the artifact path rule.
- Verify that every deliverable exists at its exact canonical root path and report absolute paths.
- This policy is independent of Git status. Do not stage, commit, push, merge, or deploy audit artifacts.

**Project safety:**
- Read-only audit. No source code/config changes.
- No Sanity writes, imports, mutations, schema changes, or content changes.
- Do not edit article bodies, metadata, tags, categories, references, slugs, or publication status.
- Do not publish or unpublish anything.
- Preserve all pre-existing uncommitted changes. Do not reset, clean, stash, checkout over, or overwrite user work.
- Do not stage, commit, push, merge, or deploy.
- Do not assume branch names or clean states. Inspect current Git/worktree state and record it.
- Do not create content-production phases in the website/SEO workstream.
- If a requested audit cannot be performed from available evidence, mark it `UNKNOWN` or `NEEDS MANUAL REVIEW`; do not guess.

## 3. Required source material

Use the actual files and inspect their contents. Do not rely only on prior summaries.

### 3.1 Latest GSC URL-level triage
Directory:
`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-23-url-triage\`

Expected files:
- `url-triage.csv` — 538 rows
- `url-triage.json` — 538 rows
- `url-triage-deduplicated.csv` — 528 unique URLs
- `sitemap-reconciliation.csv` — 395 rows
- `internal-link-gaps.csv` — 196 rows
- `summary.md`
- `audit-metadata.json`
- `evidence\failed-or-suspicious.json`
- `evidence\redirect-chains.json`

### 3.2 Latest GSC P1 release and current state
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\GSC_P1_RELEASE_REPORT.md`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\CHECKPOINT.md`
- `F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`

P1 release baseline:
- Commit: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- Production alias: `https://www.aquamind.life`
- Sitemap: 589 URLs
- P1 release was deployed and production-verified on 2026-11-24.
- Do not reopen the completed P1 cleanup unless fresh evidence shows a regression.

### 3.3 Editorial workflow
Read:
`AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md`

Use its principles as the editorial evaluation standard:
- AI-assisted production, human/editorial-led value
- people-first usefulness
- search intent and reader problem
- content gaps and information gain
- fact/freshness audit
- originality and trust; never fabricate first-hand experience
- internal cluster and related-post relevance
- avoid filler, generic AI copy, keyword stuffing, and thin/cookie-cutter pages
- no magic word count

### 3.4 Content plan workbook
Read:
`aquarium_content_plan.xlsx`

Use the workbook to understand the planned topic taxonomy and topic clusters. Do not assume every planned topic is published. Confirm actual published pages from the repository/production evidence or Sanity read-only data before labeling a page as an existing post.

## 4. Known baseline facts to validate against source files

The previous URL-level audit reported:
- 374 `Discovered – currently not indexed` URLs.
- All 374 were in the 589-URL sitemap at the time of the audit.
- All 374 returned final HTTP 200, self-canonical, `index, follow`, with valid title/H1/server-rendered HTML.
- No discovered URL had zero inbound links in the earlier crawl.
- 189 URLs had exactly one inbound link.
- The previous inbound-link crawl covered server-rendered HTML from sitemap pages and may miss client-only links.
- GSC `last_crawl = 1970-01-01` for discovered URLs is a sentinel/no-crawl value, not a real crawl date.
- Reported content-family counts:
  - species 181
  - plants 52
  - invertebrates 42
  - corals 32
  - problems 25
  - equipment 22
  - category 10
  - inspiration 4
  - hubs 2
  - posts 2
  - styles 2
- Google may not have recrawled all URLs since the previous deployment.

These are historical audit findings, not assumptions. Reconcile them against the actual source reports. If values differ, show both and explain the discrepancy.

## 5. Scope of analysis

### A. Data integrity and URL reconciliation
1. Re-read the 374 discovered URLs from the actual triage files.
2. Confirm exact row count, unique URL count, duplicate count, and URL family/type.
3. Reconcile each URL against:
   - current production sitemap,
   - current production HTTP status and redirect chain,
   - final canonical,
   - robots directive,
   - title, H1, and server-rendered main content,
   - known GSC status and inspection fields.
4. Identify URLs that have changed since the 2026-11-23 audit.
5. Do not treat `1970-01-01` as a real crawl date.
6. Distinguish:
   - technical eligibility,
   - discovery/internal-link signals,
   - editorial value,
   - actual Google indexing decision.

### B. Editorial usefulness and index-worthiness
Evaluate every URL at URL level, using the live page content or available repository/Sanity read-only source. Assign one status:

- `KEEP_INDEX_TARGET` — distinct, useful page with a defensible search intent.
- `IMPROVE_CONTENT` — potentially useful, but currently weak, incomplete, generic, poorly differentiated, or lacking practical value.
- `MERGE_CANDIDATE` — substantial intent/topic overlap with another page; propose a specific target only when equivalence is supported.
- `NOINDEX_CANDIDATE` — useful for site navigation/product experience but not a standalone search landing page.
- `REMOVE_OR_REDIRECT_REVIEW` — likely obsolete, redundant, or invalid; do not implement removal/redirect.
- `NEEDS_MANUAL_REVIEW` — insufficient evidence, uncertain intent, or specialist judgment required.

For each page, assess:
- primary reader problem/search intent,
- whether the page answers a distinct query or need,
- content depth relative to the intent (not word count),
- practical usefulness/actionability,
- originality/information gain,
- factual completeness and freshness risks,
- duplication/near-duplication with other AquaMind pages,
- cannibalization risk,
- whether page type warrants indexing,
- confidence level and evidence.

Do not score pages solely by word count, number of headings, or keyword presence. Do not invent expertise, experience, observations, data, or scientific claims.

### C. Internal linking and topical architecture
For each URL, assess:
- inbound internal-link count and source pages,
- whether links are contextual or merely navigational,
- whether anchor text communicates the destination,
- whether links come from relevant parent/pillar/supporting pages,
- whether the page has a logical position in the cluster,
- relevant published pages that could link to it,
- potential reciprocal or excessive linking risks.

Prioritize the 189 URLs previously reported with exactly one inbound link, but verify current values. Also identify any zero-inbound URLs or orphan-like pages.

**Important metric rule:** distinguish exact URL inbound links from pathname-only matches. Do not count query-string links as exact URL links unless the query string actually matches. Explain crawler limitations, including server-rendered-only discovery if applicable.

Do not recommend adding links indiscriminately. Recommend a link only when it helps a reader move to a genuinely relevant next step.

### D. Topic cluster and content-plan reconciliation
Use the content plan workbook to:
- map published URLs to their appropriate topic families,
- identify missing parent/pillar relationships,
- identify multiple pages competing for the same intent,
- detect planned topics that are not yet published (label as opportunities, not existing pages),
- detect published topics that are not represented in the plan,
- identify clusters with too many thin pages or insufficient hub/support structure.

Do not create or propose new categories/taxonomy changes unless evidence shows a clear structural need. Separate taxonomy observations from immediate URL remediation.

### E. Prioritization
Create a priority model that is transparent and reproducible. Use a small number of criteria, for example:
- editorial/search-intent value,
- content quality/information gain gap,
- internal-link weakness,
- cluster importance,
- duplication/cannibalization risk,
- confidence/evidence completeness.

Explain weights or decision rules. Do not present an opaque AI score as fact.

Assign each URL:
- priority: `P0`, `P1`, `P2`, or `P3`
- recommended action
- rationale
- evidence
- confidence: `HIGH`, `MEDIUM`, or `LOW`

Suggested interpretation:
- `P0`: material technical/data integrity issue or high-value page at immediate risk; only if evidence supports.
- `P1`: strong search-intent page with a clear, actionable content or internal-link gap.
- `P2`: worthwhile improvement, but lower urgency or dependent on cluster work.
- `P3`: monitor, keep as-is, or defer; no demonstrated need for immediate work.

Do not force a P0/P1 label merely to create urgency.

## 6. Deliverables — all in canonical root report directory

Create:
`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`

Required files:

1. `DISCOVERED_NOT_INDEXED_AUDIT.md`
   - executive summary
   - source files and audit date
   - methodology and limitations
   - reconciliation and data integrity
   - findings by URL family
   - content-quality and intent patterns
   - internal-linking findings
   - cluster/content-plan findings
   - priority model
   - key risks and unknowns
   - recommended next actions
   - explicit statement that no production changes were made

2. `url-level-action-plan.csv`
   - one row per discovered URL (expected 374; explain any discrepancy)
   - minimum columns:
     `url, family, gsc_status, sitemap_status, http_status, final_url, canonical, robots, title, h1, inbound_exact_count, inbound_path_count, inbound_sources, search_intent, distinct_value, content_quality_gap, duplication_risk, cluster_role, index_worthiness, priority, recommended_action, rationale, confidence, evidence_refs`

3. `cluster-summary.csv`
   - one row per topic family/cluster
   - URL count, index-target count, improve count, merge candidates, noindex candidates, manual review count, internal-link weakness, recurring content gaps, recommended cluster action.

4. `internal-link-opportunities.csv`
   - source URL, target URL, target family, suggested contextual anchor concept, reader journey rationale, evidence, confidence.
   - Include only genuinely relevant opportunities; do not manufacture links to fill a quota.

5. `duplication-and-cannibalization.csv`
   - URL A, URL B, overlap type, shared intent/evidence, proposed resolution, confidence.
   - Only include substantiated pairs/groups. If none, state none found after scope and method.

6. `priority-backlog.csv`
   - grouped implementation backlog with task ID, affected URLs, action, expected reader benefit, dependencies, risk, acceptance criteria, priority.
   - Separate content improvements from internal-link improvements and any technical follow-up.

7. `evidence/`
   - save machine-readable evidence and representative page snapshots/metadata used to support key decisions, subject to reasonable file size.
   - include the exact source file names, timestamps, crawl method, and limitations.
   - do not save secrets, credentials, or private tokens.

8. `CHECKPOINT.md`
   - audit completion status
   - exact output paths
   - Git/worktree state before and after
   - confirmation that no changes were made
   - unresolved blockers and next recommended task.

Also update:
`F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`
with a dated entry summarizing the audit and pointing to the report directory. Do not overwrite unrelated content.

## 7. Acceptance criteria

The audit is complete only if:
- Every discovered URL is represented exactly once in `url-level-action-plan.csv`.
- URL count and unique count are reconciled with source data.
- Every non-trivial recommendation has evidence and a confidence level.
- Exact URL inbound counts are not confused with pathname-only counts.
- Published vs planned/unpublished topics are distinguished.
- Editorial recommendations follow the AquaMind workflow and do not rely on word-count heuristics.
- Priority assignments are transparent and explainable.
- Internal-link opportunities are contextually justified, not quota-driven.
- Duplicate/cannibalization recommendations identify the specific overlapping pages and intent.
- Limitations and unknowns are explicit.
- All outputs exist in root `report\` at the exact paths above.
- Current-state report is updated without unrelated edits.
- No source, Sanity, schema, content, publication, Git history, or deployment changes occur.

## 8. Execution sequence

1. Inspect Git status, current branch, HEAD, and `git worktree list` in root and active worktree. Record before-state. Do not modify either.
2. Verify root `phase\` and `report\` exist. Stop if unavailable.
3. Inspect all required source files in full. Do not rely on summaries.
4. Reconcile the 374 URL dataset and production state.
5. Perform URL-level editorial, cluster, and internal-link analysis.
6. Build the action plan and evidence files.
7. Independently validate row counts, uniqueness, required fields, and priority/action consistency.
8. Update `AQUA_BLOG_CURRENT_STATE.md`.
9. Recheck Git status in both worktrees and confirm no source changes or user changes were disturbed.
10. Verify all deliverables at canonical paths and report absolute paths.

If the audit cannot reliably evaluate every URL, do not fabricate completeness. Mark individual rows `NEEDS_MANUAL_REVIEW`, explain the limitation, and still deliver a transparent partial audit with exact coverage counts.

## 9. Final response format

Return:
- overall status: `PASS`, `PARTIAL`, or `BLOCKED`
- number of URLs audited / total
- distribution by priority and recommended action
- top 5–10 systemic findings
- top 10 highest-priority URLs with short rationale
- key internal-link opportunities
- limitations and manual-review queue
- exact absolute paths for all deliverables
- Git/worktree before/after summary
- explicit confirmation: no Sanity writes, content edits, source edits, commits, pushes, merges, or deployments

Do not claim that this audit will cause Google to index the URLs. It provides evidence-based remediation priorities only.
