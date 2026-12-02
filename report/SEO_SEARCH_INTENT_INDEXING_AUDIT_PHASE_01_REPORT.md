# AQUAMIND — SEO SEARCH INTENT & INDEXING AUDIT
## PHASE 01 — READ-ONLY INVESTIGATION REPORT

**Phase ID:** SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01
**Status:** PASS — READ-ONLY AUDIT COMPLETE
**Audit date:** 2026-11-15
**Mode:** Read-only. No code, content, Sanity, schema, SEO metadata, sitemap, robots, redirect, deployment, GSC or git changes were made.
**Website:** https://www.aquamind.life/
**Deployed source audited:** `tmp/core-impl-worktree` @ `bff3584fecd7c6ddd118adacefff618ba2fbc3e8` (clean checkout; production deployment `5e7k5CkmqVY32aWBGTXf6dHbghT4`)

---

## 1. Executive summary

### 1.1 Verdict

The query anomaly on `Different Types of Aquarium Filters: Pros and Cons` is **not caused by on-page keyword injection, spam or unrelated content**. The page contains 1,565 words of filter-only content, one single `vs` construction (`Mechanical vs. Biological vs. Chemical Filtration`) and **zero** occurrences of any of the unrelated comparison subjects (kayak, portable AC, changing table, guitar pedal, standing desk, bookshelf, pet carrier, flight stick, mouse pad, boxing gloves, recliner, golf clubs).

**What is confirmed:** 394 of 398 `vs` queries (4,476 of 4,480 `vs` impressions, 99.9%) are cross-intent comparisons between an aquarium concept and an unrelated product category. The impressions are real, the clicks are zero, and the pattern is consistent with Google's own comparison-query surface (`X vs Y`) matching an ambiguous "filter" entity — not with our content targeting those terms.

**What is not confirmed:** the true query→URL mapping. The Performance export has separate query and page sheets, no combined dimension. The page-level numbers strongly align (filters page = 4,757 impressions; `vs` queries = 4,480 impressions), but this is correlation, not proof. **Root cause status: LIKELY (external query interpretation / entity confusion), NOT CONFIRMED.**

### 1.2 Indexing coverage

The Coverage workbook gives **538 not-indexed URLs** (375 Discovered, 138 redirect, 18 crawled-not-indexed, 5 noindex, 2 soft 404, 0 duplicate-canonical). It contains **aggregate counts only, no URL lists**. Per-URL classification of those buckets is therefore **NOT AVAILABLE** in this phase. Any claim of the form "these 375 URLs are thin pages" would be unsupported and is explicitly not made.

### 1.3 Most important defects found (all new evidence, all read-only)

| # | Finding | Confidence | Impact |
|---|---|---|---|
| F-01 | 8 published-looking posts exist only as Sanity **drafts**; their URLs return HTTP **200** with an "Article not found" body, `index, follow`, and canonical → homepage | CONFIRMED | P1 |
| F-02 | One published post has the literal slug `Slug neocaridina-shrimp-reproduction-cycle`; it is emitted to the sitemap with an **unencoded space** and its URL renders "Article not found" | CONFIRMED | P1 |
| F-03 | `/learn/<slug>` learning paths (4 live URLs) are **missing from the sitemap** because the sitemap queries `_type == "learn"` while the documents are `_type == "collection"` (0 `learn` docs) | CONFIRMED | P1 |
| F-04 | Sitemap `lastmod` is unreliable: 106 URLs share the generation timestamp because the code reads a non-existent `updatedAt` field and falls back to `new Date()` | CONFIRMED | P2 |
| F-05 | `/posts?page=N` is indexable, self-canonical and unbounded (`?page=99` → 200, 1,920 words) | CONFIRMED | P1 |
| F-06 | Post `generateMetadata` ignores `post.seo` (Meta Title/Meta Description authored in Sanity are not rendered) | CONFIRMED | P2 |
| F-07 | Titles double the brand on pages that hardcode "— AquaMind" inside a `"%s \| AquaMind Blog"` template (`/wiki`, `/tools`, `/finder`, `/learn`, `/category/*`) | CONFIRMED | P2 |
| F-08 | `/studio` responds 200, `index, follow`, canonical → homepage, with no Basic Auth; `proxy.ts` is not an active Next.js middleware | CONFIRMED | P2 (SEO) / security note |
| F-09 | Thin server-rendered shells: `/wiki` 128 words, `/finder` 154, `/learn` 271, `/tools` 280 in raw HTML | CONFIRMED | P2 |

None of F-01…F-09 is evidence of a manual action, hack, spam injection or toxic backlink. No such claim is made.

---

## 2. Scope and methodology

### 2.1 Scope

