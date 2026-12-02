# AQUAMIND — GOOGLE SEARCH CONSOLE INDEXING REMEDIATION TASK
**Task date:** 2026-11-22  
**Project:** AquaMind / aquamind.life  
**Priority:** P0 — Google Search indexing issues  
**Execution mode:** One consolidated task; diagnose first, implement only evidence-backed fixes, verify, report.

## 0. Mission

Resume the primary SEO workstream: resolve the technical and discoverability problems behind Google Search Console (GSC) indexing exclusions for `https://www.aquamind.life`.

The user explicitly says the important issue is that indexing errors have not yet been handled. Do not divert into Database Phase 4, Problem Editorial Triage, Equipment metadata, content production, or unrelated SEO improvements.

This is an implementation task, not merely a high-level audit. Inspect the current repository/worktree, reproduce the relevant conditions, implement safe fixes supported by evidence, add regression tests, and produce a precise URL-level remediation report. Do not claim Google has indexed URLs; only Google can confirm that after recrawl/revalidation.

## 1. Source files supplied by the user

Six GSC exports dated 2026-11-22 are attached to the conversation and were inspected:

1. `aquamind.life-Coverage-2026-11-22.xlsx`
2. `aquamind.life-Latest links-2026-11-22.xlsx`
3. `aquamind.life-More sample links-2026-11-22.xlsx`
4. `aquamind.life-Breadcrumbs-2026-11-22.xlsx`
5. `aquamind.life-Https-2026-11-22.xlsx`
6. `aquamind.life-Performance-on-Search-2026-11-22.xlsx`

### 1.1 Coverage export facts

Coverage chart data runs through **2026-11-16**. Latest chart values:
- Not indexed: **551**
- Indexed: **243**

The `Vấn đề nghiêm trọng` (reason / source / validation / pages) sheet reports:

| GSC reason | Pages | Validation |
|---|---:|---|
| Page with redirect | 143 | Failed |
| Soft 404 | 2 | Failed |
| Crawled – currently not indexed | 21 | Failed |
| Excluded by `noindex` | 5 | Not started |
| Duplicate, Google chose different canonical / user did not specify canonical | 4 | Not started |
| Alternate page with proper canonical | 2 | Not started |
| Discovered – currently not indexed | 374 | Not started |
| Total not indexed | 551 | |

The counts sum to 551. Do not treat all 551 as defects. Redirects, intentional noindex, and alternate canonical pages may be correct by design. Determine URL intent and canonical target before changing anything.

Coverage chart trend:
- 2026-09-14: 104 not indexed / 178 indexed
- 2026-09-15: 418 / 215
- 2026-09-19: 519 / 225
- 2026-09-22: 542 / 256
- 2026-10-24: 537 / 247
- 2026-11-14: 551 / 243
- 2026-11-16: 551 / 243

Investigate whether the large increase around 2026-09-15 and later changes correlate with sitemap expansion, route additions, canonical/noindex policy, deployments, or crawl discovery. Do not assume causality; use Git history and current route behavior as evidence.

### 1.2 Critical limitation of the supplied exports

Both `Latest links` and `More sample links` workbooks contain **zero data rows**. The Coverage workbook provides aggregate counts only, not the affected URL lists.

Therefore:
- Do not invent the 374 / 21 / 143 / 2 affected URLs.
- Do not claim a particular URL belongs to a GSC issue group unless confirmed from a URL-level source.
- Use current sitemap, route inventory, internal links, HTTP crawl, metadata, and repository source to build a candidate inventory, clearly label candidates vs GSC-confirmed URLs.
- If the exact GSC affected URL list is essential for a specific repair, mark it `BLOCKED_ON_GSC_URL_EXPORT` and specify the exact GSC UI export needed. Continue with all independent repository/site checks and safe fixes.
- Ask the user for the missing GSC URL exports only after completing the work possible with current evidence; do not stop the entire task prematurely.

### 1.3 Other GSC exports

- Breadcrumbs: historical chart shows valid items; the two issue sheets are empty (no invalid or non-critical issue rows).
- HTTPS: chart shows zero non-HTTPS URLs; issue table is empty.
- Performance on Search: period **2026-08-20 to 2026-11-19**, 38 clicks, 9,709 impressions, CTR 0.39%, average position shown in daily chart around 22.51. Search query table is capped at 1,000 rows; page table has 214 rows. Use as prioritization context, not proof of indexing.
- Top page opportunity: `https://www.aquamind.life/...` page for aquarium filter types has 5,070 impressions, CTR 0.02%, average position 7.57 in export. This is a CTR/content-snippet opportunity, secondary to indexing defects.
- Do not broaden scope into a full content rewrite or keyword project.

