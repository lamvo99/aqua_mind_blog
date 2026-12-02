# GSC URL-Level Indexing Triage — Summary

**Date:** 2026-11-23 | **Production:** https://www.aquamind.life | **Deployed commit:** `01e867929dbdc15c1a0a1271b6bf9cba608bf883`

Read-only reconciliation of the supplied GSC URL exports against current production. No code, content, redirects, sitemap generation, or Sanity data was changed.

## Totals

- GSC occurrences: **538** (374 Discovered + 21 Crawled + 143 Redirect)
- Unique URLs: **528**
- Current sitemap: **589** URLs

| Issue group | Rows | In sitemap | Final 200 | Indexable | Zero inbound | One inbound | Redirects |
|---|---:|---:|---:|---:|---:|---:|---:|
| Discovered — currently not indexed | 374 | 374 | 374 | 374 | 0 | 189 | 0 |
| Crawled — currently not indexed | 21 | 10 | 19 | 16 | 7 | 0 | 2 |
| Page with redirect | 143 | 0 | 142 | 140 | 142 | 0 | 142 |

## Dispositions

| Disposition | Count |
|---|---:|
| EDITORIAL_REVIEW_REQUIRED | 10 |
| FIX_CANONICAL_OR_ROBOTS | 5 |
| FIX_HTTP_OR_REDIRECT | 1 |
| INTENTIONAL_NOINDEX | 2 |
| INTENTIONAL_REDIRECT | 141 |
| KEEP_INDEXABLE_MONITOR | 374 |
| NON_HTML_ASSET_NOT_FOR_INDEX | 4 |
| REMOVE_OR_404_IF_INVALID | 1 |

## Priority

| Priority | Count |
|---|---:|
| NONE | 147 |
| P1 | 7 |
| P2 | 384 |

## Page families

| Family | Count |
|---|---:|
| species/detail | 208 |
| plants/detail | 59 |
| invertebrates/detail | 50 |
| corals/detail | 49 |
| equipment/detail | 42 |
| problems/detail | 39 |
| posts/detail | 18 |
| tools | 12 |
| category/detail | 10 |
| inspiration/detail | 9 |
| styles/detail | 8 |
| posts/index | 5 |
| learn/detail | 4 |
| asset | 3 |
| home | 3 |
| wiki | 2 |
| search | 2 |
| hubs/index | 1 |
| hubs/detail | 1 |
| manifest.webmanifest | 1 |
| privacy-policy | 1 |
| start-here | 1 |
| species/index | 1 |
| plants/index | 1 |
| terms-of-service | 1 |
| finder | 1 |
| invertebrates/index | 1 |
| learn/index | 1 |
| about | 1 |
| equipment/index | 1 |
| setup-planner | 1 |
| database | 1 |

## Confidence

| Confidence | Count |
|---|---:|
| HIGH | 528 |
| MEDIUM | 10 |

## Crawled-URL breakdown

| Disposition | Count |
|---|---:|
| EDITORIAL_REVIEW_REQUIRED | 10 |
| FIX_CANONICAL_OR_ROBOTS | 4 |
| INTENTIONAL_REDIRECT | 2 |
| NON_HTML_ASSET_NOT_FOR_INDEX | 4 |
| REMOVE_OR_404_IF_INVALID | 1 |

## Redirect-URL breakdown

| Disposition | Count |
|---|---:|
| FIX_CANONICAL_OR_ROBOTS | 1 |
| FIX_HTTP_OR_REDIRECT | 1 |
| INTENTIONAL_NOINDEX | 2 |
| INTENTIONAL_REDIRECT | 139 |

## Key findings

- Of 374 Discovered URLs, **374** are in the current sitemap and **374** return 200 with indexable self-canonical HTML.
- **0** Discovered URLs have zero crawlable internal inbound links; **189** have exactly one.
- internal-link-gaps.csv contains **196** weak/zero-inbound content URLs: **189** weak single-inbound Discovered URLs and **7** zero-inbound Crawled/resource URLs.
- The largest Discovered families are: species/detail (181), plants/detail (52), invertebrates/detail (42), corals/detail (32), problems/detail (25), equipment/detail (22).
- Of 21 Crawled URLs, **10** are indexable content pages needing editorial review, **4** are non-HTML assets, **4** are indexable parameterized URLs needing noindex/redirect, **2** are valid host redirects and **1** returns 404.
- Of 143 Redirect URLs, **139** are valid canonicalization/legacy redirects, **2** are noindex/query redirects, **1** ends in 404 and **1** is an indexable parameterized destination needing noindex/redirect.
- **0** P0, **7** P1, **384** P2, **147** NONE.