- GSC Performance export: `C:\Users\lam72\Downloads\aquamind.life-Performance-on-Search-2026-11-15.xlsx`
- GSC Coverage export: `C:\Users\lam72\Downloads\aquamind.life-Coverage-2026-11-15.xlsx`
- Deployed source at `bff3584` (clean worktree), plus live production probes of `https://www.aquamind.life`
- Sanity dataset `production` / project `zeohjejw`, read-only GROQ queries (published perspective and authenticated comparison)
- Existing docs: `report/AQUA_BLOG_CURRENT_STATE.md`, `docs/AQUAMIND_WEB_01_TECHNICAL_SEO_INDEXATION.md`, `docs/AQUAMIND_WEB_04_DATABASE_ENTITY_SEO.md`

### 2.2 Method

1. Parsed both workbooks with `openpyxl` preserving raw cell values and number formats (`tmp/audit_gsc_inspect.py`, `tmp/audit_gsc_analyze.py`, `tmp/audit_gsc_taxonomy.py`, `tmp/audit-gsc-pages.py`).
2. Classified `vs` queries with a token heuristic, then manually reviewed every borderline row.
3. Audited the Filters post in Sanity (body blocks, headings, mark markers) and in live HTML (links, metadata, JSON-LD).
4. Probed 14 production routes for status, title, description, canonical, robots, H1, JSON-LD, word count and link count (`tmp/audit-production-seo.out.txt`).
5. Parsed the live sitemap (575 URLs) and reconciled it against Sanity (`tmp/audit-sitemap-parse.py`, `tmp/audit-posts-sitemap.cjs`).
6. Compared token vs. anonymous Sanity reads to test publication state (`tmp/audit-anon-posts.cjs`, `tmp/audit-draft-only.cjs`).
7. Ran the repository's own technical checks in the clean checkout (`tsc`, ESLint, 3 SEO test files).
8. Re-verified working-tree state at start and end.

### 2.3 What was deliberately not done

No source edit, no content edit, no Sanity write, no schema change, no sitemap/robots/redirect change, no deployment, no GSC action (no indexing request, no validation request, no disavow), no commit, no push, no `git checkout`/`reset` of user work.

---

## 3. GSC data quality and limitations

### 3.1 Workbook inventory

| Workbook | Sheet | Rows | Meaning |
|---|---|---:|---|
| Performance | `Sơ đồ` (chart) | 92 daily rows | 2026-08-13 → 2026-11-15 |
| Performance | `Cụm từ tìm kiếm` (Queries) | 1,000 | top-1,000 export cap |
| Performance | `Trang` (Pages) | 200 | top-200 export cap |
| Performance | `Quốc gia`, `Thiết bị`, `Hình thức xuất hiện`, `Bộ lọc` | — | country/device/appearance/filter metadata |
| Coverage | `Vấn đề nghiêm trọng` | 6 reason rows | aggregate counts only |

### 3.2 Recomputed totals

| Metric | Value |
|---|---:|
| Query-sheet clicks / impressions | 3 / 6,355 |
| Page-sheet clicks / impressions | 31 / 9,467 |
| Chart (site) clicks / impressions | 31 / 9,352 |
| Site CTR | ≈ 0.33% |
| Query rows with `vs` token | 398 |
| `vs` impressions / clicks | 4,480 / 0 |
| Query rows containing `aquarium filter` | 412 |
| `aquarium filter` impressions / clicks | 4,586 / 0 |
| Rows with apex host `https://aquamind.life/...` | 27 (183 impressions, 1 click) |

**Do not read the query-sheet totals as site totals.** The query sheet is capped at 1,000 rows and retains only 3 of the site's 31 clicks; the page sheet is capped at 200 rows. Site totals come from the chart sheet.

### 3.3 Formatting defect (important)

`Position` is stored as a datetime in **125 of 1,000 query rows** and **20 of 200 page rows** (e.g. value `2026-11-15 00:00:00`, format `yyyy-mm-dd`). Those values are unusable as positions. They are treated as **NOT AVAILABLE**, never converted, never averaged into the numbers above. Rows affected include high-impression items (`aquarium filter vs portable ac`, `black beard algae`, several pages).

### 3.4 Structural limitations

| Limitation | Consequence |
|---|---|
| No query↔page combined dimension | Cannot prove which URL earned which `vs` query |
| Coverage export has no URL list | Cannot classify the 375/138/18/5/2 buckets per URL |
| Top-N caps | Distribution and long tail cannot be characterized |
| 95-day window | Cannot separate historical fixes from current state |

---

## 4. Query anomaly findings

### 4.1 Taxonomy of the 398 `vs` queries

| Category | Queries | Impressions | Clicks |
|---|---:|---:|---:|
| Cross-intent (aquarium concept vs unrelated product) | 394 | 4,476 | 0 |
| Genuine aquarium filter comparisons | 3 | 3 | 0 |
| Aquarium taxonomy comparison (snail) | 1 | 1 | 0 |
| **Total** | **398** | **4,480** | **0** |

