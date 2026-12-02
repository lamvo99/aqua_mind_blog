# AQUAMIND — PERSISTENT WORKTREE ARTIFACT LOCATION POLICY

**Applies to:** This task and every subsequent AquaMind implementation, audit, review, migration, testing, and remediation task, regardless of which Git worktree is used.

## Mandatory directory convention

The canonical project artifact directories are always in the project root:

- Task / instruction Markdown files: `F:\AquaMind\aqua_mind_blog\phase\`
- Reports, audit outputs, CSV/JSON evidence, verification results and checkpoints: `F:\AquaMind\aqua_mind_blog\report\`

This convention does **not** change when code work is performed in:

`F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

### Required behavior for every future task

1. Before starting, resolve and verify the canonical project root:
   `F:\AquaMind\aqua_mind_blog`
2. Read task instructions from the root `phase` directory.
3. Save every generated task/prompt `.md` file in the root `phase` directory.
4. Save every generated report, audit result, CSV, JSON, evidence file, screenshot, and checkpoint in the root `report` directory (use a clearly named task subdirectory where appropriate).
5. If code is being edited in `tmp\core-impl-worktree`, keep source-code changes in that worktree, but still write task and report artifacts to the canonical root directories above.
6. Do not create duplicate `phase` or `report` directories under `tmp\core-impl-worktree`, unless the user explicitly requests a temporary working copy. The canonical deliverable must still be written to the root directories.
7. Do not silently fall back to `tmp\core-impl-worktree\phase` or `tmp\core-impl-worktree\report`.
8. Do not overwrite an existing task/report with the same name without checking it first. Use a new versioned filename or task-specific subdirectory when necessary.
9. At task completion, report the exact absolute paths of all generated artifacts and verify that each file exists at the canonical location.
10. This path convention is independent of Git status. Do not stage, commit, push, or deploy task/report files merely because they are stored in the project root. Follow the explicit Git authorization for each task.
11. Do not copy, move, or overwrite source code between root checkout and worktree to satisfy this artifact-location rule. The rule applies to task and report artifacts, not source-code ownership.
12. If the root `phase` or `report` directory is unavailable or write access is denied, stop and report the blocker. Do not silently save elsewhere.

### Path mapping

| Artifact | Canonical location |
|---|---|
| Task prompt / implementation instructions | `F:\AquaMind\aqua_mind_blog\phase\<task-name>.md` |
| Final report | `F:\AquaMind\aqua_mind_blog\report\<task-name>\...` |
| CSV / JSON inventories | `F:\AquaMind\aqua_mind_blog\report\<task-name>\...` |
| Verification evidence | `F:\AquaMind\aqua_mind_blog\report\<task-name>\evidence\...` |
| Application source code | Active authorized Git worktree |
| Git commit / push / deploy | Only when explicitly authorized |

This policy is persistent and must be copied into or referenced by every future AquaMind task prompt. Do not ask the user again which directory to use.

---

# AQUAMIND — GSC URL-LEVEL INDEXING TRIAGE (READ-ONLY)
**Date:** 2026-11-23  
**Production:** https://www.aquamind.life  
**Current deployed GSC remediation commit:** `01e867929dbdc15c1a0a1271b6bf9cba608bf883`  
**Task type:** One consolidated URL-level investigation; no new implementation phase.

## Task file placement

This instruction file itself must be stored at:
`F:\AquaMind\aqua_mind_blog\phase\AQUAMIND_GSC_URL_LEVEL_TRIAGE_2026-11-23.md`

If OpenCode is launched from `tmp\\core-impl-worktree`, it must still write all generated reports to the root `F:\\AquaMind\\aqua_mind_blog\\report\\` directory as specified below.

## Mission

Perform a URL-by-URL reconciliation of the exact GSC exports supplied below against the current production website, its 589-URL sitemap, route behavior, canonical/robots directives, and internal links.

The user has already completed the GSC technical remediation deployment. Do NOT start another broad SEO audit, do NOT create a new phase, and do NOT edit code/content. The goal is to determine exactly which URLs need action and which should remain excluded.

This is a READ-ONLY task. Deliver one final triage matrix and a concise decision summary. Do not ask the user to re-export files already supplied.

## Source-of-truth GSC exports

Three workbooks were inspected directly:

1. `aquamind.life-Coverage-Drilldown-2026-11-23 (1)(1).xlsx`
   - Issue: `Đã phát hiện thấy – hiện chưa được lập chỉ mục` (Discovered – currently not indexed)
   - Exact rows: **374**
   - Columns: URL, Lần thu thập dữ liệu cuối cùng
   - Every one of the 374 rows has `1970-01-01` in last-crawl column. Treat this as no crawl timestamp / export sentinel, NOT as an actual crawl date.
   - Metadata says sitemap source: `Tất cả các trang đã biết` (All known pages). This does NOT prove every URL is in the submitted sitemap.

2. `aquamind.life-Coverage-Validation-2026-11-23.xlsx`
   - Issue: `Đã thu thập dữ liệu – hiện chưa được lập chỉ mục` (Crawled – currently not indexed)
   - Exact rows: **21**
   - Columns: URL, Lần thu thập dữ liệu cuối cùng, Trạng thái
   - All statuses are `Đang chờ` (Pending).
   - Actual crawl dates range from 2026-06-24 to 2026-09-29.

3. `aquamind.life-Coverage-Drilldown-2026-11-23.xlsx`
   - Issue: `Trang có lệnh chuyển hướng` (Page with redirect)
   - Exact rows: **143**
   - These are included as context to verify redirect classification and internal-link/sitemap consistency. Do not attempt to remove valid canonical redirects.

### 374 Discovered URL family distribution

- `category`: 10
- `corals`: 32
- `equipment`: 22
- `hubs`: 2
- `inspiration`: 4
- `invertebrates`: 42
- `plants`: 52
- `posts`: 2
- `problems`: 25
- `species`: 181
- `styles`: 2

Total = 374. These are all exact GSC URLs, not inferred candidates.

## Required checks

### A. Establish production baseline
- Confirm production alias responds: `https://www.aquamind.life`.
- Fetch current `/sitemap.xml` and `/robots.txt`.
- Confirm sitemap currently has 589 URLs (or report actual current count if changed).
- Parse all sitemap URLs and child sitemap URLs if any.
- For each GSC URL, test HTTP status, redirect chain, final URL, canonical, robots meta, X-Robots-Tag, content type, title, H1, and sitemap membership.
- Do not rely on stale pre-deploy reports; test current production.

### B. Reconcile the 374 Discovered URLs
For each of the exact 374 URLs:
1. Is it currently in sitemap?
2. Does it return 200 directly, or redirect/404/error?
3. Is it indexable (`index,follow`, no X-Robots noindex)?
4. Is canonical self-referential and on `https://www.aquamind.life`?
5. Is the initial server HTML meaningful (title, H1, primary content; not an empty client shell)?
6. Is there at least one crawlable internal HTML link from a relevant indexable page?
7. Count distinct internal inbound links if reliably measurable; include source URLs for each link where possible.
8. Identify page family and whether it is a legitimate standalone search landing page.
9. Check whether links to it are hidden behind client-only interactions, forms, search, filters, or pagination.
10. Record whether the page has been included in the sitemap and whether a referring sitemap is reported by GSC only if source data supports that claim.

Important: because the GSC last-crawl field is `1970-01-01` for all 374, do not claim these URLs were crawled. The GSC issue itself says discovered/not indexed. The objective is to find discovery and crawl-path weaknesses, not to assume a content-quality problem.

### C. Reconcile the 21 Crawled URLs
For each URL:
1. Verify current HTTP, final URL, canonical, robots, sitemap membership and server HTML.
2. Compare with the crawl date in the export; note that dates predate the 2026-11-23 deployment.
3. Separate true indexable content pages from non-indexable technical resources and search/filter URLs.
4. For actual content pages, inspect unique content, word/content structure only as diagnostic evidence, template duplication, title/H1, structured data if present, internal inbound links, and links from relevant hubs.
5. Do not rewrite content. Recommend specific editorial review only if evidence supports a quality/duplication concern.
6. For assets (`.woff2`, manifest) and search/filter URLs, determine correct intended policy. Do not ask Google to index assets or parameterized search pages.
7. Do not classify a page as a technical error just because Google chose not to index it.

### D. Reconcile the 143 redirect URLs
For each URL:
- Verify status and final destination.
- Check for redirect chains/loops.
- Confirm whether the final destination is 200, indexable where appropriate, and self-canonical.
- Check if any internal HTML links point to redirecting source URLs.
- Check if any redirecting source URL appears in sitemap.
- Classify valid host/scheme normalization redirects separately from obsolete or incorrect redirects.
- Do not change redirect behavior in this task.

### E. Priority and decisions
Assign exactly one disposition per URL:

