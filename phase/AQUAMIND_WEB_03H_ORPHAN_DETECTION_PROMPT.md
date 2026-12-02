# AQUAMIND WEB-03H — ORPHAN DETECTION & LINK OPPORTUNITY AUDIT

## Mission

Execute WEB-03H only: a read-only orphan detection and internal-link opportunity audit for AquaMind.

WEB-03G is accepted as PASS. Continue from its exact worktree state and preserve all approved WEB-03C through WEB-03G work. WEB-03H is an audit/report phase, not an implementation or Sanity-mutation phase.

## 1. Mandatory operating rules

1. Read and follow the repository's mandatory SPEC gates in their required order. Stop immediately on any FAIL or BLOCKED gate.
2. Read the authoritative project instructions and current state before touching anything:
   - `report/AQUA_BLOG_CURRENT_STATE.md`
   - `report/AQUAMIND_WEB_03_CHECKPOINT.md`
   - `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`
   - `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`
   - `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`
   - WEB-03D, WEB-03E, WEB-03F, and final WEB-03G reports
   - Relevant WEB-03 / WEB-02 specifications and mandatory SPEC documents.
3. Verify the exact baseline and current worktree state. Known baseline: `56d3bde6e0fe0833dc134c3f62a62084e8907eec` (`origin/main` / production baseline). WEB-03G reported `tmp/core-impl-worktree`, HEAD `56d3bde`, and 37 worktree entries. Re-verify; do not assume these remain current.
4. Use the established isolated worktree. Do not use or clean the stale/dirty root checkout. Do not overwrite, reset, clean, stash, rebase, merge, or discard existing work.
5. Preserve all WEB-03C/D/E/F/G carry-over changes byte-for-byte. If a mandatory gate identifies a blocker, stop and report.
6. Read-only only. Do not write to Sanity or mutate content/data.
7. No schema, application code, UI, URL/redirect/canonical/robots/sitemap/metadata, migration, or content changes.
8. No commit, push, merge, rebase, reset, clean, stash, deploy, Vercel/DNS/environment action, or production mutation.
9. Do not begin WEB-03I.
10. Update only the designated WEB-03H report, WEB-03 checkpoint, and current-state report.

## 2. Objective and definition

Identify pages/resources that are genuinely orphaned or weakly connected in the current AquaMind internal-link graph. Distinguish them from resources intentionally discoverable through navigation, hubs, taxonomy, tools, sitemap, or other valid entry points.

Do not equate “no contextual inbound link” with “orphan” automatically. Report evidence and classification separately.

Audit the actual published resource families supported by repository and Sanity data:
- Posts / articles
- Species
- Plants
- Corals
- Invertebrates
- Equipment
- Problems
- Tools / calculators
- Learning paths / collections
- Categories and knowledge hubs
- Inspiration resources, where routable

Use the actual route inventory and published documents. Do not invent resource types, routes, or records.

## 3. Required graph model

Build an evidence-based directed graph from actual rendered internal links and approved relationships. Distinguish:

### A. Rendered inbound links

Count and list actual inbound internal links from:
- Global navigation and footer
- Homepage and hub pages
- Category pages
- Article body links
- Article relationship modules from WEB-03D
- Entity relationship modules
- Problem/tool relationship modules from WEB-03F
- Learning-path modules
- Breadcrumbs and other persistent navigation

Count unique source pages separately from total link instances. Deduplicate repeated instances from the same source when calculating unique referring pages, but retain raw counts separately.

### B. Data relationships that may or may not render

Track separately:
- `post.relatedPosts`
- Entity reverse references to posts/problems
- `tool.relatedPosts`
- `problem.relatedTools`
- `collection.steps[].post`
- Other relationships confirmed by the current schema and WEB-03B matrix

A stored reference is not an inbound link unless the current UI actually renders it. Do not count unused data references as rendered links.

### C. Crawl/discovery entry points

Record whether a resource is reachable through:
- Sitemap
- Global navigation
- Homepage
- Category/hub index
- Search or listing pages
- Parent/child taxonomy
- Breadcrumbs
- Any other real, verified entry point

Sitemap inclusion alone does not mean the resource has a healthy internal-link path. Conversely, a page with no contextual inbound link may not be a true orphan if a useful index/hub path exists.

## 4. Classification

Use these classifications:

1. **True orphan** — published, indexable route with zero verified rendered internal inbound links and no meaningful internal discovery path beyond sitemap/direct URL.
2. **Weakly connected** — one inbound source, or only a low-prominence/indirect route, or a relationship technically present but poorly surfaced.
3. **Hub/index discoverable** — no contextual inbound link, but reachable through a meaningful category, hub, listing, or navigation path.
4. **Sitemap-only discoverable** — no meaningful rendered inbound path found, but included in sitemap.
5. **Intentionally standalone / exempt** — route type intentionally standalone or not expected to receive ordinary contextual links; explain why.
6. **Not indexable / not in scope** — draft, unpublished, no route, noindex, invalid/malformed slug, redirect-only, or otherwise excluded. State why.

Do not classify based only on a numeric threshold. Explain the evidence and route type.

## 5. Edge cases and safeguards

- Exclude drafts and unpublished documents from the published orphan denominator.
- Exclude documents without a valid public route, and separately report malformed slugs.
- Preserve the WEB-03G exception:
  - Post `_id`: `29185395-aafd-44b6-bb37-3f489d604a56`
  - Slug: `Slug neocaridina-shrimp-reproduction-cycle`
  - Status: `SKIPPED — MALFORMED TARGET SLUG`
  - Do not edit or normalize it.