Genuine comparisons present: `aquarium filter vs fish tank`, `canister filter vs sponge filter`, `internal filter vs sponge filter`. All three have 1 impression each. The snail comparison is a taxonomy query unrelated to the filters page.

### 4.2 Cross-intent examples (impressions)

`aquarium filter vs kayak` (46), `aquarium filter vs portable ac` (44), `aquarium filter vs changing table` (42), `aquarium filter vs guitar pedal` (40), `standing desk vs aquarium filter` (37), `bookshelf vs aquarium filter` (36), `aquarium filter vs pet carrier` (36), `flight stick vs aquarium filter` (35), `mouse pad vs aquarium filter` (35), `aquarium filter vs boxing gloves` (34), `aquarium filter vs recliner` (34), `aquarium filter vs golf clubs` (33).

The subjects are household/furniture/hobby products with no semantic relation to filtration. Several rows also carry aquarium-adjacent words but are still cross-intent (`aquarium filter vs fish oil`, `pendant light vs aquarium filter`, `aquarium filter vs ring light`).

### 4.3 Query-side intent profile for `aquarium filter`

412 queries / 4,586 impressions / 0 clicks. Tags overlap: comparison-or-commercial, filter-type, sizing/flow/media, water-context. The only non-`vs` query with meaningful volume is `aquarium filter price comparison` (75 impressions, 0 clicks).

### 4.4 Is the anomaly attached to the Filters page?

- Filters page (page sheet): **4,757 impressions, 1 click, average position 7.61**. That is 50.2% of the page sheet's 9,467 impressions.
- `vs` queries: 4,480 impressions. Delta vs the page: 277 impressions, which is explainable by `aquarium filter` queries that are not `vs` and by the page ranking for other terms.
- The alignment is strong but **inferential**. Confidence: **LIKELY**. The GSC export cannot prove the association; a query-page report filtered to that URL is required.

### 4.5 Interpretation (facts vs hypotheses)

**Direct facts:** impressions are real; clicks are zero; 99.9% of `vs` impressions are cross-intent; the page contains no matching terms; the page is 4 H2-deep on filtration mechanics only.

**Hypothesis (LIKELY):** Google is generating/expanding `"<aquarium filter>" vs "<product>"` comparison queries and matching a URL it considers a "filter comparison" document, because the page's title contains "Filters" and an H2 contains "vs.". This is a query-interpretation/entity-ambiguity artifact of the comparison surface, not a topical-relevance signal we can win. Zero clicks across 4,480 impressions supports "no user demand behind these impressions".

**Explicitly not claimed:** spam, hack, injected content, toxic backlinks, manual action, or that the page targets those queries.

---

## 5. Aquarium Filters page audit

Route: `/posts/different-types-of-aquarium-filters-pros-and-cons` (Sanity `_id 8a27f344-…`, `_rev sebdKYryWZgYP2rm3ompMQ`)

### 5.1 Metadata

| Field | Rendered value | Assessment |
|---|---|---|
| `<title>` | `Different Types of Aquarium Filters: Pros and Cons \| AquaMind Blog` | OK |
| H1 | `Different Types of Aquarium Filters: Pros and Cons` | OK, single H1 |
| Meta description | "Sponge, HOB, internal or canister — which filter should a beginner choose? …" (= `excerpt`) | Renders excerpt, **not** `seo.metaDescription` |
| Canonical | `https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons` | Self, correct |
| Robots | `index, follow` | Correct |
| JSON-LD | `BlogPosting`, `Person`, `WebPage`, `BreadcrumbList`, `WebSite`, `SearchAction`, `Organization` | Valid graph |
| Category | `Aquarium Equipment` | Correct |

Sanity authoring has a different Meta Description (`…filters compared: filtration style, noise, maintenance and cost — and which one fits each tank type.`) which is ignored at render (see F-06).

### 5.2 Content structure

- 2,204 visible page words; 1,565 words in Body (`body` blocks: 58 `block`, 2 `image`).
- 11 H2 sections, all filtration-related: Mechanical vs. Biological vs. Chemical Filtration / What All Filters Do / Sponge / HOB / Internal / Canister / Undergravel / Which Filter to Buy / Flow Rate / Surface Agitation / "One Filter Is Enough" Fallacy.
- `vs` token count in body: **2**, both inside the single heading above. No other `vs`.
- Unrelated product nouns in body: **0** for all 14 checked terms.

**Conclusion:** the page cannot be the on-page source of the unrelated queries. (CONFIRMED)

### 5.3 Internal links

- 58 `<a>` on the page; 46 internal.
- Body contains **0 inline hyperlinks** (no `link` mark definitions in Portable Text). All 46 internal links come from nav, footer, breadcrumb and related-content modules.
- Outbound article links are all aquarium posts; no link to any product/comparison page.

This is a content/UX weakness (no in-body contextual linking), not a cause of the query anomaly.

---