## 2. Known project baseline and constraints

Project stack: Next.js + Sanity + Vercel. Public site: `https://www.aquamind.life`.

Known previous state:
- SEO Phase 02 deployed 2026-11-16, commit `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
- WEB-03 Internal Linking initiative A–I completed and accepted.
- Sitemap was verified at 588 URLs after WEB-03I; a previous Phase 2 report also counted 588 URLs, 566/566 indexable resources in sitemap at that time. Current sitemap must be fetched and re-counted; do not assume unchanged.
- Previous known SEO policy: clean listing pages index/follow with self-canonical; filtered listing URLs noindex/follow and canonical to base listing; sitemap excludes query URLs.
- Phase 2 database/discovery implementation was committed and pushed to `main` at `90770231aa548f62ceb458add6a019930aa6c595`. There may be later commits. Inspect actual current HEAD and branch before work.
- The previous Phase 3 and Problem Editorial Triage work was uncommitted in `tmp/core-impl-worktree`. Preserve all pre-existing changes. Do not discard, reset, clean, stash, or overwrite unrelated work.
- Root checkout and worktree may differ. Work only in the explicitly designated active worktree; report exact path, branch, HEAD, dirty state before and after.
- A prior Phase 1 baseline showed 566 indexable resources in sitemap, but later WEB-03I added `/collections` plus 8 child routes and sitemap became 588. The `/styles` index was not added to sitemap by policy. Verify current reality.
- Previous known technical issue: React #418 filtered listing hydration was fixed in Phase 2; filtered URLs should remain noindex/follow with canonical to base. Regression-test this policy; do not undo it.
- Current state docs include `report/AQUA_BLOG_CURRENT_STATE.md`, SEO reports, and WEB-03 reports. Read relevant current docs before modifying.

### Hard constraints
1. Do not write to Sanity, create/update content, mutate schemas, import data, or modify editorial records.
2. Do not commit, push, deploy, merge, or create a PR.
3. Do not modify the separate root checkout or unrelated worktrees.
4. Do not modify article copy/images or launch content-production work.
5. Do not weaken canonical/noindex rules merely to increase indexed URL count.
6. Do not add low-value, duplicate, parameterized, search, or filtered URLs to sitemap.
7. Do not mark a URL as indexable unless it is a genuine public landing page with unique value, HTTP 200, crawlable, self-canonical, and not noindex.
8. No fabricated GSC evidence, URL samples, crawl metrics, Google status, or validation results.
9. If a change could alter indexation of a broad route family, inspect representative URLs and route intent first; implement only if evidence confirms the current behavior is wrong.
10. Keep changes narrowly scoped to indexing/crawlability/technical SEO defects.

## 3. Required execution sequence

### Stage A — Establish exact current state
- Identify active repo/worktree, branch, HEAD, upstream, dirty/untracked files.
- Read current state and relevant SEO/WEB-03 reports.
- Preserve all pre-existing dirty changes. Record a before snapshot.
- Inspect recent Git history from the Phase 02 deployment through current HEAD, especially sitemap, robots, metadata, canonical, redirects, route additions, content publication, and `generateMetadata`.
- Fetch current production:
  - `/robots.txt`
  - `/sitemap.xml` and all sitemap indexes/children
  - representative clean and filtered listing URLs
  - representative entity detail URLs (species, plants, corals, invertebrates, equipment)
  - posts, problems, collections, styles, tools, and other public route families
- Record status, redirect chain, final URL, canonical, robots meta, X-Robots-Tag, title, H1, and sitemap membership for each sampled URL.
- Never use a single URL as proof for an entire route family.

### Stage B — Build URL-level indexing inventory
Create a deterministic script/report that inventories:
- Every URL in current sitemap (including child sitemap files).
- Every canonical public route discoverable from route definitions / CMS queries / static params / internal link graph.
- HTTP status and redirect destination for crawlable URLs.
- Canonical target and robots directives.
- Whether URL is in sitemap.
- Internal inbound-link count if it can be computed reliably from rendered pages/source.
- Page family and intended indexability.

Classify each URL:
- `INDEXABLE_AND_CORRECT`
- `INDEXABLE_BUT_MISSING_FROM_SITEMAP`
- `IN_SITEMAP_BUT_NOT_INDEXABLE`
- `REDIRECT_URL_IN_SITEMAP`
- `NOINDEX_URL_IN_SITEMAP`
- `DUPLICATE_OR_NONCANONICAL`
- `SOFT_404_OR_THIN_ROUTE_CANDIDATE`
- `HTTP_ERROR`
- `FILTERED_OR_PARAMETER_URL`
- `INTENTIONALLY_NONINDEXABLE`
- `NEEDS_GSC_URL_CONFIRMATION`

Separate confirmed live facts from inferred candidates. Do not label the inferred candidates as GSC-reported examples.

Compare the sitemap count and indexable URL count with the latest repo state. Investigate any sitemap URL that is redirected, noindex, noncanonical, duplicate, or errors. Investigate canonical indexable routes absent from sitemap.

### Stage C — Remediate each GSC category

#### C1. Discovered – currently not indexed (374)
The aggregate GSC export has no URL samples. Investigate likely discovery/crawl causes across the current site:
- public indexable routes absent from sitemap
- sitemap entries that are not linked internally
- weak/orphan routes
- large route families with low unique content or near-duplicate templates
- pagination/filter/query URLs accidentally discoverable
- links pointing to obsolete paths or redirecting URLs
- slow/server-error responses, unstable HTML, blocked resources, robots restrictions
- crawl paths to collections, taxonomy, and detail pages

Implement only evidence-backed improvements. Do not mass-add all routes to sitemap. For legitimate pages, ensure sitemap + at least one useful contextual internal link from a relevant hub/detail page. For thin/duplicate/obsolete pages, preserve or establish deliberate canonical/noindex/redirect policy.

#### C2. Crawled – currently not indexed (21)
Because exact URLs are absent, identify candidates from:
- indexable routes with weak/duplicated content
- empty or near-empty collection/category pages
- pages with missing title/H1/main content
- duplicated metadata/canonical patterns
- pages whose rendered server HTML differs materially from hydrated output
- errors or soft-404-like responses

Do not automatically rewrite content. Provide exact URL candidates, evidence, and recommended disposition. Implement technical defects (e.g. missing canonical, incorrect robots, server-rendered empty shell) only when confirmed. Content quality decisions should be reported for editorial approval, not fabricated.

#### C3. Page with redirect (143)
- Ensure no redirecting URL is emitted in sitemap.
- Ensure internal links use final canonical destination, not redirect source.
- Detect redirect chains, loops, mixed slash/www/http variants, legacy route redirects.
- Preserve intended redirects and query semantics.
- Fix only broken/avoidable chains or internal links.
- Verify destination is 200, indexable where intended, and self-canonical.
- Do not remove valid redirects simply because GSC reports them.

#### C4. Soft 404 (2)
- Locate exact URLs if possible from repository/site crawl or GSC export.
- Verify whether route is genuinely missing, intentionally empty, or valid.
- For genuinely removed/nonexistent content, return real 404/410 (as project policy allows) and remove from sitemap/internal links.
- For a valid page incorrectly returning thin/empty content, fix server rendering/data retrieval and ensure useful content in initial HTML.
- Never return 200 for a not-found page.
- If exact URL cannot be identified, mark blocked and specify required GSC export.

#### C5. Excluded by noindex (5)
- Determine whether each noindex is intentional (filtered listings, search, internal utility, duplicate) or accidental.
- Remove noindex only from genuine canonical public landing pages.
- Keep intentional noindex pages out of sitemap.
- Add tests for route-family rules.

#### C6. Duplicate / Google-selected canonical (4)
- Compare URL variants, canonical declarations, redirects, sitemap membership, internal links, and content duplication.
- Ensure consistent canonical host (`https://www.aquamind.life`) and path normalization.
- Fix conflicting canonicals or redirect/canonical mismatch only when confirmed.
- Do not blindly force self-canonical on true duplicates.