- `KEEP_INDEXABLE_MONITOR`
- `FIX_SITEMAP_MEMBERSHIP`
- `FIX_INTERNAL_LINK_DISCOVERY`
- `FIX_HTTP_OR_REDIRECT`
- `FIX_CANONICAL_OR_ROBOTS`
- `EDITORIAL_REVIEW_REQUIRED`
- `INTENTIONAL_NOINDEX`
- `INTENTIONAL_REDIRECT`
- `NON_HTML_ASSET_NOT_FOR_INDEX`
- `REMOVE_OR_404_IF_INVALID`
- `NEEDS_MANUAL_REVIEW`

For each disposition, include:
- exact URL
- GSC issue group
- route family
- HTTP status
- final URL
- sitemap membership
- canonical URL
- robots directive
- internal inbound link count and sample source URLs
- page title and H1
- evidence/observations
- recommended next action
- priority (`P0`, `P1`, `P2`, `NONE`)
- confidence (`HIGH`, `MEDIUM`, `LOW`)

Do not make recommendations from URL slugs alone. Inspect actual production response/content.

### F. Required deliverables
Create under `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-23-url-triage\` (NOT inside `tmp\core-impl-worktree\report`):
1. `url-triage.csv` — all **538 rows** (374 + 21 + 143), exact GSC URLs, one row per issue occurrence. If the same URL appears in multiple issue exports, preserve each issue occurrence and also provide a deduplicated view.
2. `url-triage.json` — same records.
3. `url-triage-deduplicated.csv` — one row per unique URL, all issue groups retained.
4. `summary.md` — totals by GSC issue, disposition, page family, priority, confidence; key findings; clear next actions.
5. `sitemap-reconciliation.csv` — all 374 + 21 content URLs with sitemap membership.
6. `internal-link-gaps.csv` — only URLs with zero or weak crawlable internal inbound links.
7. `evidence/` — small JSON/text evidence snapshots for failed or suspicious URLs; avoid dumping entire pages.
8. `audit-metadata.json` — run time, production host, deployed commit if verifiable, sitemap count, crawl method and limitations.

### G. Final report must answer
1. Of 374 Discovered URLs, how many are in the current sitemap?
2. How many return 200 directly and are indexable?
3. How many have zero crawlable internal inbound links?
4. Which page families have the largest discovery gap?
5. Which 21 Crawled URLs are genuine indexable content pages vs intentional non-indexable resources?
6. Which 143 redirects are expected canonicalization vs incorrect/chain/linked redirects?
7. Which exact URLs need action, and what exact action?
8. Which URLs should deliberately remain excluded?
9. What can be fixed with internal linking/configuration vs editorial work?
10. What evidence is still unavailable from GSC or production?

## Safety and execution constraints

- READ ONLY: no source code, config, Sanity, CMS content, schema, sitemap generation logic, redirects, metadata or internal links may be modified.
- No commit, push, deploy, PR, branch/worktree creation, stash, reset, clean or destructive operation.
- Do not alter the existing worktree or the 68 pre-existing uncommitted entries. Task and report artifacts must still be written to the canonical root `phase` and `report` directories defined above.
- Do not create another generic audit or phase.
- Do not treat 1970-01-01 as a real crawl date.
- Do not say that Google indexed a URL; only report GSC data as supplied.
- Do not request URL exports again; they are included below.
- If a URL cannot be fetched or an internal link graph cannot be measured, mark the field unknown and explain the limitation. Never guess.
- If the 589 sitemap URL count has changed, report the actual live count and compare it with the deployed remediation report.

## Exact GSC URL list — 374 Discovered

1. https://www.aquamind.life/category/aquarium-care | last_crawl=1970-01-01 00:00:00
2. https://www.aquamind.life/category/aquarium-equipment | last_crawl=1970-01-01 00:00:00
3. https://www.aquamind.life/category/aquatic-plants | last_crawl=1970-01-01 00:00:00
4. https://www.aquamind.life/category/beginner-guides | last_crawl=1970-01-01 00:00:00
5. https://www.aquamind.life/category/equipment | last_crawl=1970-01-01 00:00:00
6. https://www.aquamind.life/category/freshwater-fish | last_crawl=1970-01-01 00:00:00
7. https://www.aquamind.life/category/maintenance | last_crawl=1970-01-01 00:00:00
8. https://www.aquamind.life/category/pest-and-problems | last_crawl=1970-01-01 00:00:00
9. https://www.aquamind.life/category/science-and-research | last_crawl=1970-01-01 00:00:00
10. https://www.aquamind.life/category/shrimp | last_crawl=1970-01-01 00:00:00
11. https://www.aquamind.life/corals/acan-lord | last_crawl=1970-01-01 00:00:00
12. https://www.aquamind.life/corals/alveopora-coral | last_crawl=1970-01-01 00:00:00
13. https://www.aquamind.life/corals/briareum-asbestinum | last_crawl=1970-01-01 00:00:00
14. https://www.aquamind.life/corals/capnella-imbricata | last_crawl=1970-01-01 00:00:00
15. https://www.aquamind.life/corals/caulastrea-furcata | last_crawl=1970-01-01 00:00:00
16. https://www.aquamind.life/corals/coral-gorgonian | last_crawl=1970-01-01 00:00:00
17. https://www.aquamind.life/corals/coral-lobophytum-leather | last_crawl=1970-01-01 00:00:00
18. https://www.aquamind.life/corals/coral-porites | last_crawl=1970-01-01 00:00:00
19. https://www.aquamind.life/corals/coral-turbinaria | last_crawl=1970-01-01 00:00:00
20. https://www.aquamind.life/corals/dendronephthya | last_crawl=1970-01-01 00:00:00
21. https://www.aquamind.life/corals/dendrophyllia-spp | last_crawl=1970-01-01 00:00:00
22. https://www.aquamind.life/corals/discosoma-spp | last_crawl=1970-01-01 00:00:00
23. https://www.aquamind.life/corals/echinophyllia-spp | last_crawl=1970-01-01 00:00:00
24. https://www.aquamind.life/corals/euphyllia-divisa | last_crawl=1970-01-01 00:00:00
25. https://www.aquamind.life/corals/euphyllia-glabrescens | last_crawl=1970-01-01 00:00:00
26. https://www.aquamind.life/corals/favia-favus | last_crawl=1970-01-01 00:00:00
27. https://www.aquamind.life/corals/fungia-coral | last_crawl=1970-01-01 00:00:00
28. https://www.aquamind.life/corals/galaxea | last_crawl=1970-01-01 00:00:00
29. https://www.aquamind.life/corals/lobophyllia-spp | last_crawl=1970-01-01 00:00:00
30. https://www.aquamind.life/corals/montipora-digitata | last_crawl=1970-01-01 00:00:00
31. https://www.aquamind.life/corals/palythoa-spp | last_crawl=1970-01-01 00:00:00
32. https://www.aquamind.life/corals/pavona-cactusis | last_crawl=1970-01-01 00:00:00
33. https://www.aquamind.life/corals/plerogyra-sinuosa | last_crawl=1970-01-01 00:00:00
34. https://www.aquamind.life/corals/pocillopora | last_crawl=1970-01-01 00:00:00
35. https://www.aquamind.life/corals/rhodactis-spp | last_crawl=1970-01-01 00:00:00
36. https://www.aquamind.life/corals/scolymia | last_crawl=1970-01-01 00:00:00
37. https://www.aquamind.life/corals/sinularia-leather | last_crawl=1970-01-01 00:00:00
38. https://www.aquamind.life/corals/stylophora-pistillata | last_crawl=1970-01-01 00:00:00
39. https://www.aquamind.life/corals/stylophora-pistillata-catspaw | last_crawl=1970-01-01 00:00:00
40. https://www.aquamind.life/corals/sun-coral | last_crawl=1970-01-01 00:00:00
41. https://www.aquamind.life/corals/tubing-coral | last_crawl=1970-01-01 00:00:00
42. https://www.aquamind.life/corals/xenia-spp | last_crawl=1970-01-01 00:00:00
43. https://www.aquamind.life/equipment/air-pump | last_crawl=1970-01-01 00:00:00
44. https://www.aquamind.life/equipment/air-stone | last_crawl=1970-01-01 00:00:00
45. https://www.aquamind.life/equipment/algae-scraper | last_crawl=1970-01-01 00:00:00
46. https://www.aquamind.life/equipment/aquarium-chiller | last_crawl=1970-01-01 00:00:00
47. https://www.aquamind.life/equipment/aquarium-cooling-fan | last_crawl=1970-01-01 00:00:00
48. https://www.aquamind.life/equipment/aquarium-soil-substrate | last_crawl=1970-01-01 00:00:00
49. https://www.aquamind.life/equipment/aquarium-thermometer | last_crawl=1970-01-01 00:00:00
50. https://www.aquamind.life/equipment/aquasoil-substrate | last_crawl=1970-01-01 00:00:00
51. https://www.aquamind.life/equipment/auto-top-off-system | last_crawl=1970-01-01 00:00:00
52. https://www.aquamind.life/equipment/co-cylinder | last_crawl=1970-01-01 00:00:00
53. https://www.aquamind.life/equipment/dechlorinator | last_crawl=1970-01-01 00:00:00
54. https://www.aquamind.life/equipment/digital-heater | last_crawl=1970-01-01 00:00:00
55. https://www.aquamind.life/equipment/filter-floss | last_crawl=1970-01-01 00:00:00
56. https://www.aquamind.life/equipment/gravel-vacuum | last_crawl=1970-01-01 00:00:00
57. https://www.aquamind.life/equipment/internal-filter | last_crawl=1970-01-01 00:00:00
58. https://www.aquamind.life/equipment/media-reactor | last_crawl=1970-01-01 00:00:00
59. https://www.aquamind.life/equipment/par-meter | last_crawl=1970-01-01 00:00:00
60. https://www.aquamind.life/equipment/reef-led-light | last_crawl=1970-01-01 00:00:00
61. https://www.aquamind.life/equipment/refractometer | last_crawl=1970-01-01 00:00:00
62. https://www.aquamind.life/equipment/return-pump | last_crawl=1970-01-01 00:00:00
63. https://www.aquamind.life/equipment/water-test-strips | last_crawl=1970-01-01 00:00:00
64. https://www.aquamind.life/equipment/wave-maker | last_crawl=1970-01-01 00:00:00
65. https://www.aquamind.life/hubs | last_crawl=1970-01-01 00:00:00
66. https://www.aquamind.life/hubs/aquarium-equipment | last_crawl=1970-01-01 00:00:00
67. https://www.aquamind.life/inspiration/amazon-biotope | last_crawl=1970-01-01 00:00:00
68. https://www.aquamind.life/inspiration/planted-community-aquarium | last_crawl=1970-01-01 00:00:00
69. https://www.aquamind.life/inspiration/reef-nano | last_crawl=1970-01-01 00:00:00
70. https://www.aquamind.life/inspiration/small-iwagumi-nano | last_crawl=1970-01-01 00:00:00
71. https://www.aquamind.life/invertebrates/anentome-helena | last_crawl=1970-01-01 00:00:00
72. https://www.aquamind.life/invertebrates/astraea-snail | last_crawl=1970-01-01 00:00:00
73. https://www.aquamind.life/invertebrates/astropecten-polyacanthus | last_crawl=1970-01-01 00:00:00
74. https://www.aquamind.life/invertebrates/atyopsis-moluccensis | last_crawl=1970-01-01 00:00:00
75. https://www.aquamind.life/invertebrates/brittle-star | last_crawl=1970-01-01 00:00:00
76. https://www.aquamind.life/invertebrates/caridina-babaulti | last_crawl=1970-01-01 00:00:00
77. https://www.aquamind.life/invertebrates/caridina-cantonensis | last_crawl=1970-01-01 00:00:00
78. https://www.aquamind.life/invertebrates/caridina-cantonensis-king-kong | last_crawl=1970-01-01 00:00:00
79. https://www.aquamind.life/invertebrates/caridina-dennerli | last_crawl=1970-01-01 00:00:00
80. https://www.aquamind.life/invertebrates/caridina-multidentata | last_crawl=1970-01-01 00:00:00
81. https://www.aquamind.life/invertebrates/caridina-snowball | last_crawl=1970-01-01 00:00:00
82. https://www.aquamind.life/invertebrates/cerith-snail | last_crawl=1970-01-01 00:00:00
83. https://www.aquamind.life/invertebrates/chocolate-chip-starfish | last_crawl=1970-01-01 00:00:00
84. https://www.aquamind.life/invertebrates/geosesarma-dennerle | last_crawl=1970-01-01 00:00:00
85. https://www.aquamind.life/invertebrates/holothuria | last_crawl=1970-01-01 00:00:00
86. https://www.aquamind.life/invertebrates/hymenocera-picta | last_crawl=1970-01-01 00:00:00
87. https://www.aquamind.life/invertebrates/limnopilos-naiyanetri | last_crawl=1970-01-01 00:00:00
88. https://www.aquamind.life/invertebrates/lysmata-amboinensis | last_crawl=1970-01-01 00:00:00
89. https://www.aquamind.life/invertebrates/lysmata-debelius | last_crawl=1970-01-01 00:00:00
90. https://www.aquamind.life/invertebrates/lysmata-wurdemanni | last_crawl=1970-01-01 00:00:00
91. https://www.aquamind.life/invertebrates/magnificent-anemone | last_crawl=1970-01-01 00:00:00
92. https://www.aquamind.life/invertebrates/melanoides-tuberculata | last_crawl=1970-01-01 00:00:00
93. https://www.aquamind.life/invertebrates/mithraculus-sculptus | last_crawl=1970-01-01 00:00:00
94. https://www.aquamind.life/invertebrates/nassarius-spp | last_crawl=1970-01-01 00:00:00
95. https://www.aquamind.life/invertebrates/neocaridina-blue-diamond | last_crawl=1970-01-01 00:00:00
96. https://www.aquamind.life/invertebrates/neocaridina-davidi | last_crawl=1970-01-01 00:00:00
97. https://www.aquamind.life/invertebrates/neocaridina-davidi-cherry | last_crawl=1970-01-01 00:00:00
98. https://www.aquamind.life/invertebrates/neritina-natalensis | last_crawl=1970-01-01 00:00:00
99. https://www.aquamind.life/invertebrates/paguristes-cadenati | last_crawl=1970-01-01 00:00:00
100. https://www.aquamind.life/invertebrates/palaemon-paludosus | last_crawl=1970-01-01 00:00:00
101. https://www.aquamind.life/invertebrates/pencil-urchin | last_crawl=1970-01-01 00:00:00
102. https://www.aquamind.life/invertebrates/perisesarma-bidens | last_crawl=1970-01-01 00:00:00
103. https://www.aquamind.life/invertebrates/pom-pom-crab | last_crawl=1970-01-01 00:00:00
104. https://www.aquamind.life/invertebrates/pomacea-bridgesii | last_crawl=1970-01-01 00:00:00
105. https://www.aquamind.life/invertebrates/procambarus-clarkii-blue | last_crawl=1970-01-01 00:00:00
106. https://www.aquamind.life/invertebrates/sabellastarte-magnifica | last_crawl=1970-01-01 00:00:00
107. https://www.aquamind.life/invertebrates/sebae-anemone | last_crawl=1970-01-01 00:00:00
108. https://www.aquamind.life/invertebrates/sexy-anemone-shrimp | last_crawl=1970-01-01 00:00:00
109. https://www.aquamind.life/invertebrates/stenopus-hispidus | last_crawl=1970-01-01 00:00:00
110. https://www.aquamind.life/invertebrates/turbo-spp | last_crawl=1970-01-01 00:00:00
111. https://www.aquamind.life/invertebrates/tylomelania-spp | last_crawl=1970-01-01 00:00:00
112. https://www.aquamind.life/invertebrates/vittina-natalensis | last_crawl=1970-01-01 00:00:00
113. https://www.aquamind.life/plants/aegagropila-linnaei | last_crawl=1970-01-01 00:00:00
114. https://www.aquamind.life/plants/alternanthera-reineckii | last_crawl=1970-01-01 00:00:00
115. https://www.aquamind.life/plants/alternanthera-reineckii-mini | last_crawl=1970-01-01 00:00:00
116. https://www.aquamind.life/plants/amazon-sword | last_crawl=1970-01-01 00:00:00
117. https://www.aquamind.life/plants/ambulia | last_crawl=1970-01-01 00:00:00
118. https://www.aquamind.life/plants/anacharis | last_crawl=1970-01-01 00:00:00
119. https://www.aquamind.life/plants/anubias-barteri | last_crawl=1970-01-01 00:00:00
120. https://www.aquamind.life/plants/anubias-nana-petite | last_crawl=1970-01-01 00:00:00
121. https://www.aquamind.life/plants/bacopa-caroliniana | last_crawl=1970-01-01 00:00:00
122. https://www.aquamind.life/plants/blyxa-japonica | last_crawl=1970-01-01 00:00:00
123. https://www.aquamind.life/plants/bucephalandra | last_crawl=1970-01-01 00:00:00
124. https://www.aquamind.life/plants/cabomba-caroliniana | last_crawl=1970-01-01 00:00:00
125. https://www.aquamind.life/plants/ceratopteris-thalictroides | last_crawl=1970-01-01 00:00:00
126. https://www.aquamind.life/plants/cryptocoryne-balansae | last_crawl=1970-01-01 00:00:00
127. https://www.aquamind.life/plants/cryptocoryne-beckettii | last_crawl=1970-01-01 00:00:00
128. https://www.aquamind.life/plants/dwarf-baby-tears | last_crawl=1970-01-01 00:00:00
129. https://www.aquamind.life/plants/dwarf-hairgrass | last_crawl=1970-01-01 00:00:00
130. https://www.aquamind.life/plants/dwarf-sagittaria | last_crawl=1970-01-01 00:00:00
131. https://www.aquamind.life/plants/flame-moss | last_crawl=1970-01-01 00:00:00
132. https://www.aquamind.life/plants/glossostigma-elatinoides | last_crawl=1970-01-01 00:00:00
133. https://www.aquamind.life/plants/hornwort | last_crawl=1970-01-01 00:00:00
134. https://www.aquamind.life/plants/hydrocotyle-tripartita | last_crawl=1970-01-01 00:00:00
135. https://www.aquamind.life/plants/java-fern | last_crawl=1970-01-01 00:00:00
136. https://www.aquamind.life/plants/lemna-minor | last_crawl=1970-01-01 00:00:00
137. https://www.aquamind.life/plants/lilaeopsis-brasiliensis | last_crawl=1970-01-01 00:00:00
138. https://www.aquamind.life/plants/limnobium-laevigatum | last_crawl=1970-01-01 00:00:00
139. https://www.aquamind.life/plants/limnophila-aromatica | last_crawl=1970-01-01 00:00:00
140. https://www.aquamind.life/plants/ludwigia-arcuata | last_crawl=1970-01-01 00:00:00
141. https://www.aquamind.life/plants/ludwigia-red | last_crawl=1970-01-01 00:00:00
142. https://www.aquamind.life/plants/ludwigia-repens | last_crawl=1970-01-01 00:00:00
143. https://www.aquamind.life/plants/ludwigia-super-red | last_crawl=1970-01-01 00:00:00
144. https://www.aquamind.life/plants/marsilea-hirsuta | last_crawl=1970-01-01 00:00:00
145. https://www.aquamind.life/plants/monte-carlo | last_crawl=1970-01-01 00:00:00
146. https://www.aquamind.life/plants/myriophyllum-aquaticum | last_crawl=1970-01-01 00:00:00
147. https://www.aquamind.life/plants/phyllanthus-fluitans | last_crawl=1970-01-01 00:00:00
148. https://www.aquamind.life/plants/pistia-stratiotes | last_crawl=1970-01-01 00:00:00
149. https://www.aquamind.life/plants/plant-cryptocoryne-parva | last_crawl=1970-01-01 00:00:00
150. https://www.aquamind.life/plants/plant-java-fern-windelov | last_crawl=1970-01-01 00:00:00
151. https://www.aquamind.life/plants/plant-rotala-wallichii | last_crawl=1970-01-01 00:00:00
152. https://www.aquamind.life/plants/pogostemon-stellatus | last_crawl=1970-01-01 00:00:00
153. https://www.aquamind.life/plants/pygmy-chain-sword | last_crawl=1970-01-01 00:00:00
154. https://www.aquamind.life/plants/red-rotala | last_crawl=1970-01-01 00:00:00
155. https://www.aquamind.life/plants/rotala-macrandra | last_crawl=1970-01-01 00:00:00
156. https://www.aquamind.life/plants/rotala-sp-hra | last_crawl=1970-01-01 00:00:00
157. https://www.aquamind.life/plants/sagittaria-platyphylla | last_crawl=1970-01-01 00:00:00
158. https://www.aquamind.life/plants/salvinia-cucullata | last_crawl=1970-01-01 00:00:00
159. https://www.aquamind.life/plants/scarlet-temple | last_crawl=1970-01-01 00:00:00
160. https://www.aquamind.life/plants/staurogyne-repens | last_crawl=1970-01-01 00:00:00
161. https://www.aquamind.life/plants/taxiphyllum-alternans | last_crawl=1970-01-01 00:00:00
162. https://www.aquamind.life/plants/taxiphyllum-barbieri | last_crawl=1970-01-01 00:00:00
163. https://www.aquamind.life/plants/vesicularia-ferriei | last_crawl=1970-01-01 00:00:00
164. https://www.aquamind.life/plants/vesicularia-montagnei | last_crawl=1970-01-01 00:00:00
165. https://www.aquamind.life/posts/how-to-cycle-a-shrimp-tank | last_crawl=1970-01-01 00:00:00
166. https://www.aquamind.life/posts/why-is-my-aquarium-nitrate-always-high | last_crawl=1970-01-01 00:00:00
167. https://www.aquamind.life/problems/anchor-worm-lernaea | last_crawl=1970-01-01 00:00:00
168. https://www.aquamind.life/problems/brown-diatom-algae | last_crawl=1970-01-01 00:00:00
169. https://www.aquamind.life/problems/columnaris-cotton-mouth | last_crawl=1970-01-01 00:00:00
170. https://www.aquamind.life/problems/dinoflagellates | last_crawl=1970-01-01 00:00:00
171. https://www.aquamind.life/problems/fish-lice-argulus | last_crawl=1970-01-01 00:00:00
172. https://www.aquamind.life/problems/flukes-gill-skin-parasites | last_crawl=1970-01-01 00:00:00
173. https://www.aquamind.life/problems/hole-in-the-head-disease | last_crawl=1970-01-01 00:00:00
174. https://www.aquamind.life/problems/hydra-infestation | last_crawl=1970-01-01 00:00:00
175. https://www.aquamind.life/problems/ich-white-spot-disease | last_crawl=1970-01-01 00:00:00
176. https://www.aquamind.life/problems/planaria-infestation | last_crawl=1970-01-01 00:00:00
177. https://www.aquamind.life/problems/pop-eye-exophthalmia | last_crawl=1970-01-01 00:00:00
178. https://www.aquamind.life/problems/problem-aiptasia-infestation | last_crawl=1970-01-01 00:00:00
179. https://www.aquamind.life/problems/problem-brown-jelly-disease | last_crawl=1970-01-01 00:00:00
180. https://www.aquamind.life/problems/problem-coral-bleaching | last_crawl=1970-01-01 00:00:00
181. https://www.aquamind.life/problems/problem-heater-stuck-off | last_crawl=1970-01-01 00:00:00
182. https://www.aquamind.life/problems/problem-heater-stuck-on | last_crawl=1970-01-01 00:00:00
183. https://www.aquamind.life/problems/problem-high-nitrate | last_crawl=1970-01-01 00:00:00
184. https://www.aquamind.life/problems/problem-high-nitrite | last_crawl=1970-01-01 00:00:00
185. https://www.aquamind.life/problems/problem-ph-crash | last_crawl=1970-01-01 00:00:00
186. https://www.aquamind.life/problems/problem-ph-drift | last_crawl=1970-01-01 00:00:00
187. https://www.aquamind.life/problems/problem-rapid-tissue-necrosis-rtn | last_crawl=1970-01-01 00:00:00
188. https://www.aquamind.life/problems/problem-slow-tissue-necrosis-stn | last_crawl=1970-01-01 00:00:00
189. https://www.aquamind.life/problems/saprolegnia-water-mold | last_crawl=1970-01-01 00:00:00
190. https://www.aquamind.life/problems/swim-bladder-disease | last_crawl=1970-01-01 00:00:00
191. https://www.aquamind.life/problems/velvet-disease-oodinium | last_crawl=1970-01-01 00:00:00
192. https://www.aquamind.life/species/amatitlania-nigrofasciata | last_crawl=1970-01-01 00:00:00
193. https://www.aquamind.life/species/amphiprion-ocellaris | last_crawl=1970-01-01 00:00:00
194. https://www.aquamind.life/species/amphiprion-percula | last_crawl=1970-01-01 00:00:00
195. https://www.aquamind.life/species/andinoacara-pulcher | last_crawl=1970-01-01 00:00:00
196. https://www.aquamind.life/species/aphyosemion-australe | last_crawl=1970-01-01 00:00:00
197. https://www.aquamind.life/species/apistogramma-agassizii | last_crawl=1970-01-01 00:00:00
198. https://www.aquamind.life/species/apistogramma-trifasciata | last_crawl=1970-01-01 00:00:00
199. https://www.aquamind.life/species/aplocheilus-lineatus | last_crawl=1970-01-01 00:00:00
200. https://www.aquamind.life/species/arc-eye-hawkfish | last_crawl=1970-01-01 00:00:00
201. https://www.aquamind.life/species/asian-snakehead | last_crawl=1970-01-01 00:00:00
202. https://www.aquamind.life/species/australian-redclaw-crayfish | last_crawl=1970-01-01 00:00:00
203. https://www.aquamind.life/species/bala-shark | last_crawl=1970-01-01 00:00:00
204. https://www.aquamind.life/species/bartlett-s-anthias | last_crawl=1970-01-01 00:00:00
205. https://www.aquamind.life/species/betta-imbellis | last_crawl=1970-01-01 00:00:00
206. https://www.aquamind.life/species/betta-macrostoma | last_crawl=1970-01-01 00:00:00
207. https://www.aquamind.life/species/betta-smaragdina | last_crawl=1970-01-01 00:00:00
208. https://www.aquamind.life/species/bicolor-blenny | last_crawl=1970-01-01 00:00:00
209. https://www.aquamind.life/species/biotodoma-cupido | last_crawl=1970-01-01 00:00:00
210. https://www.aquamind.life/species/black-arowana | last_crawl=1970-01-01 00:00:00
211. https://www.aquamind.life/species/black-cap-basslet | last_crawl=1970-01-01 00:00:00
212. https://www.aquamind.life/species/black-ghost-knifefish | last_crawl=1970-01-01 00:00:00
213. https://www.aquamind.life/species/black-moor-goldfish | last_crawl=1970-01-01 00:00:00
214. https://www.aquamind.life/species/boraras-maculatus | last_crawl=1970-01-01 00:00:00
215. https://www.aquamind.life/species/botia-almorhae | last_crawl=1970-01-01 00:00:00
216. https://www.aquamind.life/species/brachygobius-doriae | last_crawl=1970-01-01 00:00:00
217. https://www.aquamind.life/species/bucktooth-parrot | last_crawl=1970-01-01 00:00:00
218. https://www.aquamind.life/species/carassius-auratus | last_crawl=1970-01-01 00:00:00
219. https://www.aquamind.life/species/carassius-auratus-common | last_crawl=1970-01-01 00:00:00
220. https://www.aquamind.life/species/carinotetraodon-travancoricus | last_crawl=1970-01-01 00:00:00
221. https://www.aquamind.life/species/celestichthys-erythromicron | last_crawl=1970-01-01 00:00:00
222. https://www.aquamind.life/species/centropyge-loricula | last_crawl=1970-01-01 00:00:00
223. https://www.aquamind.life/species/channa-marulioides | last_crawl=1970-01-01 00:00:00
224. https://www.aquamind.life/species/channa-pulchra | last_crawl=1970-01-01 00:00:00
225. https://www.aquamind.life/species/chromis-viridis | last_crawl=1970-01-01 00:00:00
226. https://www.aquamind.life/species/chrysiptera-cyanea | last_crawl=1970-01-01 00:00:00
227. https://www.aquamind.life/species/clarkii-clownfish | last_crawl=1970-01-01 00:00:00
228. https://www.aquamind.life/species/cleaner-wrasse | last_crawl=1970-01-01 00:00:00
229. https://www.aquamind.life/species/clown-knifefish | last_crawl=1970-01-01 00:00:00
230. https://www.aquamind.life/species/copperband-butterflyfish | last_crawl=1970-01-01 00:00:00
231. https://www.aquamind.life/species/corydoras-aeneus | last_crawl=1970-01-01 00:00:00
232. https://www.aquamind.life/species/corydoras-paleatus | last_crawl=1970-01-01 00:00:00
233. https://www.aquamind.life/species/corydoras-panda | last_crawl=1970-01-01 00:00:00
234. https://www.aquamind.life/species/corydoras-pygmaeus | last_crawl=1970-01-01 00:00:00
235. https://www.aquamind.life/species/corydoras-trilineatus | last_crawl=1970-01-01 00:00:00
236. https://www.aquamind.life/species/crossocheilus-oblongus | last_crawl=1970-01-01 00:00:00
237. https://www.aquamind.life/species/cryptocentrus-cinctus | last_crawl=1970-01-01 00:00:00
238. https://www.aquamind.life/species/ctenochaetus-strigosus | last_crawl=1970-01-01 00:00:00
239. https://www.aquamind.life/species/cyphotilapia-frontosa | last_crawl=1970-01-01 00:00:00
240. https://www.aquamind.life/species/danio-rerio | last_crawl=1970-01-01 00:00:00
241. https://www.aquamind.life/species/dario-dario | last_crawl=1970-01-01 00:00:00
242. https://www.aquamind.life/species/denison-barb | last_crawl=1970-01-01 00:00:00
243. https://www.aquamind.life/species/diamond-watchman-goby | last_crawl=1970-01-01 00:00:00
244. https://www.aquamind.life/species/diodon-holocanthus | last_crawl=1970-01-01 00:00:00
245. https://www.aquamind.life/species/dwarf-chain-loach | last_crawl=1970-01-01 00:00:00
246. https://www.aquamind.life/species/dwarf-lionfish | last_crawl=1970-01-01 00:00:00
247. https://www.aquamind.life/species/dwarf-snakehead | last_crawl=1970-01-01 00:00:00
248. https://www.aquamind.life/species/ecsenius-stigmatura | last_crawl=1970-01-01 00:00:00
249. https://www.aquamind.life/species/elacatinus-oceanops | last_crawl=1970-01-01 00:00:00
250. https://www.aquamind.life/species/epalzeorhynchos-frenatum | last_crawl=1970-01-01 00:00:00
251. https://www.aquamind.life/species/fantail-goldfish | last_crawl=1970-01-01 00:00:00
252. https://www.aquamind.life/species/figure-8-puffer | last_crawl=1970-01-01 00:00:00
253. https://www.aquamind.life/species/flamehawkfish | last_crawl=1970-01-01 00:00:00
254. https://www.aquamind.life/species/flasher-wrasse | last_crawl=1970-01-01 00:00:00
255. https://www.aquamind.life/species/freshwater-stingray | last_crawl=1970-01-01 00:00:00
256. https://www.aquamind.life/species/garra-rufa | last_crawl=1970-01-01 00:00:00
257. https://www.aquamind.life/species/gasteropelecus-sternicla-hatchetfish | last_crawl=1970-01-01 00:00:00
258. https://www.aquamind.life/species/geophagus-altifrons | last_crawl=1970-01-01 00:00:00
259. https://www.aquamind.life/species/giant-danio | last_crawl=1970-01-01 00:00:00
260. https://www.aquamind.life/species/gnathonemus-petersii | last_crawl=1970-01-01 00:00:00
261. https://www.aquamind.life/species/gramma-loreto | last_crawl=1970-01-01 00:00:00
262. https://www.aquamind.life/species/halfbeak | last_crawl=1970-01-01 00:00:00
263. https://www.aquamind.life/species/halichoeres-chrysus | last_crawl=1970-01-01 00:00:00
264. https://www.aquamind.life/species/hemigrammus-bleheri | last_crawl=1970-01-01 00:00:00
265. https://www.aquamind.life/species/hypancistrus-zebra | last_crawl=1970-01-01 00:00:00
266. https://www.aquamind.life/species/hyphessobrycon-amandae | last_crawl=1970-01-01 00:00:00
267. https://www.aquamind.life/species/hyphessobrycon-eques | last_crawl=1970-01-01 00:00:00
268. https://www.aquamind.life/species/hyphessobrycon-herbertaxelrodi | last_crawl=1970-01-01 00:00:00
269. https://www.aquamind.life/species/hyphessobrycon-pulchripinnis | last_crawl=1970-01-01 00:00:00
270. https://www.aquamind.life/species/iriatherina-werneri | last_crawl=1970-01-01 00:00:00
271. https://www.aquamind.life/species/iridescent-shark | last_crawl=1970-01-01 00:00:00
272. https://www.aquamind.life/species/jaguar-cichlid | last_crawl=1970-01-01 00:00:00
273. https://www.aquamind.life/species/koi | last_crawl=1970-01-01 00:00:00
274. https://www.aquamind.life/species/kryptopterus-vitreolus | last_crawl=1970-01-01 00:00:00
275. https://www.aquamind.life/species/labidochromis-caeruleus | last_crawl=1970-01-01 00:00:00
276. https://www.aquamind.life/species/laetacara-curviceps | last_crawl=1970-01-01 00:00:00
277. https://www.aquamind.life/species/longnose-butterflyfish | last_crawl=1970-01-01 00:00:00
278. https://www.aquamind.life/species/longnose-gar | last_crawl=1970-01-01 00:00:00
279. https://www.aquamind.life/species/longnose-hawkfish | last_crawl=1970-01-01 00:00:00
280. https://www.aquamind.life/species/macropodus-opercularis | last_crawl=1970-01-01 00:00:00
281. https://www.aquamind.life/species/marine-betta | last_crawl=1970-01-01 00:00:00
282. https://www.aquamind.life/species/maroon-clownfish | last_crawl=1970-01-01 00:00:00
283. https://www.aquamind.life/species/melanotaenia-praecox | last_crawl=1970-01-01 00:00:00
284. https://www.aquamind.life/species/melanurus-wrasse | last_crawl=1970-01-01 00:00:00
285. https://www.aquamind.life/species/midas-cichlid | last_crawl=1970-01-01 00:00:00
286. https://www.aquamind.life/species/mikrogeophagus-altispinosus | last_crawl=1970-01-01 00:00:00
287. https://www.aquamind.life/species/nannostomus-beckfordi | last_crawl=1970-01-01 00:00:00
288. https://www.aquamind.life/species/naso-lituratus | last_crawl=1970-01-01 00:00:00
289. https://www.aquamind.life/species/nematobrycon-palmeri | last_crawl=1970-01-01 00:00:00
290. https://www.aquamind.life/species/oranda-goldfish | last_crawl=1970-01-01 00:00:00
291. https://www.aquamind.life/species/orinoco-peacock-bass | last_crawl=1970-01-01 00:00:00
292. https://www.aquamind.life/species/oscar | last_crawl=1970-01-01 00:00:00
293. https://www.aquamind.life/species/osteoglossum-bicirrhosum | last_crawl=1970-01-01 00:00:00
294. https://www.aquamind.life/species/otocinclus-affinis | last_crawl=1970-01-01 00:00:00
295. https://www.aquamind.life/species/panaqolus-maccus | last_crawl=1970-01-01 00:00:00
296. https://www.aquamind.life/species/panaque-nigrolineatus | last_crawl=1970-01-01 00:00:00
297. https://www.aquamind.life/species/paracanthurus-hepatus | last_crawl=1970-01-01 00:00:00
298. https://www.aquamind.life/species/paracheirodon-innesi | last_crawl=1970-01-01 00:00:00
299. https://www.aquamind.life/species/paracheirodon-simulans | last_crawl=1970-01-01 00:00:00
300. https://www.aquamind.life/species/parosphromenus-linkei | last_crawl=1970-01-01 00:00:00
301. https://www.aquamind.life/species/peacock-bass | last_crawl=1970-01-01 00:00:00
302. https://www.aquamind.life/species/peckoltia-compta | last_crawl=1970-01-01 00:00:00
303. https://www.aquamind.life/species/pelvicachromis-pulcher | last_crawl=1970-01-01 00:00:00
304. https://www.aquamind.life/species/pethia-conchonius | last_crawl=1970-01-01 00:00:00
305. https://www.aquamind.life/species/pethia-padamya | last_crawl=1970-01-01 00:00:00
306. https://www.aquamind.life/species/phenacogrammus-interruptus | last_crawl=1970-01-01 00:00:00
307. https://www.aquamind.life/species/phractocephalus-hemioliopterus | last_crawl=1970-01-01 00:00:00
308. https://www.aquamind.life/species/pictus-catfish | last_crawl=1970-01-01 00:00:00
309. https://www.aquamind.life/species/pike-cichlid | last_crawl=1970-01-01 00:00:00
310. https://www.aquamind.life/species/poecilia-reticulata | last_crawl=1970-01-01 00:00:00
311. https://www.aquamind.life/species/poecilia-sphenops | last_crawl=1970-01-01 00:00:00
312. https://www.aquamind.life/species/poecilia-sphenops-molly | last_crawl=1970-01-01 00:00:00
313. https://www.aquamind.life/species/poecilia-wingei | last_crawl=1970-01-01 00:00:00
314. https://www.aquamind.life/species/polypterus-delhezi | last_crawl=1970-01-01 00:00:00
315. https://www.aquamind.life/species/polypterus-ornatipinnis | last_crawl=1970-01-01 00:00:00
316. https://www.aquamind.life/species/pomacanthus-imperator | last_crawl=1970-01-01 00:00:00
317. https://www.aquamind.life/species/powder-blue-tang | last_crawl=1970-01-01 00:00:00
318. https://www.aquamind.life/species/pseudanthias-squamipinnis | last_crawl=1970-01-01 00:00:00
319. https://www.aquamind.life/species/pseudepiplatys-annulatus | last_crawl=1970-01-01 00:00:00
320. https://www.aquamind.life/species/pseudocheilinus-hexataenia | last_crawl=1970-01-01 00:00:00
321. https://www.aquamind.life/species/pseudosphromenus-dayi | last_crawl=1970-01-01 00:00:00
322. https://www.aquamind.life/species/pterapogon-kauderni | last_crawl=1970-01-01 00:00:00
323. https://www.aquamind.life/species/pterois-volitans | last_crawl=1970-01-01 00:00:00
324. https://www.aquamind.life/species/pterophyllum-scalare | last_crawl=1970-01-01 00:00:00
325. https://www.aquamind.life/species/pterophyllum-scalare-marble | last_crawl=1970-01-01 00:00:00
326. https://www.aquamind.life/species/puntius-titteya | last_crawl=1970-01-01 00:00:00
327. https://www.aquamind.life/species/purple-tang | last_crawl=1970-01-01 00:00:00
328. https://www.aquamind.life/species/pygocentrus-nattereri | last_crawl=1970-01-01 00:00:00
329. https://www.aquamind.life/species/queen-angelfish | last_crawl=1970-01-01 00:00:00
330. https://www.aquamind.life/species/queen-triggerfish | last_crawl=1970-01-01 00:00:00
331. https://www.aquamind.life/species/raccoon-butterflyfish | last_crawl=1970-01-01 00:00:00
332. https://www.aquamind.life/species/ranchu-goldfish | last_crawl=1970-01-01 00:00:00
333. https://www.aquamind.life/species/red-bellied-pacu | last_crawl=1970-01-01 00:00:00
334. https://www.aquamind.life/species/red-devil-cichlid | last_crawl=1970-01-01 00:00:00
335. https://www.aquamind.life/species/red-tail-shark | last_crawl=1970-01-01 00:00:00
336. https://www.aquamind.life/species/rocio-octofasciata | last_crawl=1970-01-01 00:00:00
337. https://www.aquamind.life/species/ryukin-goldfish | last_crawl=1970-01-01 00:00:00
338. https://www.aquamind.life/species/sailfin-pleco | last_crawl=1970-01-01 00:00:00
339. https://www.aquamind.life/species/salarias-fasciatus | last_crawl=1970-01-01 00:00:00
340. https://www.aquamind.life/species/scleropages-formosus | last_crawl=1970-01-01 00:00:00
341. https://www.aquamind.life/species/scleropages-jardinii | last_crawl=1970-01-01 00:00:00
342. https://www.aquamind.life/species/senegal-bichir | last_crawl=1970-01-01 00:00:00
343. https://www.aquamind.life/species/serrasalmus-rhombeus | last_crawl=1970-01-01 00:00:00
344. https://www.aquamind.life/species/severum | last_crawl=1970-01-01 00:00:00
345. https://www.aquamind.life/species/sewellia-lineolata | last_crawl=1970-01-01 00:00:00
346. https://www.aquamind.life/species/siganus-vulpinus | last_crawl=1970-01-01 00:00:00
347. https://www.aquamind.life/species/snowflake-eel | last_crawl=1970-01-01 00:00:00
348. https://www.aquamind.life/species/sphaerichthys-osphromenoides | last_crawl=1970-01-01 00:00:00
349. https://www.aquamind.life/species/spotted-snakehead | last_crawl=1970-01-01 00:00:00
350. https://www.aquamind.life/species/stars-and-stripes-puffer | last_crawl=1970-01-01 00:00:00
351. https://www.aquamind.life/species/sundadanio-axelrodi | last_crawl=1970-01-01 00:00:00
352. https://www.aquamind.life/species/synchiropus-splendidus | last_crawl=1970-01-01 00:00:00
353. https://www.aquamind.life/species/synodontis-multipunctatus | last_crawl=1970-01-01 00:00:00
354. https://www.aquamind.life/species/telescope-goldfish | last_crawl=1970-01-01 00:00:00
355. https://www.aquamind.life/species/thorichthys-meeki | last_crawl=1970-01-01 00:00:00
356. https://www.aquamind.life/species/three-barred-peacock-bass | last_crawl=1970-01-01 00:00:00
357. https://www.aquamind.life/species/tiger-shovelnose-catfish | last_crawl=1970-01-01 00:00:00
358. https://www.aquamind.life/species/tomato-clownfish | last_crawl=1970-01-01 00:00:00
359. https://www.aquamind.life/species/trichogaster-chuna | last_crawl=1970-01-01 00:00:00
360. https://www.aquamind.life/species/trichopodus-leerii | last_crawl=1970-01-01 00:00:00
361. https://www.aquamind.life/species/trichopodus-trichopterus | last_crawl=1970-01-01 00:00:00
362. https://www.aquamind.life/species/trichopsis-pumila | last_crawl=1970-01-01 00:00:00
363. https://www.aquamind.life/species/trigonostigma-espei | last_crawl=1970-01-01 00:00:00
364. https://www.aquamind.life/species/trigonostigma-heteromorpha | last_crawl=1970-01-01 00:00:00
365. https://www.aquamind.life/species/walking-catfish | last_crawl=1970-01-01 00:00:00
366. https://www.aquamind.life/species/weeks-bichir | last_crawl=1970-01-01 00:00:00
367. https://www.aquamind.life/species/wolf-cichlid | last_crawl=1970-01-01 00:00:00
368. https://www.aquamind.life/species/xiphophorus-hellerii | last_crawl=1970-01-01 00:00:00
369. https://www.aquamind.life/species/xiphophorus-maculatus | last_crawl=1970-01-01 00:00:00
370. https://www.aquamind.life/species/zebra-moray-eel | last_crawl=1970-01-01 00:00:00
371. https://www.aquamind.life/species/zebrasoma-flavescens | last_crawl=1970-01-01 00:00:00
372. https://www.aquamind.life/species/zebrasoma-veliferum | last_crawl=1970-01-01 00:00:00
373. https://www.aquamind.life/styles/reef | last_crawl=1970-01-01 00:00:00
374. https://www.aquamind.life/styles/walstad | last_crawl=1970-01-01 00:00:00

## Exact GSC URL list — 21 Crawled

1. https://www.aquamind.life/posts/aquarium-fish-food-types-and-how-to-use-them | last_crawl=2026-09-29 00:00:00 | status=Đang chờ
2. https://www.aquamind.life/posts/how-to-change-aquarium-water-without-stressing-fish | last_crawl=2026-09-28 00:00:00 | status=Đang chờ
3. https://www.aquamind.life/styles/nature-aquarium | last_crawl=2026-09-27 00:00:00 | status=Đang chờ
4. https://www.aquamind.life/posts/the-nitrogen-cycle-explained-simply | last_crawl=2026-09-22 00:00:00 | status=Đang chờ
5. https://aquamind.life/posts/aquarium-algae-types-causes-identification | last_crawl=2026-09-21 00:00:00 | status=Đang chờ
6. https://aquamind.life/posts/low-tech-aquarium-without-co2 | last_crawl=2026-09-17 00:00:00 | status=Đang chờ
7. https://www.aquamind.life/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners | last_crawl=2026-09-12 00:00:00 | status=Đang chờ
8. https://www.aquamind.life/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step | last_crawl=2026-09-04 00:00:00 | status=Đang chờ
9. https://www.aquamind.life/wiki | last_crawl=2026-09-03 00:00:00 | status=Đang chờ
10. https://www.aquamind.life/posts?search=%7Bsearch_term_string%7D | last_crawl=2026-08-27 00:00:00 | status=Đang chờ
11. https://www.aquamind.life/_next/static/media/eaead17c7dbfcd5d-s.p.woff2 | last_crawl=2026-08-22 00:00:00 | status=Đang chờ
12. https://www.aquamind.life/manifest.webmanifest | last_crawl=2026-08-21 00:00:00 | status=Đang chờ
13. https://www.aquamind.life/posts?category=c%C3%A1 c%E1%BA%A3nh | last_crawl=2026-08-21 00:00:00 | status=Đang chờ
14. https://www.aquamind.life/_next/static/media/e4af272ccee01ff0-s.p.woff2 | last_crawl=2026-08-21 00:00:00 | status=Đang chờ
15. https://www.aquamind.life/posts?category=thi%E1%BA%BFt b%E1%BB%8B | last_crawl=2026-08-21 00:00:00 | status=Đang chờ
16. https://www.aquamind.life/posts?category=c%C3%A2y thu%E1%BB%B7 sinh | last_crawl=2026-08-21 00:00:00 | status=Đang chờ
17. https://www.aquamind.life/plants/java-moss | last_crawl=2026-08-20 00:00:00 | status=Đang chờ
18. https://www.aquamind.life/plants/rotala-indica | last_crawl=2026-08-20 00:00:00 | status=Đang chờ
19. https://www.aquamind.life/tools/salt-mixing | last_crawl=2026-08-06 00:00:00 | status=Đang chờ
20. https://www.aquamind.life/posts/the-easiest-aquarium-fish-for-beginners | last_crawl=2026-08-01 00:00:00 | status=Đang chờ
21. https://www.aquamind.life/_next/static/media/83afe278b6a6bb3c-s.p.2bn3s6zvc0dyp.woff2 | last_crawl=2026-06-24 00:00:00 | status=Đang chờ

## Exact GSC URL list — 143 Redirect

1. https://aquamind.life/corals/open-brain-coral | last_crawl=2026-11-14 00:00:00
2. http://www.aquamind.life/ | last_crawl=2026-11-13 00:00:00
3. https://aquamind.life/ | last_crawl=2026-11-13 00:00:00
4. https://aquamind.life/species/gymnocorymbus-ternetzi | last_crawl=2026-11-12 00:00:00
5. https://aquamind.life/styles/jungle | last_crawl=2026-11-12 00:00:00
6. https://aquamind.life/species/mikrogeophagus-ramirezi | last_crawl=2026-10-28 00:00:00
7. https://aquamind.life/privacy-policy | last_crawl=2026-10-24 00:00:00
8. https://aquamind.life/start-here | last_crawl=2026-10-23 00:00:00
9. http://aquamind.life/ | last_crawl=2026-10-21 00:00:00
10. https://aquamind.life/species | last_crawl=2026-10-20 00:00:00
11. https://aquamind.life/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide | last_crawl=2026-10-18 00:00:00
12. https://aquamind.life/posts/ph-gh-kh-tds-and-ammonia-explained-simply | last_crawl=2026-10-17 00:00:00
13. https://aquamind.life/equipment/master-test-kit | last_crawl=2026-10-16 00:00:00
14. https://aquamind.life/problems/temperature-shock | last_crawl=2026-10-16 00:00:00
15. https://aquamind.life/plants | last_crawl=2026-10-13 00:00:00
16. https://aquamind.life/posts/first-aquarium-equipment-checklist | last_crawl=2026-10-12 00:00:00
17. https://aquamind.life/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it | last_crawl=2026-10-12 00:00:00
18. https://aquamind.life/equipment/automatic-fish-feeder | last_crawl=2026-10-11 00:00:00
19. https://aquamind.life/invertebrates/caridina-cantonensis-taiwan-bee | last_crawl=2026-10-11 00:00:00
20. https://aquamind.life/terms-of-service | last_crawl=2026-10-09 00:00:00
21. https://aquamind.life/tools | last_crawl=2026-10-09 00:00:00
22. https://aquamind.life/species/malpulutta-kretseri | last_crawl=2026-10-09 00:00:00
23. https://aquamind.life/posts/why-does-a-planted-aquarium-need-co2 | last_crawl=2026-10-09 00:00:00
24. https://aquamind.life/species/microdevario-kubotai | last_crawl=2026-10-05 00:00:00
25. https://aquamind.life/finder | last_crawl=2026-10-04 00:00:00
26. https://aquamind.life/invertebrates/neocaridina-golden-back-yellow | last_crawl=2026-10-04 00:00:00
27. https://aquamind.life/tools/stocking | last_crawl=2026-10-03 00:00:00
28. https://aquamind.life/invertebrates/caridina-blue-tiger | last_crawl=2026-10-03 00:00:00
29. https://aquamind.life/equipment/equip-co2-diffuser | last_crawl=2026-10-03 00:00:00
30. https://aquamind.life/equipment/canister-filter | last_crawl=2026-10-03 00:00:00
31. https://aquamind.life/corals/toadstool-leather | last_crawl=2026-10-03 00:00:00
32. https://aquamind.life/problems/fish-gasping-surface | last_crawl=2026-10-03 00:00:00
33. https://aquamind.life/invertebrates/fromia-starfish | last_crawl=2026-10-03 00:00:00
34. https://aquamind.life/species/tinfoil-barb | last_crawl=2026-10-03 00:00:00
35. https://aquamind.life/invertebrates | last_crawl=2026-10-01 00:00:00
36. https://aquamind.life/equipment/dosing-pump | last_crawl=2026-10-01 00:00:00
37. https://aquamind.life/invertebrates/phymanthus-crucifer | last_crawl=2026-09-30 00:00:00
38. https://aquamind.life/inspiration/nano-paludarium | last_crawl=2026-09-30 00:00:00
39. https://aquamind.life/species/atractosteus-spatula | last_crawl=2026-09-29 00:00:00
40. https://aquamind.life/species/nemateleotris-magnifica | last_crawl=2026-09-29 00:00:00
41. https://aquamind.life/posts/aquarium-fish-food-types-and-how-to-use-them | last_crawl=2026-09-29 00:00:00
42. https://aquamind.life/inspiration/mountain-valley-scape | last_crawl=2026-09-28 00:00:00
43. https://aquamind.life/species/arapaima-gigas | last_crawl=2026-09-28 00:00:00
44. https://aquamind.life/styles/nature-aquarium | last_crawl=2026-09-27 00:00:00
45. https://aquamind.life/equipment/digital-ph-meter | last_crawl=2026-09-27 00:00:00
46. https://aquamind.life/equipment/equip-co2-drop-checker | last_crawl=2026-09-27 00:00:00
47. https://aquamind.life/plants/plant-bolbitis-heudelotii | last_crawl=2026-09-26 00:00:00
48. https://aquamind.life/plants/plant-thai-onion-plant | last_crawl=2026-09-26 00:00:00
49. https://aquamind.life/species/pajama-cardinalfish | last_crawl=2026-09-26 00:00:00
50. https://aquamind.life/plants/plant-java-fern-narrow-leaf | last_crawl=2026-09-26 00:00:00
51. https://aquamind.life/species/polypterus-endlicheri | last_crawl=2026-09-26 00:00:00
52. https://aquamind.life/species/green-terror | last_crawl=2026-09-25 00:00:00
53. https://aquamind.life/learn | last_crawl=2026-09-25 00:00:00
54. https://aquamind.life/plants/peacock-moss | last_crawl=2026-09-25 00:00:00
55. https://aquamind.life/invertebrates/trochus-snail | last_crawl=2026-09-25 00:00:00
56. https://aquamind.life/plants/plant-pogostemon-helferi | last_crawl=2026-09-24 00:00:00
57. https://aquamind.life/posts/the-nitrogen-cycle-the-foundation-of-every-aquarium | last_crawl=2026-09-23 00:00:00
58. https://aquamind.life/corals/coral-table-acropora | last_crawl=2026-09-23 00:00:00
59. https://aquamind.life/equipment/equip-t5-fluorescent-light | last_crawl=2026-09-22 00:00:00
60. https://aquamind.life/species/nanochromis-parilus | last_crawl=2026-09-21 00:00:00
61. https://aquamind.life/posts/how-often-should-you-change-aquarium-water | last_crawl=2026-09-21 00:00:00
62. https://aquamind.life/species/corydoras-sterbai | last_crawl=2026-09-20 00:00:00
63. https://aquamind.life/equipment/calcium-reactor | last_crawl=2026-09-20 00:00:00
64. https://aquamind.life/species/centropyge-bispinosa | last_crawl=2026-09-17 00:00:00
65. https://aquamind.life/equipment/automatic-water-change-system | last_crawl=2026-09-17 00:00:00
66. https://aquamind.life/learn/marine-and-reef-fundamentals | last_crawl=2026-09-09 00:00:00
67. https://aquamind.life/species/hemigrammus-rhodostomus | last_crawl=2026-09-07 00:00:00
68. https://aquamind.life/problems/green-water | last_crawl=2026-09-07 00:00:00
69. https://aquamind.life/corals/goniopora | last_crawl=2026-09-07 00:00:00
70. https://aquamind.life/corals/duncan-coral | last_crawl=2026-09-07 00:00:00
71. https://aquamind.life/corals/zoanthids | last_crawl=2026-09-05 00:00:00
72. https://aquamind.life/corals/bird-s-nest-coral | last_crawl=2026-09-05 00:00:00
73. https://aquamind.life/corals/montipora-capricornis | last_crawl=2026-09-05 00:00:00
74. https://aquamind.life/species/symphysodon-aequifasciatus | last_crawl=2026-09-04 00:00:00
75. https://aquamind.life/species/gasteropelecus-sternicla | last_crawl=2026-09-04 00:00:00
76. https://aquamind.life/wiki | last_crawl=2026-09-03 00:00:00
77. https://aquamind.life/equipment/protein-skimmer | last_crawl=2026-09-03 00:00:00
78. https://aquamind.life/problems/filter-crash | last_crawl=2026-09-03 00:00:00
79. https://aquamind.life/corals/elegance-coral | last_crawl=2026-09-03 00:00:00
80. https://aquamind.life/about | last_crawl=2026-09-03 00:00:00
81. https://aquamind.life/problems/diagnose | last_crawl=2026-09-02 00:00:00
82. https://aquamind.life/equipment/hang-on-back-filter | last_crawl=2026-09-02 00:00:00
83. https://aquamind.life/invertebrates/planorbarius-corneus | last_crawl=2026-09-02 00:00:00
84. https://aquamind.life/corals/staghorn-acropora | last_crawl=2026-09-02 00:00:00
85. https://aquamind.life/corals/ricordea-mushroom | last_crawl=2026-09-02 00:00:00
86. https://aquamind.life/problems/fin-rot | last_crawl=2026-09-02 00:00:00
87. https://aquamind.life/problems/low-filter-flow | last_crawl=2026-09-02 00:00:00
88. https://aquamind.life/problems/old-tank-syndrome | last_crawl=2026-09-02 00:00:00
89. https://aquamind.life/problems/fish-hiding | last_crawl=2026-09-02 00:00:00
90. https://aquamind.life/corals/honeycomb-brain-coral | last_crawl=2026-09-02 00:00:00
91. https://aquamind.life/species/botia-striata | last_crawl=2026-09-01 00:00:00
92. https://aquamind.life/species/boraras-brigittae | last_crawl=2026-09-01 00:00:00
93. https://aquamind.life/equipment/sponge-filter | last_crawl=2026-08-31 00:00:00
94. https://aquamind.life/inspiration/jungle-biotope | last_crawl=2026-08-31 00:00:00
95. https://aquamind.life/tools/dosing | last_crawl=2026-08-31 00:00:00
96. https://aquamind.life/equipment/co-regulator-kit | last_crawl=2026-08-31 00:00:00
97. https://aquamind.life/equipment/led-aquarium-light | last_crawl=2026-08-30 00:00:00
98. https://aquamind.life/equipment/ro-di-water-filter | last_crawl=2026-08-30 00:00:00
99. https://aquamind.life/inspiration/classic-iwagumi | last_crawl=2026-08-29 00:00:00
100. https://aquamind.life/corals/candy-cane-coral | last_crawl=2026-08-29 00:00:00
101. https://aquamind.life/problems/cloudy-water | last_crawl=2026-08-29 00:00:00
102. https://aquamind.life/problems/dropsy | last_crawl=2026-08-29 00:00:00
103. https://aquamind.life/equipment/submersible-heater | last_crawl=2026-08-29 00:00:00
104. https://aquamind.life/corals/acan-lords | last_crawl=2026-08-29 00:00:00
105. https://aquamind.life/equipment/aquarium-gravel | last_crawl=2026-08-29 00:00:00
106. https://aquamind.life/problems/plant-nutrient-deficiency | last_crawl=2026-08-27 00:00:00
107. https://aquamind.life/posts?search=%7Bsearch_term_string%7D | last_crawl=2026-08-27 00:00:00
108. https://aquamind.life/species/paracheirodon-axelrodi | last_crawl=2026-08-24 00:00:00
109. https://aquamind.life/invertebrates/mespilia-globulus | last_crawl=2026-08-24 00:00:00
110. https://aquamind.life/species/trichogaster-lalius | last_crawl=2026-08-23 00:00:00
111. https://aquamind.life/species/hyphessobrycon-megalopterus | last_crawl=2026-08-23 00:00:00
112. https://aquamind.life/equipment | last_crawl=2026-08-23 00:00:00
113. https://aquamind.life/styles/iwagumi | last_crawl=2026-08-22 00:00:00
114. https://aquamind.life/equipment/flake-fish-food | last_crawl=2026-08-21 00:00:00
115. https://aquamind.life/species/hypostomus-plecostomus | last_crawl=2026-08-21 00:00:00
116. https://aquamind.life/equipment/circulation-pump-powerhead | last_crawl=2026-08-21 00:00:00
117. https://aquamind.life/species/puntigrus-tetrazona | last_crawl=2026-08-21 00:00:00
118. https://aquamind.life/problems/hair-algae | last_crawl=2026-08-21 00:00:00
119. https://aquamind.life/species/apistogramma-cacatuoides | last_crawl=2026-08-21 00:00:00
120. https://aquamind.life/styles/paludarium | last_crawl=2026-08-21 00:00:00
121. https://aquamind.life/corals/hammer-coral | last_crawl=2026-08-21 00:00:00
122. https://aquamind.life/corals/blastomussa | last_crawl=2026-08-21 00:00:00
123. https://aquamind.life/corals/cauliflower-coral | last_crawl=2026-08-20 00:00:00
124. https://aquamind.life/styles/dutch | last_crawl=2026-08-20 00:00:00
125. https://aquamind.life/problems/black-beard-algae | last_crawl=2026-08-20 00:00:00
126. https://aquamind.life/tools/aquarium-calculator | last_crawl=2026-08-10 00:00:00
127. https://aquamind.life/species/pangio-kuhlii | last_crawl=2026-08-08 00:00:00
128. https://aquamind.life/tools/diagnostic | last_crawl=2026-08-07 00:00:00
129. https://aquamind.life/tools/pump-flow | last_crawl=2026-08-07 00:00:00
130. https://aquamind.life/inspiration/low-tech-nature-aquarium | last_crawl=2026-08-07 00:00:00
131. https://aquamind.life/tools/salt-mixing | last_crawl=2026-08-06 00:00:00
132. https://aquamind.life/learn/understanding-and-managing-the-nitrogen-cycle | last_crawl=2026-08-05 00:00:00
133. https://aquamind.life/setup-planner | last_crawl=2026-08-05 00:00:00
134. https://aquamind.life/learn/beginner-s-first-freshwater-aquarium | last_crawl=2026-08-05 00:00:00
135. https://aquamind.life/learn/planted-tank-essentials | last_crawl=2026-08-04 00:00:00
136. https://aquamind.life/database | last_crawl=2026-08-04 00:00:00
137. https://aquamind.life/search?q=%7Bsearch_term_string%7D | last_crawl=2026-08-04 00:00:00
138. https://www.aquamind.life/search?q=%7Bsearch_term_string%7D | last_crawl=2026-08-04 00:00:00
139. https://aquamind.life/species/melanotaenia-boesemani | last_crawl=2026-08-04 00:00:00
140. https://aquamind.life/tools/water-change | last_crawl=2026-08-03 00:00:00
141. https://aquamind.life/tools/lighting | last_crawl=2026-08-03 00:00:00
142. https://aquamind.life/tools/compatibility-checker | last_crawl=2026-08-03 00:00:00
143. https://aquamind.life/tools/aquarium-volume | last_crawl=2026-08-02 00:00:00