## 6. Sitewide metadata and indexability audit

Live probes: 14 routes, plus 8 spot checks (`/category/*`, `/posts?page=N`, `/learn`, `/setup-planner`).

| Route | Status | Robots | Canonical | Title issue | Notes |
|---|---:|---|---|---|---|
| `/` | 200 | index,follow | self | — | 1,166 words |
| `/posts/<valid>` | 200 | index,follow | self | — | OK |
| `/posts/different-types…` | 200 | index,follow | self | — | 2,204 words |
| `/posts/<draft-only-slug>` ×8 | **200** | **index,follow** | **home** | `Article not found` | Soft 404 returned as 200 (F-01) |
| `/posts/Slug%20neocaridina-…` | **200** | index,follow | home | `Article not found` | Malformed slug (F-02) |
| `/posts?page=2` | 200 | index,follow | **self** | — | Paginated duplicate, 1,087 words (F-05) |
| `/posts?page=99` | 200 | index,follow | **self** | Page 99 | Unbounded pagination (F-05) |
| `/search` | 200 | **noindex** | self | — | Correct |
| `/wiki` | 200 | index,follow | self | double brand | 128 words SSR (F-07/F-09) |
| `/finder` | 200 | index,follow | self | double brand | 154 words SSR |
| `/learn` | 200 | index,follow | self | double brand | 271 words SSR |
| `/tools` | 200 | index,follow | self | double brand | 280 words SSR; 180 GSC impressions, 0 clicks |
| `/category/<with posts>` | 200 | (none) | self | double brand | 851 words |
| `/category/<empty>` | 200 | **noindex** | self | double brand | 166 words; correct noindex |
| `/studio` | **200** | **index,follow** | **home** | inherits home | No auth; robots.txt disallows (F-08) |
| `/not-a-real-url` | **404** | noindex | home | — | Correct global 404 |
| `https://aquamind.life/...` | **308** | — | → `https://www.` | — | Apex→www correct |

### 6.1 Entities

- Sitemap contains 519 detail URLs matching 519 publicly readable documents (36 posts, 218 species, 56 invertebrates, 62 plants, 48 corals, 46 equipment, 43 problems, 10 inspiration).
- Entity detail sample (`/species/amatitlania-nigrofasciata`): 200, index/follow, self-canonical, 811 words, 53 links. Titles on entity pages do **not** carry the brand suffix (inconsistent with the rest of the site).
- No duplicate-canonic signals found: 0 duplicate URLs and 0 query-parameter URLs in the 575-URL sitemap.

---

## 7. Coverage classification

Snapshot: **538 not-indexed URLs**.

| GSC reason | URLs | Share | What can be said | Per-URL cause |
|---|---:|---:|---|---|
| Discovered – currently not indexed | 375 | 69.7% | Consistent with a 575-URL sitemap submitted to a low-authority site; 375 is plausible "known but not yet crawled/selected" | **NOT AVAILABLE** |
| Page with redirect | 138 | 25.7% | Apex→www (27 apex URLs still appear in the performance sheet), trailing-slash normalisation, and 1 configured rule (`/tools/setup-planner`). Legacy slug changes cannot be excluded | **NOT AVAILABLE** |
| Crawled – currently not indexed | 18 | 3.3% | Template-level thin/duplicate candidates exist (`/wiki`, `/finder`, `/learn`, `/tools` shells; `?page=N`) | **NOT AVAILABLE** |
| Excluded by noindex | 5 | 0.9% | `/search` is a confirmed noindex; empty category pages are noindex | **NOT AVAILABLE** |
| Soft 404 | 2 | 0.4% | Confirmed mechanism exists: unknown post slugs return 200 + "Article not found" (F-01) | Mechanism CONFIRMED; URLs unavailable |
| Duplicate, Google chose different canonical | 0 | 0% | — | — |

**Capacity check:** sitemap 575 vs 538 not-indexed means at most **37 sitemap URLs (6.4%)** can be indexed. This is an inference from two different GSC views, not a measured indexed count — **LIKELY**, not CONFIRMED.

**Do not conclude** that the 375 Discovered URLs are low quality. There is no URL list to support that. The 138 redirects are not automatically errors: most are expected host/slash normalisation until proven otherwise.

---

## 8. Sitemap, robots and crawl discovery

### 8.1 Sitemap composition (live, 575 URLs)

| Segment | URLs | Segment | URLs |
|---|---:|---|---:|
| root | 1 | inspiration | 11 |
| posts | 37 (1 list + 36 detail) | tools | 12 |
| database | 1 | setup-planner | 1 |
| wiki | 1 | learn | **1 (list only)** |
| start-here | 1 | hubs | 5 |
| species | 219 (1 + 218) | about/contact/legal | 4 |
| invertebrates | 57 (1 + 56) | finder | 1 |
| plants | 63 (1 + 62) | category | 10 |
| corals | 49 (1 + 48) | styles | 8 |
| equipment | 47 (1 + 46) | problems | 45 (1 + 43 + diagnose) |