- Do not count self-links as inbound discovery.
- Detect duplicate links, broken internal hrefs, external links, query-only URLs, fragment-only URLs, and malformed internal hrefs separately.
- Report both:
  - total inbound links including global chrome
  - contextual/content-level inbound links excluding global chrome
- Do not let global navigation counts hide resources with no contextual links.
- Avoid false positives caused by aliases, trailing slashes, URL encoding, locale variants, canonical paths, or redirects. Document normalization rules and preserve raw href evidence.
- Avoid false negatives caused by relationship modules that render only for published targets or only when a Sanity tool document exists.
- Preserve WEB-03D article module semantics, WEB-03E category URL behavior, WEB-03F tool/problem loop, and WEB-03G entity links.
- Coral coverage remains a known editorial gap (0/48 coral records with related articles after WEB-03G); do not manufacture links to unrelated freshwater articles.
- Do not propose mass linking, automatic cross-linking, or links based only on shared keywords.

## 6. Required outputs

### 6.1 Executive summary
- Total published routable resources audited by family
- Number and percentage in each classification
- True orphan count
- Weakly connected count
- Sitemap-only count
- Excluded count and reasons
- Main patterns and limitations

### 6.2 Resource-level inventory

For every audited route, include where available:
- Resource family/type
- Document ID
- Title/name
- Canonical route
- Published/indexable status
- Total inbound link instances
- Unique inbound source pages
- Contextual inbound count
- Global navigation/footer inbound count
- Data relationship inbound count (separate from rendered links)
- Discovery path(s)
- Sitemap presence
- Classification
- Evidence / source route(s)
- Recommended action, or “No action”

Do not expose secrets, tokens, credentials, or private environment values.

### 6.3 Orphan and weak-connectivity lists

For each item:
- Explain why it received that classification.
- Show actual inbound source routes or state that none were found.
- Identify the most relevant existing hub/article/problem/tool/path that could provide a useful link, if one exists.
- Label each suggestion:
  - `HIGH` — strong reader journey and direct topical relevance
  - `MEDIUM` — plausible but needs editorial confirmation
  - `LOW` — speculative; do not recommend implementation
- Explain why the link helps the reader, not just the graph.
- If no defensible target exists, say so.

### 6.4 Coverage and family analysis

Compare connectivity across resource families. Highlight uneven patterns such as:
- Articles versus entity records
- Coral records with no article references
- Equipment/problem connectivity after WEB-03G
- Learning paths and hubs
- Category hub discoverability

Recalculate from read-only data; do not assume old counts remain current. Explain discrepancies.

### 6.5 Reproducibility

Document:
- Data sources and query scopes
- Route inventory source
- Link extraction method
- URL normalization rules
- Exclusions
- Counting rules
- Unavailable evidence
- Commands/scripts run and outputs
- Git/worktree before/after status

If a helper script is necessary, do not add it to application code. Prefer a temporary/read-only audit method. If a persistent script is required, stop and report the proposal rather than adding it.

## 7. Validation

- Verify counts with at least two independent checks where practical.
- Sample-check every resource family and all items classified as true orphan.
- Confirm reported inbound links resolve to actual current routes and render in the relevant page/module.
- Confirm drafts and non-indexable routes do not contaminate the published denominator.
- Verify sitemap-only versus hub-discoverable distinctions.
- Confirm no source changes or Sanity mutations occurred.
- Re-run `git status` and diff/inventory checks to confirm carry-over is preserved.
- No production deploy or mutating production request. Safe read-only runtime/build inspection is acceptable.

## 8. Deliverables

Create/update:
1. `report/AQUAMIND_WEB_03H_ORPHAN_DETECTION.md` — full methodology, resource-level inventory, classifications, evidence, recommendations, limitations, validation.
2. `report/AQUAMIND_WEB_03_CHECKPOINT.md` — WEB-03H status and evidence.
3. `report/AQUA_BLOG_CURRENT_STATE.md` — concise WEB-03H outcome and unresolved risks.

## 9. Acceptance criteria

WEB-03H may be marked **PASS** only if:
- All mandatory SPEC gates passed in order.
- Exact baseline/worktree and WEB-03C through WEB-03G carry-over are verified and preserved.
- Published routable resource inventory is complete for in-scope families, or gaps are explicitly documented and status is PARTIAL/BLOCKED.
- Rendered links and stored data relationships are counted separately.
- Global chrome links are separated from contextual links.
- Every true-orphan classification has auditable evidence and sample verification.
- Sitemap-only, hub-discoverable, weakly connected, exempt, and excluded resources are not conflated.
- Recommendations are reader-journey-based, not keyword-only.
- All three reports are updated.
- No source code, Sanity data, schema, URL, SEO policy, or production state changed.
- No commit/push/deploy occurred.
- WEB-03I has not started.

If a mandatory gate fails, stop immediately and mark BLOCKED. If a non-critical source is unavailable, document it and downgrade the result; do not claim a complete orphan audit.

## 10. Final response format

Report:
- Final status: PASS / PARTIAL / BLOCKED
- Baseline and worktree verification
- Resource counts by family and classification
- True orphan / weakly connected totals
- Key high-confidence opportunities
- Exclusions and limitations
- Validation results
- Files updated
- Explicit confirmation: read-only; no Sanity writes; no code/schema/URL/SEO changes; no commit/push/deploy; WEB-03I not started

Do not start WEB-03I or remediation. Return the report for review and wait for explicit approval.