#### C7. Alternate page with proper canonical (2)
- Treat as informational unless evidence shows wrong canonical target.
- Keep alternates out of sitemap; ensure canonical destination is indexable and in sitemap if it is a valid landing page.
- Do not “fix” correct alternate canonical behavior.

### Stage D — Sitemap, robots, canonical, metadata and rendering regression
Test at minimum:
- `robots.txt` allows intended public routes and does not block CSS/JS or content required for rendering.
- Sitemap XML parses, has valid absolute URLs, uses the canonical host, contains only intended indexable 200 pages, and has no duplicates, query URLs, redirects, noindex pages, or noncanonical URLs.
- Canonical URLs are absolute, normalized, and consistent with redirects.
- Clean listings: index/follow + self-canonical.
- Filtered/search/parameterized listings: preserve intended noindex/follow + canonical base policy.
- Detail pages: index/follow + self-canonical when published and valid.
- Draft/unpublished content: never in sitemap and not publicly indexable.
- 404 routes: actual HTTP 404, not soft 404.
- Initial server HTML contains meaningful page title, H1 and main content for important routes.
- Internal links point directly to canonical destinations.
- Breadcrumb structured data and HTTPS remain clean.
- No accidental duplicate host or trailing-slash variants.

Add/update automated tests and a deterministic verification script. Tests must encode intended policy rather than force every URL to be indexed.