- 0 duplicate `<loc>`, 0 query parameters.
- No `/studio`, no `/search`.
- 4 live `/learn/<slug>` URLs are absent (F-03). Root cause is code: `app/sitemap.ts:118` fetches `*[_type == "learn" …]`, but the documents are `_type == "collection"` (4 docs, `app/learn/[slug]/page.tsx:24` queries `collection`). Sanity `learn` docs = 0.
- One sitemap `<loc>` is not a valid URL: `https://www.aquamind.life/posts/Slug neocaridina-shrimp-reproduction-cycle` (literal space, F-02).

### 8.2 `lastmod` integrity

- Code path: `app/sitemap.ts:96` → `doc.updatedAt || doc.publishedAt || new Date()`.
- The query selects `updatedAt` (custom field). **0 documents have that field**; the system timestamp is `_updatedAt`.
- Result: posts get real `publishedAt` (36 distinct values, e.g. `2026-11-15T03:37:00Z`), while **106 URLs share the generation timestamp** (`2026-11-15T04:46:04.585Z`), and every static/category/hub/style/learn URL is stamped `new Date()` at `app/sitemap.ts:72,78,105,125,134,143`.
- Effect: a sitemap where 106+ URLs claim "changed just now" on every regeneration trains crawlers to distrust `lastmod`. CONFIRMED defect (F-04).

### 8.3 robots.txt

```
User-Agent: *
Allow: /
Disallow: /studio

Sitemap: https://www.aquamind.life/sitemap.xml
```

No `Disallow` on `/search`, `/category`, pagination, or any entity path. `/studio` is disallowed at robots level, but the route itself answers 200 with `index, follow` and canonical → homepage, and is not protected by middleware (F-08).

### 8.4 Discovery reality

- `generateStaticParams` exists for posts, so all published posts are build-time routes; draft-only slugs are not.
- 8 draft-only posts still have `publishedAt` set, which is why the sitemap query *would* include them if they were published; they are excluded only because the documents are not public.
- The 4 missing `/learn` paths are linked from `/learn` HTML, so Google can still discover them — this is a sitemap-signal gap, not an orphan gap.

---

## 9. Internal linking and orphan risk

- Entity list pages are link-rich (`/species` = 249 links, 6,567 words; `/plants` 94; `/corals` 79; `/invertebrates` 87; `/equipment` 78), so entity detail pages are 2 clicks from home. No widespread orphan risk found.
- `/learn` links 4 path URLs server-side; they are not orphans, only missing from the sitemap.
- `/wiki` renders only category entry points server-side (128 words, 28 links, no entity links). The 430-entry directory is client-only and behind a "Browse all" interaction, so the hub adds little crawlable discovery value.
- `/wiki`/`/finder`/`/learn`/`/tools` are client-heavy shells (F-09). Crawlers that render JS will see more than 128 words, but HTML-only evaluation sees a thin page. This is a **LIKELY** contributor to "Crawled – currently not indexed" for hub-type URLs; it is not proven per URL.
- Filters post has zero in-body links (Section 5.3) — a missed internal-linking opportunity, not an orphan issue.

---

## 10. Performance opportunities

Read with the cap and `vs` caveats in mind.

| Page | Impressions | Clicks | CTR | Position |
|---|---:|---:|---:|---:|
| `/posts/different-types-of-aquarium-filters-pros-and-cons` | 4,757 | 1 | 0.02% | 7.61 |
| `/posts/how-often-should-you-change-aquarium-water` | 652 | 1 | 0.15% | 21.99 |
| `/posts/black-beard-algae-…` | 378 | 0 | 0% | n/a (datetime) |
| `/species` | 270 | 2 | 0.74% | 28.81 |
| `/tools` | 180 | 0 | 0% | 38.51 |
| `/about` | 170 | 2 | 1.18% | 10.58 |
| `/tools/lighting` | 115 | 3 | 2.61% | 12.84 |
| `/styles/paludarium` | 112 | 0 | 0% | 26.68 |
| `/plants` | 106 | 2 | 1.89% | 24.78 |
| `/finder` | 52 | 0 | 0% | 18.42 |

- Top 10 pages = 73.0% of page-sheet impressions.
- 175 of 200 pages have 0 clicks (29.7% of page-sheet impressions).
- Real opportunity is **not** the `vs` tail: it is (a) the filters page's 4,757 impressions earning 1 click, which cannot be fixed by content tuning because the intent is wrong; and (b) entity/hub pages ranking at positions 24–80 with 0 clicks.
- Pages at position 7–13 with 0 clicks (`/tools/lighting` 12.84 with 3 clicks is the exception, `/styles/paludarium` 26.68) suggest title/snippet or intent issues worth a separate CTR study after the query mapping is available.