## Exact URLs needing action

| URL | Group | Disposition | Priority | Evidence |
|---|---|---|---|---|
| https://www.aquamind.life/posts/aquarium-fish-food-types-and-how-to-use-them | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2135 words and 9 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts/how-to-change-aquarium-water-without-stressing-fish | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2208 words and 8 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/styles/nature-aquarium | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 393 words and 5 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts/the-nitrogen-cycle-explained-simply | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2195 words and 15 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2179 words and 32 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2170 words and 37 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/wiki | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 154 words and 588 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts?search=%7Bsearch_term_string%7D | Crawled — currently not indexed | FIX_CANONICAL_OR_ROBOTS | P1 | Parameterized URL is indexable; add noindex or redirect to the clean base. |
| https://www.aquamind.life/posts?category=c%C3%A1 c%E1%BA%A3nh | Crawled — currently not indexed | FIX_CANONICAL_OR_ROBOTS | P1 | Parameterized URL is indexable; add noindex or redirect to the clean base. |
| https://www.aquamind.life/posts?category=thi%E1%BA%BFt b%E1%BB%8B | Crawled — currently not indexed | FIX_CANONICAL_OR_ROBOTS | P1 | Parameterized URL is indexable; add noindex or redirect to the clean base. |
| https://www.aquamind.life/posts?category=c%C3%A2y thu%E1%BB%B7 sinh | Crawled — currently not indexed | FIX_CANONICAL_OR_ROBOTS | P1 | Parameterized URL is indexable; add noindex or redirect to the clean base. |
| https://www.aquamind.life/plants/java-moss | Crawled — currently not indexed | REMOVE_OR_404_IF_INVALID | P1 | GSC URL now returns 404; verify whether removal/410/redirect is intended. |
| https://www.aquamind.life/plants/rotala-indica | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 399 words and 8 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/tools/salt-mixing | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 262 words and 50 inbound link(s). Editorial/duplication review needed. |
| https://www.aquamind.life/posts/the-easiest-aquarium-fish-for-beginners | Crawled — currently not indexed | EDITORIAL_REVIEW_REQUIRED | P2 | Google crawled but did not index; indexable page with 2166 words and 27 inbound link(s). Editorial/duplication review needed. |
| https://aquamind.life/corals/acan-lords | Page with redirect | FIX_HTTP_OR_REDIRECT | P1 | GSC URL now returns 404; verify whether removal/410/redirect is intended. |
| https://aquamind.life/posts?search=%7Bsearch_term_string%7D | Page with redirect | FIX_CANONICAL_OR_ROBOTS | P1 | Parameterized URL is indexable; add noindex or redirect to the clean base. |

## Keep excluded / no action

- **141** valid redirects: host/scheme/trailing-slash or legacy destinations; preserve.
- **2** intentional noindex/search/filter URLs: keep out of index.
- **4** non-HTML assets: do not request indexing.

## Next actions

1. Fix P0/P1 URLs first; see `url-triage.csv` and `evidence/failed-or-suspicious.json`.
2. For zero-inbound Discovered URLs, add contextual internal links from relevant hubs/listings; see `internal-link-gaps.csv`.
3. For Crawled-not-indexed content pages, run editorial duplication/thin-content review; do not rewrite content in this task.
4. Do not request validation for intentional redirects/noindex/assets.
5. Re-run this triage after deployment and GSC recrawl; the 1970-01-01 Discovered dates will only update after Google crawls the URLs.

## Evidence limitations

- Internal inbound links are measured from server-rendered HTML of the 589 current sitemap pages only; client-only links and links added after crawl are not counted.
- GSC last-crawl 1970-01-01 for Discovered URLs is an export sentinel, not a crawl date.
- Content quality is assessed only from title/H1/word count/duplication signals, not editorial judgment.
- Vercel deployment URL is SSO-protected; production alias was crawled.