### Stage E — Performance opportunity (secondary)
Use the Performance export only for a concise prioritized list of pages with meaningful impressions and low CTR. Do not rewrite content as part of this task. Note the aquarium filter types page (5,070 impressions, 0.02% CTR, avg position 7.57) as a separate snippet optimization candidate, not an indexing fix.

### Stage F — Reports and final verification
Update:
- `report/AQUA_BLOG_CURRENT_STATE.md`
- a new `report/GSC_INDEXING_REMEDIATION_2026-11-22.md`
- a machine-readable URL inventory (CSV and JSON)
- a concise remediation summary with before/after counts and test results.

Report:
1. Exact current worktree/branch/HEAD and dirty state before/after.
2. Every code/config/test file changed and why.
3. All URL counts by classification.
4. Exact URLs fixed, exact old/new behavior, and evidence.
5. GSC categories addressed vs blocked by missing URL-level exports.
6. Which excluded URLs are intentional and should remain excluded.
7. Sitemap before/after count and full validation results.
8. Redirect chains/loops found and fixed.
9. Canonical/noindex/robots changes and route families affected.
10. Test commands/results, including typecheck, lint, build, full test suite, sitemap verification and HTTP crawl.
11. Known baseline failures separately; do not call pre-existing failures new regressions.
12. Explicit statement: no Sanity writes, no commit/push/deploy.

## 4. Acceptance criteria

Task can be marked `PASS` only if:
- Current site/repo state has been established and pre-existing changes preserved.
- A URL-level inventory exists with source/evidence labels.
- Every sitemap URL has been checked for status/canonical/robots/indexability.
- No redirected, noindex, noncanonical, query, duplicate, or error URL remains in sitemap unless explicitly justified and documented.
- Valid canonical public pages missing from sitemap are identified; safe additions are implemented only when justified.
- Internal links do not point to known redirecting destinations where source-level correction is possible.
- 404 and soft-404 handling is correct for identified routes.
- Canonical and robots policy has regression tests for clean vs filtered vs search vs detail routes.
- No known technical indexing defect remains unaddressed within available evidence.
- Reports clearly identify the missing GSC URL samples and do not misrepresent candidate URLs as confirmed GSC affected URLs.

If exact affected URLs for the 374/21/143/2 groups remain unavailable, the overall result must be `PARTIAL — GSC URL-level confirmation blocked`, even if repository-level fixes and tests pass. State exactly which additional GSC export is required.

## 5. Required missing GSC exports (only if needed after repo-level investigation)

From Search Console → Indexing → Pages:
- For each reason group (`Discovered – currently not indexed`, `Crawled – currently not indexed`, `Page with redirect`, `Soft 404`, `Excluded by noindex`, `Duplicate`, `Alternate page with proper canonical`), open the issue and export the **Examples / affected URLs** table to CSV or Sheets.
- Export all rows/pages available, not only the aggregate chart.
- For URL Inspection, inspect representative URLs only after the URL list is known.

Do not ask for these exports before completing all independent site/repository checks.

## 6. Execution boundaries

This task authorizes investigation, implementation of safe code/config/test fixes, and report updates in the active designated worktree only. It does **not** authorize:
- Sanity mutations or content edits
- commit, push, merge, PR
- Vercel deployment
- destructive Git operations
- unrelated Database/Problem/Equipment/Vietnam tasks
- broad content rewrites

Stop immediately if the worktree identity is ambiguous, if preserving existing dirty files cannot be guaranteed, or if a required change would affect a broad URL family without sufficient evidence. Explain the blocker and do not guess.