---

## 11. Root-cause matrix

| Finding | Evidence | Confidence | Impact | Root cause status | Next evidence/action |
|---|---|---|---|---|---|
| Aquarium Filters query mismatch | 394/398 `vs` queries cross-intent, 4,480 impressions, 0 clicks; page 4,757 impressions/1 click/pos 7.61; body 1,565 words with 2 `vs` tokens and 0 unrelated nouns (`tmp/audit_gsc_taxonomy.out.txt`, `tmp/audit-filters-terms.py`) | CONFIRMED (facts) / LIKELY (cause) | P2 | LIKELY — Google comparison-query surface + ambiguous "filter" entity; no on-page cause | Export query-page pairs for this URL from GSC |
| Query `vs` anomaly scope | 99.9% of `vs` impressions cross-intent; only 3 genuine filter comparisons (3 impressions); 27 apex-host rows still in the export | CONFIRMED | P2 | LIKELY external | Same as above; compare after 30 days |
| Discovered – not indexed (375) | Coverage aggregate only; sitemap 575 vs 538 not-indexed (`tmp/audit_gsc_analyze.out.txt`) | NOT CONFIRMED | P1 | UNKNOWN — no URL list | GSC Page indexing → export URLs |
| Crawled – not indexed (18) | 18 URLs, no list; thin SSR shells confirmed as template-level candidates (`/wiki` 128 words, `/finder` 154, `/learn` 271, `/tools` 280) | LIKELY (template) / NOT CONFIRMED (per URL) | P2 | UNKNOWN per URL | Export URL list; re-test after shell fixes |
| Redirect group (138) | Aggregate only; only 1 redirect rule in `next.config.js`; apex→www 308 verified; 27 apex rows in perf export | NOT CONFIRMED | INFO/P2 | EXPECTED for host/slash normalisation; UNKNOWN for legacy slugs | Export redirect URL list + check `next.config.js` history |
| Noindex group (5) | `/search` noindex confirmed; empty categories noindex confirmed | CONFIRMED (samples) | INFO | EXPECTED | Export the 5 URLs to confirm all are intentional |
| Soft 404 (2) | Unknown post slugs return **200** + "Article not found" + index,follow (`tmp/audit-soft404-post.out.txt`) | CONFIRMED (mechanism) | P1 | CONFIRMED — 200 instead of 404 on post-detail not-found | Fix status code; then request validation |
| Sitemap/discovery | `/learn/<slug>` ×4 missing (`sitemap.ts:118` vs `collection` docs); `lastmod` = generation time for 106 URLs (`sitemap.ts:96`); 1 invalid URL with a space | CONFIRMED | P1/P2 | CONFIRMED (code) | Fix type, `lastmod`, slug |
| Internal linking / orphan risk | Entity lists link-rich (249/94/87/79/78); `/learn` linked; filters post has 0 body links | CONFIRMED (no widespread orphans) | P2 | N/A — not a root cause here | Add contextual links when content is next edited |

---

## 12. Remediation proposal (proposal only — nothing executed)

### 12.1 Content/editorial

**R-C1 — Decide publication state of 8 draft-only posts. P1.**
Problem/evidence: 8 documents with `publishedAt` are drafts, no published twin (`tmp/audit-draft-only.out.txt`); their URLs return 200 "Article not found". Affected: `nature-aquarium-takashi-amano-philosophy`, `how-to-create-depth-in-aquascaping`, `nano-iwagumi-aquascape`, `iwagumi-aquascaping`, `aquarium-phosphate`, `choosing-seiryu-stone-iwagumi`, `aquarium-ph-buffering`, `the-art-of-using-driftwood-in-nature-aquarium`. Action: editor publishes or clears `publishedAt`; no code change. Risk: publishing 8 posts at once changes indexation surface; low. Test: URL returns 200 with article H1 and self-canonical, or 404. Rollback: unpublish. Needs user approval: **yes**.

**R-C2 — Fix malformed slug on the Neocaridina reproduction post. P1.**
Evidence: published doc `29185395-…` has slug `"Slug neocaridina-shrimp-reproduction-cycle"`; sitemap emits it with a space; URL returns "Article not found". Action: set slug to `neocaridina-shrimp-reproduction-cycle`, add a 301 from the old form if it ever ranked. Risk: URL change; the old URL currently serves a soft 404, so loss is minimal. Test: sitemap URL is valid and 200 with self-canonical. Rollback: restore slug. Needs approval: **yes**.

**R-C3 — Filters page: no keyword removal needed. INFO.**
Evidence: page has no unrelated terms; the `vs` impressions are cross-intent. Action: do not rewrite the page to chase `vs` queries; if anything, keep the H2. Optional: review whether "Mechanical vs. Biological vs. Chemical Filtration" could be phrased without `vs` as a low-risk experiment — but the evidence does not justify changing content for query volume. Needs approval: **yes** (any content change).

