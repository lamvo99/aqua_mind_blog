# Crawl and Evidence Method

**Audit date:** 2026-11-24  
**Production alias:** `https://www.aquamind.life`  
**Production source commit:** `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`  
**GSC export used:** `report/gsc-2026-11-23-url-triage/url-triage.json` (generated 2026-11-23; deployed commit `01e867929dbdc15c1a0a1271b6bf9cba608bf883`)

## 1. Source files read

| Source | Use |
|---|---|
| `report/gsc-2026-11-23-url-triage/url-triage.json` | 538 GSC rows; 374 `Discovered — currently not indexed` records; prior crawl fields and inbound counts |
| `report/gsc-2026-11-23-url-triage/url-triage.csv` / `url-triage-deduplicated.csv` / `sitemap-reconciliation.csv` / `internal-link-gaps.csv` / `summary.md` / `audit-metadata.json` | Reconciliation and prior findings |
| `report/gsc-2026-11-24-p1-release/GSC_P1_RELEASE_REPORT.md` / `CHECKPOINT.md` | Deployed baseline and P1 behavior |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Current project state |
| `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` | Editorial evaluation standard |
| `aquarium_content_plan.xlsx` | Planned topic taxonomy and clusters |
| Live `https://www.aquamind.life/sitemap.xml`, `robots.txt`, and 589 sitemap pages | Fresh production state |

The workbook was read sheet-by-sheet in read-only mode. It is a Vietnamese thematic content plan, not a URL registry; see `content-plan-map.md`.

## 2. Fresh crawl

- **URL set:** all 589 URLs in the current `sitemap.xml`, which includes all 374 discovered URLs.
- **Fetch:** `fetch()` with `redirect: follow`, User-Agent `AquaMind-DNI-Audit/1.0 (read-only audit)`, concurrency 6, three retries with backoff.
- **Rendered form:** server-rendered HTML only. No JavaScript execution and no client-only navigation.
- **Per page captured:** HTTP status, final URL, content type, `X-Robots-Tag`, `<title>`, meta description, canonical, meta robots, H1 count, H2–H4 headings, main content text, word count, internal/external anchors with anchor text, JSON-LD types, FAQ schema count, tables, images/alt count.
- **Content extraction:** the global nav/footer/cookie banner render before the streamed page content. Text after the last `Save Settings` marker is treated as page content, with `Loading...` removed. This excludes the persistent global shell but keeps breadcrumbs, parameter tables, related-entity blocks and "Continue learning" links.
- **Word count rule:** Unicode letter/number tokens in the extracted content text. It is a descriptive metric, not a quality threshold. Prior triage counts included the global shell, so the two counts are **not directly comparable**.
- **Structured fields:** scientific name is the line immediately after the H1 on database pages; care parameters are parsed from the label/value pairs that follow "Care Parameters". Missing fields are recorded as missing, not inferred.
- **Editorial flags:** detected from visible text: `Not yet reviewed`, `Treatment not yet verified`, `Urgency not yet classified`, `Not yet researched`, `Draft / in review`, `Draft context — not approved`, `Legacy flag:`.
- **Timestamps:** crawl payload records `crawledAt` in `evidence/internal-link-graph.json` and `evidence/page-snapshots.json`.

## 3. Inbound-link measurement

For every sitemap page, every `<a href>` was normalized to scheme + host + path (trailing slash removed except `/`) + sorted query string. Then, for each discovered target:

- **Exact inbound:** source page has an anchor whose normalized URL equals the target URL, including query.
- **Path inbound:** source page has an anchor whose pathname equals the target pathname, ignoring query/hash.
- **Contextual inbound:** path inbound excluding global navigation. Global nav paths were identified as paths appearing on at least 90% of the 589 crawled pages, plus the known nav set (`/`, `/start-here`, `/posts`, `/learn`, `/tools`, `/problems`, `/inspiration`, `/finder`, `/about`, `/database`, `/wiki`, `/species`, `/plants`, `/corals`, `/invertebrates`, `/equipment`, legal pages).
- **Anchor text:** captured for the exact/path links and stored with counts in `evidence/internal-link-graph.json`.
- **Result:** exact = path for all 374 because no discovered target contains a query string. The 189 one-inbound set is identical to the prior triage set.
- **Limitation:** client-only links and links added after the crawl are not counted. This is a server-rendered crawl, not a browser crawl. It is the same limitation as the prior triage, so the comparison is consistent.

## 4. Duplication method

1. Extracted stored scientific names from the 374 database pages and from the wider sitemap database set.
2. Grouped by `(family, normalized scientificName)` and by H1/title. Groups with more than one URL were manually reviewed.
3. Computed 5-word shingle Jaccard/containment on content text after removing lines that appear on five or more of the 374 pages. This reduces shared template lines.
4. Treated **same scientific name**, **explicit in-page "same species" statements**, **taxonomic synonyms**, and **identical disease H1s** as strong duplicate evidence.
5. Treated high shingle similarity between distinct species as **template similarity**, not duplication. This is why Ocellaris/Percula, the tetra group and the goldfish breeds are recorded as "assessed — keep distinct" rather than merged.

`evidence/template-similarity.json` contains 143 within-family pairs at Jaccard ≥ 0.30, with the caveat that template similarity is not duplicate intent.

## 5. GSC fields and limits

Available in the export for all 374: `issueGroup`, `lastCrawl`, `statusText`, plus the prior crawl fields. Not available: URL Inspection `coverageState`, `indexingState`, `crawledAs`, crawl time, referring page, query/impression/click data.

- `lastCrawl = 1970-01-01 00:00:00` on all 374 is an **export sentinel**, not a crawl date. It is never treated as evidence of a crawl.
- `statusText` is empty on all 374.
- Because demand data is absent, priority is editorial/structural, not demand-validated. Confidence is capped at MEDIUM for editorial prioritization.

## 6. What this audit does not measure

- No GSC query, impression, click or position data.
- No external backlink/authority data.
- No Core Web Vitals, server response time or rendering comparison.
- No Sanity source read; content was evaluated from the live rendered page.
- No hands-on aquarist/veterinary verification of care or treatment claims.
- No Google indexing decision; only technical eligibility, discovery signals and editorial value.

## 7. Evidence file map

| File | Contents |
|---|---|
| `production-revalidation.csv` / `.json` | Per-URL status, final URL, canonical, robots, sitemap membership, title/H1, words, sections, flags |
| `internal-link-graph.csv` / `.json` | Exact/path/contextual inbound counts, full source lists, anchor texts |
| `content-metrics.csv` | Words, sections, headings, params, flags, coverage, sources, schema/tables/images/links |
| `duplication-pairs.json` | Substantiated duplicate/cannibalization rows |
| `template-similarity.json` | Top within-family shingle-similarity pairs and caveat |
| `sitemap-snapshot.json` | 589 sitemap URLs at crawl time |
| `robots.txt` | Fetched robots.txt |
| `gsc-source-reconciliation.json` | Row counts, family distribution, sentinel, prior-vs-current inbound comparison |
| `post-mentions.json` | Post text mentions of database entities |
| `page-snapshots.json` + `page-snapshots/` | Representative metadata and 4,000-character text snapshots for 13 decision pages |
| `content-plan-map.md` | Workbook-to-site mapping and planned-vs-published limits |
| `priority-model.md` | Priority and confidence rules |

No secrets, credentials or private tokens are stored. No Sanity writes, content edits, source edits, commits, pushes, merges or deployments were made.
