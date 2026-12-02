# GSC QUERY ANOMALY — READ-ONLY INVESTIGATION

**Date:** 2026-11-16
**Property:** `sc-domain:aquamind.life`
**Affected URL:** `https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons`
**Mode:** READ-ONLY. No source, Sanity, GSC, Vercel, DNS or redirect changes.
**Production commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec` (production deployment, 2026-11-16T05:05Z)
**Code inspected at:** clean worktree `tmp/core-impl-worktree` @ `56d3bde` (= `origin/main`)

---

## 1. Executive verdict

**NO SOURCE-LEVEL EVIDENCE.**

The `vs` query association is **not explained by any on-page content, Sanity document, rendered HTML, structured data, script, iframe or link injection**. There is no off-topic product text anywhere in the affected article, its metadata, its Sanity document, or the repository. The Sanity document has not changed since **2026-09-17**, well before the 28-day reporting window, and its revision is identical in snapshots taken on 2026-09-18, 2026-10-15, 2026-11-01 and 2026-11-15.

What remains is a **query-side association** (Google's generated/expanded comparison queries) or a **reporting-layer artifact**; neither can be fully proven from this environment because direct Search Console access and query-page exports are unavailable.

Ranked conclusion:

| Verdict option | Selected |
|---|---|
| CONFIRMED CONTENT INJECTION | No |
| POSSIBLE CONTENT INJECTION | No |
| **NO SOURCE-LEVEL EVIDENCE** | **Yes** |
| INCONCLUSIVE | No (source-side ruled out; query-side cause unproven) |

No evidence of hacking, spam injection, penalty or malicious modification was found.

---

## 2. Evidence table

| Observation | Source | Exact path / line / URL | Confidence |
|---|---|---|---|
| Article document `_rev sebdKYryWZgYP2rm3ompMQ`, `_updatedAt 2026-09-17T07:15:33Z` | Sanity dataset `production` (read-only GROQ) | `_id 8a27f344-c8e7-4dbf-8067-9b2ec2a7ed8f` | CONFIRMED |
| Same revision at 2026-09-18, 2026-10-15, 2026-11-01, 2026-11-15 | Sanity History API (`?time=`) | `/data/history/production/documents/8a27f344-…` | CONFIRMED |
| Body: 58 `block` + 2 `image`, 1,516 words, **0 links**, **0 off-topic terms**, no HTML | Sanity doc | `body[]` projection | CONFIRMED |
| Body `vs` token count = 2, both in one H2 | Sanity doc | heading "Mechanical vs. Biological vs. Chemical Filtration" | CONFIRMED |
| Tags are on-topic: `filter`, `equipment`, `sponge filter`, `canister filter`, `HOB` | Sanity doc | `tags` | CONFIRMED |
| No draft twin of the document | Sanity | `count(*[_id == "drafts.8a27f344-…"])` = 0 | CONFIRMED |
| Production page 200, `index, follow`, self-canonical, authored SEO description | `curl` + DOM | URL above | CONFIRMED |
| Rendered HTML: 0 occurrences of kayak/portable AC/mattress/recliner/golf/guitar pedal/etc. | HTML scan | `tmp/gsc2-filters-prod.html` | CONFIRMED |
| Rendered `vs` occurrences = 4 (H2 + table-of-contents entry + duplicated RSC payload), no product comparison text | HTML/DOM scan | same | CONFIRMED |
| 58 `<a>` links, **0 external**, no iframes, no `<object>/<embed>`, no external `<script src>` | HTML scan | same | CONFIRMED |
| JSON-LD: `WebSite`, `Organization`, `BlogPosting`, `BreadcrumbList`; no `keywords`/`mentions`/product entities | HTML | same | CONFIRMED |
| Hidden content = JSON-LD, RSC payload, cookie-preferences dialog; no hidden article text | Playwright DOM scan | same | CONFIRMED |
| Production prose matches Sanity document (first sentence, "submarine" clause present) | HTML vs Sanity | same | CONFIRMED |
| Repository has 0 occurrences of the off-topic product terms in `app/`, `lib/`, `sanity/`, `public/` | Source scan | `tmp/gsc2-scope.cjs` companion scan | CONFIRMED |
| 17 published posts contain " vs " in body (normal comparisons), 0 in titles; none contain off-topic product terms | Sanity GROQ | `pt::text(body) match "* vs *"` | CONFIRMED |
| No Sanity document of any type contains the off-topic product terms | Sanity GROQ across 9 types | `pt::text(body)`, title, excerpt, description | CONFIRMED |
| GSC: 397 `vs` queries, 4,565 impressions, 0 clicks; affected page 4,639 impressions, 4,565 from `vs` (98.41%) | Provided audit (Windsor.ai) + xlsx | `AQUAMIND_GSC_QUERY_ANOMALY_AUDIT_2026-11-16.xlsx` | CONFIRMED (as provided; not re-queried) |
| Site `vs` impressions (4,565) exactly equal page `vs` impressions (4,565) | Provided audit | xlsx "Executive Summary" / "GSC Page Opportunities" | CONFIRMED value; interpretation UNKNOWN |
| Production deployment history includes no content/schema change to this post in the window | GitHub Deployments API + git log | deployments 2026-10-26 … 2026-11-16 | CONFIRMED |
| PortableText change on 2026-11-13 added inline-link support only | Git | `app/components/PortableText.tsx` in `b6ca8c8` | CONFIRMED |
| Post route change on 2026-11-13 added `KnowledgeHubLinks` only | Git | `app/posts/[slug]/page.tsx` in `b6ca8c8` | CONFIRMED |
| JSON-LD `dateModified` uses `publishedAt` (custom `updatedAt` is null) | HTML + code | `lib/seo/jsonld.tsx:25-45` | CONFIRMED (minor, unrelated) |

---

## 3. Affected production URL response and metadata

| Field | Value |
|---|---|
| Status | **200** |
| Final URL | `https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons` |
| Title | `Different Types of Aquarium Filters: Pros and Cons` + AquaMind Blog suffix |
| Meta description | `Sponge, HOB, internal and canister filters compared: filtration style, noise, maintenance and cost — and which one fits each tank type.` (authored `seo.metaDescription`) |
| Canonical | self (`…/posts/different-types-of-aquarium-filters-pros-and-cons`) |
| Robots | `index, follow` |
| OG title / description | same as title / authored description |
| Twitter title / description | same |
| OG type | `article` |
| JSON-LD | `WebSite`, `Organization`, `BlogPosting`, `BreadcrumbList` |
| Visible main text | ~2,078 words (article + related modules); article body 1,516 words |
| Console errors (Playwright) | 0 |

No redirect, no client-side rewrite, no URL-parameter behaviour.

---

## 4. Visible content vs rendered HTML vs Sanity document

| Layer | Result |
|---|---|
| Sanity body | 58 blocks + 2 images, 1,516 words, 0 hyperlinks, 2 `vs` tokens (one H2), no HTML |
| Rendered HTML | Same prose (first sentence and distinctive clauses match), 11 H2s, 11 images, 58 internal links, 0 external links |
| Visible DOM | Same as HTML; 0 off-topic terms; hidden nodes are JSON-LD/RSC/cookie UI |
| Metadata | Authored SEO title/description; canonical and robots correct |
| Structured data | No product, offer, review, FAQ or comparison schema |

The page is a plain filter-type explainer. It does not mention, link to, embed or structurally describe any of the unrelated product categories seen in the queries.

---

## 5. JSON-LD and hidden-content findings

- JSON-LD types are the site's standard four; `BlogPosting` contains headline, description, image, dates, section, author, publisher, mainEntityOfPage. No `keywords`, `mentions`, `about`, `Product`, `Offer`, `Review` or `ItemList`.
- Hidden DOM nodes (11) are: two JSON-LD scripts, the Next.js RSC flight payload, inline bootstrap scripts, and the cookie-preferences dialog. No hidden article text, no hidden links.
- No `<iframe>`, `<object>`, `<embed>`, `<base>` or `meta refresh`.
- No third-party scripts; all `<script src>` are `/_next/static/*`.

---

## 6. Git and deployment timeline

| Date | Commit / deployment | Relevance |
|---|---|---|
| 2026-07-30 | Article created/published (`8a27f344…`) | Content origin |
| 2026-09-17 | Article last edited (`_updatedAt 07:15Z`, rev `sebdKYr…`) | Before anomaly window |
| 2026-09-21 | `cdbb0cb` database phases | No post content |
| 2026-10-26 | `48148ac` SPEC archive / DB work | No post content |
| 2026-11-13 | `b6ca8c8` runtime RC: PortableText inline links, post page `KnowledgeHubLinks`, search changes | Renderer/link feature only; article has 0 links |
| 2026-11-14/15 | `dc54e2e`, `71b5b9e`, `ffe68b8`, `75d75b0` | Schema/database/docs; no post content |
| 2026-11-15 | `bff3584` brand icons | No content |
| 2026-11-16 | `56d3bde` SEO Phase 02 | Metadata/titles/sitemap; content unchanged |

No commit in the period introduces product-comparison text, off-topic links, unknown scripts, schema fields that describe products, or any dynamic content injection path. The article's Sanity revision is unchanged across the window.

**Limitation:** the Sanity history API returned a snapshot only from 2026-09-18 onward for this document; earlier revision payloads were not retrievable with the available token/parameters.

---

## 7. Scope — isolated or multiple URLs

- Provided GSC data: 397 `vs` queries / 4,565 impressions / 0 clicks; the affected page has 4,639 impressions, of which 4,565 are attributed to `vs` (98.41%). Site-wide `vs` share is 77.27%.
- No other URL in the provided page table carries a `vs` anomaly note; the next pages are ordinary impressions/position entries.
- Content-side scan: 17 posts use " vs " in body text (normal "A vs B" phrasing), 0 titles; none contain off-topic product terms, and none combine "filter" with an unrelated product.
- **Cannot confirm** whether other URLs receive similar queries because the export contains aggregate counts and a top-page table only, not query-page pairs for every URL.

**Assessment:** isolated to this URL in the available data, but site-wide absence is not proven.

---

## 8. Root-cause hypotheses (ranked by evidence)

1. **Google-side comparison-query expansion anchored on this page (LIKELY).**
   - The page's only `vs` construction is an H2: "Mechanical vs. Biological vs. Chemical Filtration".
   - The queries pair the entity "aquarium filter" with unrelated consumer products, with **0 clicks** and average position ~7–8 — a pattern consistent with generated comparison queries rather than user demand.
   - No matching terms exist anywhere in the page, document, HTML, schema or links.
   - Cannot be proven without GSC query-page data or Google documentation.

2. **Reporting/connector artifact in the Windsor.ai export (POSSIBLE, low–medium).**
   - Site `vs` impressions and page `vs` impressions are **exactly equal (4,565)**, which is consistent with either (a) all `vs` impressions belonging to this page, or (b) the page filter not being applied in one of the pulls.
   - The workbook contains only aggregate counts and a top-page table; the 397 `vs` rows are not included, so row-level verification is impossible here.
   - Must be checked directly in the Search Console UI (Pages → filter by URL; Queries → filter `vs`).

3. **External signal (backlinks/mentions) framing the page as a "filter comparison" (UNKNOWN).**
   - No backlink tooling was available. This cannot be confirmed or excluded in this environment.

4. **Content injection / malicious modification (NOT SUPPORTED).**
   - Ruled out at four layers: Sanity document, rendered HTML, source repository, structured data/scripts.
   - Document revision unchanged since 2026-09-17.

5. **Search-engine experiment or transient bug (POSSIBLE but unprovable).**

---

## 9. Risks and user impact

| Risk | Assessment |
|---|---|
| SEO reporting distortion | High for analytics (77% of site impressions are from 0-click queries), low for actual traffic (0 clicks). |
| CTR metrics | Site and page CTR are depressed by irrelevant impressions; do not use them as content-quality signals. |
| User harm | None observed — the page is not deceptive, has no injected content, and serves normal content. |
| Security | No evidence of compromise (no unknown scripts, iframes, redirects or schema). |
| Over-reaction risk | Rewriting or noindexing the article based on query noise could remove legitimate rankings for "how to choose a aquarium filter" (position 6.11) and related queries. |
| Data-quality risk | Acting on the Windsor.ai numbers without GSC UI verification could target a connector artifact rather than a real pattern. |

---

## 10. Recommended remediation options (proposal only)

### Option A — Verify in GSC UI first (recommended, no code change)

- **Action:** In Search Console, open Performance → Pages → select the URL → Queries tab, export; then Queries → filter query contains `vs` → Pages tab, export. Compare counts with the Windsor.ai workbook.
- **Impact:** none on the site.
- **Risk:** none.
- **Rollback:** not applicable.
- **Verification:** confirm whether `vs` rows really map to this URL and whether 4,565 is a page-scoped or site-scoped number.

### Option B — Monitor for 2–4 weeks (no change)

- **Action:** track `vs` impressions/clicks weekly; leave content and metadata untouched.
- **Impact:** none.
- **Risk:** none.
- **Verification:** trend of `vs` impressions; if it decays, it was transient query expansion.

### Option C — Low-risk heading experiment (only if A confirms the association)

- **Action:** rephrase the single `vs` H2 to "Mechanical, Biological and Chemical Filtration" (and the matching TOC entry is generated automatically), leaving all body text unchanged.
- **Impact:** removes the only `vs` token from on-page text; may reduce comparison-query matching.
- **Risk:** small ranking change for the H2's own query; no content loss.
- **Rollback:** restore the original H2.
- **Verification:** 4-week comparison of `vs` impressions, total impressions and clicks; confirm no ranking loss for filter-type queries.

### Option D — Structured-data/metadata audit

- **Action:** no change required now; optionally correct `BlogPosting.dateModified` to use `_updatedAt` instead of `publishedAt` (currently `2026-07-30` while the document was last edited 2026-09-17).
- **Impact:** cosmetic/structured-data accuracy.
- **Risk:** negligible.
- **Rollback:** revert one line.
- **Verification:** validate with Rich Results Test.

### Explicitly not recommended

- **Noindex / canonical changes** on the article: would remove legitimate visibility for relevant filter queries.
- **Content rewrite** to "match" the `vs` queries: the queries are unrelated products; adding those terms would be harmful and is not supported by evidence.
- **Disavow / mass link actions:** no evidence of toxic links; tooling unavailable.

---

## 11. Limitations

| Limitation | Impact |
|---|---|
| No direct Search Console access; evidence comes from the provided Windsor.ai audit + xlsx | Cannot re-run filters; cannot confirm query-page mapping |
| xlsx contains aggregates + top pages, not the 397 `vs` query rows | Cannot classify or sample the full query set |
| Site-level and page-level `vs` impressions are identical (4,565) | Cannot distinguish true page association from a filter artifact without GSC UI |
| No backlink/third-party SEO tooling | External-signal hypothesis cannot be tested |
| Sanity history snapshots started 2026-09-18 for this doc | Earlier revision content not retrievable |
| Root checkout is intentionally dirty (pre-existing user work, 485 entries) | Investigation used the clean worktree at production commit `56d3bde`; root state untouched |

---

## 12. No-change statement

- No source file was edited (the only new file is this report).
- No Sanity document was created, patched, published or deleted; all queries were read-only.
- No GSC action, no Vercel action, no DNS/redirect change.
- No commit, push or deployment.
- Worktree `tmp/core-impl-worktree` remains clean at `56d3bde` (`origin/main`); root repository state is unchanged.

---

## 13. Evidence files

| Artifact | Content |
|---|---|
| `tmp/gsc2-dump.out.txt` | Full workbook dump (sheets, 521-query summary, page table) |
| `tmp/gsc2-prod-inspect.json` | Production metadata, off-topic scan, JSON-LD types, links, scripts, DOM hidden nodes |
| `tmp/gsc2-filters-prod.html` | Production HTML snapshot (read-only) |
| `tmp/gsc2-sanity-doc.json` | Sanity document projection, body taxonomy, link list, revision |
| `tmp/gsc2-history4.py` output | Revision snapshots at four dates |
| `tmp/gsc2-scope.out.txt` | Site-wide "vs" and off-topic term scans (44 posts, 17 with "vs", 0 off-topic) |
| `tmp/gsc2-html-scan.out.txt` | JSON-LD full dump, external scripts/iframes check |
| `tmp/gsc2-deployments30.json` | Production deployment timeline |