### 12.2 Technical SEO

**R-T1 — Return real 404 for unknown post slugs. P1.**
Evidence: F-01/F-02. Files: `app/posts/[slug]/page.tsx:34-50` (`generateMetadata` returns `{ title: notFound }`; component calls `notFound()`), plus the same pattern in other detail routes if applicable. Action: make the metadata path call `notFound()` as well (or gate on `post`), so the response is 404 + `noindex`. Risk: caching behaviour on ISR routes; verify status on Vercel. Test: unknown slug → 404, `noindex`, no canonical to home; valid slug unchanged. Rollback: revert commit. Needs approval: **yes**.

**R-T2 — Sitemap: query `collection` for learning paths. P1.**
Evidence: F-03, `app/sitemap.ts:118`, 4 `collection` docs vs 0 `learn` docs. Action: change to `_type == "collection"` (and keep `/learn` list entry). Risk: none material. Test: sitemap contains the 4 `/learn/<slug>` URLs and no 404s. Rollback: revert. Needs approval: **yes**.

**R-T3 — Sitemap `lastmod` accuracy. P2.**
Evidence: F-04, `app/sitemap.ts:96` reading non-existent `updatedAt`; 106 URLs stamped at generation. Action: use `_updatedAt`/`publishedAt`, and omit `lastModified` where unknown instead of `new Date()`. Risk: crawlers may recrawl more; acceptable. Test: distinct `lastmod` values reflect real edit dates; static pages either omit or use a stable date. Rollback: revert. Needs approval: **yes**.

**R-T4 — Pagination hygiene on `/posts?page=N`. P1.**
Evidence: F-05; `?page=99` returns 200 + index,follow + self-canonical + 1,920 words. Action: canonical page 2..N to the unpaginated list or to itself with `noindex,follow`; clamp out-of-range pages to 404 or last page; stop emitting "Page 99". Risk: minor ranking loss for paginated deep pages; the current state is worse. Test: `?page=99` → 404 or noindex; `?page=2` consistent canonical. Rollback: revert. Needs approval: **yes**.

**R-T5 — Title template de-duplication. P2.**
Evidence: F-07; `app/layout.tsx:33` template + page titles that already end in "— AquaMind" (`/wiki`, `/tools`, `/finder`, `/learn`, `/category/*`, `/setup-planner`). Action: remove the hardcoded brand from page-level titles; let the template add it once. Risk: none. Test: `<title>` contains the brand exactly once on those routes. Rollback: revert. Needs approval: **yes**.

**R-T6 — Post metadata should honour `post.seo`. P2.**
Evidence: F-06; `app/posts/[slug]/page.tsx:36-49` uses `post.title`/`post.excerpt` only; Sanity `seo.metaTitle/metaDescription` differ and are ignored. Action: prefer `seo.metaTitle ?? title`, `seo.metaDescription ?? excerpt`, and mirror into OG/Twitter. Risk: changed snippets on 36 posts; review a sample first. Test: filters post renders the authored meta description. Rollback: revert. Needs approval: **yes**.

**R-T7 — `/studio` exposure. P2 (SEO) / security.**
Evidence: F-08; 200 + index,follow + canonical home; `proxy.ts` is not `middleware.ts` (Next 15.5 does not execute it); robots disallows but does not block response. Action: rename/port to `middleware.ts` (or Vercel edge auth) and add explicit `noindex` to the Studio route. Risk: locking out editors if env vars are missing — confirm `STUDIO_USERNAME`/`STUDIO_PASSWORD` in Vercel first. Test: unauthenticated `/studio` → 401; authenticated → 200. Rollback: revert. Needs approval: **yes**.

**R-T8 — Server-render hub content. P2.**
Evidence: F-09. Routes: `/wiki`, `/finder`, `/learn`, `/tools`. Action: render the entry directory/links server-side (at least the first N items) so HTML carries the hub's value. Risk: bundle/SSR cost; measure. Test: raw HTML word/link counts rise; Core Web Vitals unchanged. Rollback: revert. Needs approval: **yes**.

### 12.3 Sanity data/content

**R-S1 — Slug validation.** P2. Evidence: F-02 shows an unvalidated slug with a space and a "Slug " prefix. Action: add slug validation (no spaces, no uppercase prefix) in the schema; audit the other 518 published slugs (this audit found 1 malformed in 519). Risk: schema change requires deploy. Test: Studio rejects invalid slug. Needs approval: **yes**.

**R-S2 — Publishing workflow guard.** P2. Evidence: 8 drafts carry `publishedAt`, which is what creates soft-404 URLs when they are linked or previously published. Action: clear `publishedAt` on unpublish, or track a separate `published` flag. Risk: changes editorial workflow. Needs approval: **yes**.

### 12.4 GSC follow-up / export required

**R-G1 — Request a Page-indexing export with URL lists. P0 (data).** Need: full URL list per reason (375/138/18/5/2) and Indexed count. Without it, coverage work is guesswork.

**R-G2 — Request query↔page pairs for the filters URL. P0 (data).** Need: Performance → filter by page → export queries, and filter by query `vs` → export pages. This alone resolves whether the anomaly is single-page or site-wide.

**R-G3 — Do not request indexing for the draft URLs** until R-C1 decides their fate.

**R-G4 — After R-T1/R-C2 ship**, re-check the Soft 404 bucket and the malformed sitemap URL.

### 12.5 Monitoring / measurement

- Weekly: indexed count, Discovered count, Soft 404 count, sitemap URL count, sitemap `lastmod` distinctness.
- Weekly: filters page impressions/clicks and `vs` query share (expect no click recovery; success = impressions stop being attributed or remain harmless).
- After 30 days: CTR of the top 10 pages by impressions; entity pages at position 20–60.
- Guardrail: no mass noindex, no mass redirect, no disavow, no mass indexing requests — none is supported by this evidence.

---

## 13. Data and access gaps

| Gap | Why it matters | What to provide |
|---|---|---|
| Coverage export without URLs | Cannot classify 375/138/18/5/2 per URL | GSC → Page indexing → export with URL column (or CSV per reason) |
| No query↔page dimension | Cannot prove the filters page earned the `vs` queries | GSC → Performance → Pages → select filters URL → Queries tab export; and Queries → `vs` filter → Pages tab export |
| Position stored as datetime in 125/20 rows | Position analysis is partial | Re-export as CSV/number, or accept per-row unavailability |
| No indexed-URL count | 6.4% ceiling is inference | GSC Indexed count for the same date |
| Top-1,000 / top-200 caps | Long tail unknown | Larger export window (GSC UI caps at 1,000 rows per view; use API or segmented exports) |
| No URL Inspection samples | Cannot see per-URL crawl/verdict | 10–20 URL inspections covering filters page, `/wiki`, `/learn`, an entity, `?page=2` |
| Vercel env for Studio | R-T7 needs credentials present before enabling auth | Confirm `STUDIO_USERNAME` / `STUDIO_PASSWORD` |

---

## 14. No-change proof

| Check | Baseline | Final | Result |
|---|---|---|---|
| Root repo HEAD | `48148acf499714b04dcdb6af9fcee5649dd2b462` (main) | same | unchanged |
| Root `git status --porcelain -uall` before report writing | 472 lines (`tmp/audit-baseline-status.txt`) | 472 lines, zero diff (`tmp/audit-final-status.txt`) | PASS |
| Root status after report writing | 472 lines (pre-existing dirty tree, incl. `D report/AQUA_BLOG_CURRENT_STATE.md`) | 474 lines: same pre-existing entries + 3 report deliverables | PASS — no source/content/config entry changed |
| Audit worktree HEAD | `bff3584…` | same | unchanged |
| Audit worktree status | 0 lines | 0 lines | PASS |
| `tsc --noEmit --incremental false` | — | exit 0, no output (`tmp/tsc.out.txt`) | PASS |
| `npm run lint` | — | exit 0, no diagnostics (`tmp/lint.out.txt`) | PASS |
| `vitest` canonical-host + sitemap + species-seo-metadata | — | 3 files / 16 tests passed (`tmp/seo-tests.out.txt`) | PASS |
| Sanity writes | 0 | 0 | PASS |
| Deployments | 0 | 0 | PASS |
| GSC actions | 0 | 0 | PASS |
| Commits / pushes | 0 | 0 | PASS |

New files created by this audit are the two report files and the updated current-state copy under `report/` (`M report/AQUA_BLOG_CURRENT_STATE.md`, `?? report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md`, `?? report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md`), plus scratch scripts/outputs under `tmp/` (git-ignored). The baseline tree already had `report/AQUA_BLOG_CURRENT_STATE.md` deleted in the working copy; the audit restored it as the updated deliverable. No source, content, schema, metadata, sitemap, robots, redirect or config file was modified.

---

## 15. Handoff

1. **Audit status:** PASS — read-only audit complete.
2. **Query anomaly cause:** not confirmed. Facts confirmed; the likely cause is external comparison-query interpretation, not page content. Needs the query↔page export.
3. **375 Discovered:** cannot be classified per URL with the supplied export; the sitemap/coverage ratio (575 vs 538) suggests most sitemap URLs are simply not selected for indexing, but that is an inference.
4. **Top remediation:** R-T1 (404 status), R-C1/R-C2 (8 drafts + malformed slug), R-T2 (sitemap `collection`), R-T4 (pagination), then R-T3/R-T5/R-T6.
5. **Needed from user:** URL-level coverage export, query↔page exports, Indexed count, and approval for any remediation phase.

*No remediation was implemented. A separate, approved phase is required before any change.*
