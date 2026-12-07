# AquaMind — GSC Audit, Competitor Teardown & Growth Plan

**Data window:** 2026-09-05 → 2026-12-04 (3 months, GSC web search)
**Exports:** Performance-on-Search, Coverage, Breadcrumbs, HTTPS (2026-12-07)
**Site:** https://www.aquamind.life
**Production commit at audit start:** `756d5e2`

---

## 1. The numbers, reconciled

| Metric | GSC export | User report | Status |
|---|---:|---:|---|
| Clicks | 46 | 46 | matches |
| Impressions | 10,359 | ~10.4K | matches |
| CTR | 0.444% | 0.4% | matches |
| Average position | 12.92 | 12.9 | matches |

The report is correct. What the top-line number hides is **where the impressions come from**.

### 1.1 One page creates 53% of all impressions

| Page | Impressions | Clicks | CTR | Avg pos |
|---|---:|---:|---:|---:|
| `/posts/different-types-of-aquarium-filters-pros-and-cons` | 5,462 | 2 | **0.04%** | 7.8 |
| All other pages combined | 5,005 | 44 | 0.88% | 18.5 |

### 1.2 47% of impressions are non-human comparison queries

| Query group | Queries | Impressions | Clicks |
|---|---:|---:|---:|
| `X vs aquarium filter` style | 432 | 4,911 | **0** |
| Real aquarium queries | 439 | 1,579 | 5 |

Examples: `aquarium filter vs kayak` (49), `aquarium filter vs portable ac` (44), `standing desk vs aquarium filter` (37), `aquarium filter vs guitar pedal` (40).

These are almost certainly **AI-Mode / comparison fan-out queries**, not typed searches. They inflate impressions and destroy CTR. They are not fixable by “better content” alone, but the page that absorbs them can be re-pointed at real buying intent.

### 1.3 Real pages rank 6–10 and still get ~0–1% CTR

| Page | Impressions | Clicks | CTR | Pos | Real query intent |
|---|---:|---:|---:|---:|---|
| `/posts/why-does-aquarium-tds-keep-increasing` | 253 | 1 | 0.40% | 6.7 | why TDS rises |
| `/posts/what-is-biofilm-and-why-do-shrimp-need-it` | 144 | 0 | 0.00% | 9.2 | shrimp biofilm |
| `/posts/ph-gh-kh-tds-and-ammonia-explained-simply` | 135 | 1 | 0.74% | 9.6 | water chemistry |
| `/posts/aquarium-ph-fluctuations-day-and-night` | 108 | 1 | 0.93% | 9.3 | pH swings |
| `/posts/green-spot-algae-causes-and-how-to-get-rid-of-it` | 172 | 2 | 1.16% | 7.1/8.2 | green spot algae |
| `/posts/why-do-shrimp-fail-to-molt-successfully` | 86 | 1 | 1.16% | 8.6 | shrimp molting |
| `/problems/filter-crash` | 63 | 0 | 0.00% | 9.6 | filter crash |
| `/problems/low-filter-flow` | 56 | 0 | 0.00% | 11.6 | low flow |
| `/tools` | 179 | 0 | 0.00% | 30.7 | aquarium tools |

**Diagnosis:** the pages are indexed and rank, but the SERP snippet does not earn the click. Titles/descriptions are descriptive, not outcome-driven; there is no visible “updated/reviewed” signal; and SERP real estate is eaten by AI Overviews, Reddit and retailer pages.

### 1.4 Brand search is weak

| Query | Impressions | Clicks | Pos |
|---|---:|---:|---:|
| `aquamind` | 161 | 1 | 9.8 |
| `aqua mind` | 22 | 0 | 8.0 |

“AquaMind” is contested by a Thai aquarium retailer, pet-store software, a pet-products brand, and an aquarium AI app. We are not the entity Google associates with the name. This is a brand-entity problem, not a content problem.

### 1.5 Coverage

| Coverage reason | Pages | Meaning |
|---|---:|---|
| Page with redirect | 147 | expected legacy redirects, needs audit |
| Discovered – currently not indexed | **378** | most database pages are known but not indexed |
| Crawled – currently not indexed | 24 | quality/duplication signal |
| Excluded by noindex | 19 | expected (search, studio, filters) |
| Not found (404) | 7 | real broken URLs |
| Duplicate, Google chose different canonical | 6 | canonical conflict |
| Soft 404 | 1 | thin/empty URL |

**378 discovered-not-indexed** against a 598-URL sitemap is the single biggest long-term ceiling. The database pages exist and have content, but Google is not convinced they deserve index space.

### 1.6 Breadcrumbs / HTTPS

- Breadcrumbs: **0 invalid**, ~10–13 valid. Only a small subset of pages emit a breadcrumb rich result.
- HTTPS: **0 non-HTTPS URLs**. No action.
- Breadcrumb schema exists on posts/species, but not on most list/hub/tool pages; database detail pages lack `Article`/`Taxon` schema entirely.

### 1.7 Trend

| Month | Clicks | Impressions | CTR |
|---|---:|---:|---:|
| 2026-09 | 12 | 923 | 1.30% |
| 2026-10 | 8 | 3,067 | 0.26% |
| 2026-11 | 23 | 5,686 | 0.40% |
| 2026-12 (4 days) | 3 | 683 | 0.44% |

Impressions grew ~6× while clicks stayed flat. The growth is almost entirely low-intent comparison impressions.

### 1.8 Device / country

- Desktop: 7,791 imp / 23 clicks / 0.30%
- Mobile: 2,529 imp / 23 clicks / 0.91%
- US: 5,011 imp / 15 clicks / 0.30%
- India: 742 / 2 / 0.27%
- Brazil: 726 / 0 / 0.00%
- UAE: 481 / 0 / 0.00% at avg position 6.9

Mobile CTR is 3× desktop. Desktop snippets are the weak point.

---

## 2. Competitor teardown

| Site | Indexable URLs | Content model | Article depth (sample) | Media / links | Schema | Monetisation / moat |
|---|---:|---|---|---|---|---|
| **Seriously Fish** | 6,562 | 1,821 species profiles + order/group/distribution pages | 3,545 words, 18 H2/H3 | 22 images, 185 internal links | `Taxon`, `BreadcrumbList`, `Person`, `ImageObject` | Authority, references, profile-completeness score, community |
| **Practical Fishkeeping** | 7,535 | Magazine archive, beginner hub, news, reviews, reader tanks, competitions | 963 words | 12 images, 69 links | `Article`, `WebPage`, `Person`, `ImageObject` | 40-year brand, editorial team, newsletter, print/digital |
| **Tankarium** | 413 | 396 posts: “best X” buyer guides, species care, comparisons | 1,526 words | 11 images, 121 links | `Article`, `VideoObject`, `Person` | Affiliate commerce, high-intent “best/cost” pages |
| **Buce Plant** | Product catalog + blog | Commerce + aquascaping guides tied to products | Guides | Product imagery | `Product`/Shopify | Store + guides + brand |
| **Aquarium Co-Op** | Product catalog + blog | Commerce + blog + forum + YouTube + membership | Guides | Video, forum | Shopify/Article | Founder brand, YouTube, community, live fish |
| **Fishkeeping World** | Large content site | “Best aquarium filter” roundups with comparison tables, 100s of articles across fish/disease/plants | Long | Comparison tables, product picks, related buying guides | Article/FAQ | Affiliate commerce + topical breadth |
| **AquaMind** | 598 (216 species, 61 plants, 44 corals, 53 invertebrates, 46 equipment, 42 problems, 48 posts) | Deep guides + database + 14 tools + finder + learning paths | 2,536 words avg; 2,189–3,997 sample | **2.4 in-body images, 5.5 in-body links average** | `BlogPosting`, `BreadcrumbList`; **no `Taxon`/`Article` on database pages** | Free, no ads, integrated database + tools |

### Why competitors get more traffic

1. **Topical surface area.** 413–7,535 indexable URLs vs our 598. They cover hundreds of species, diseases, products and comparisons. We have 48 posts.
2. **Commercial-intent capture.** “Best filter”, “best HOB filter”, “canister vs bio wheel”, “filter price” pages sit in front of buyers. We only have informational pages.
3. **Entity authority.** Seriously Fish is the reference database; Practical Fishkeeping is a magazine; Aquarium Co-Op has a founder/YouTube/forum. We are a new brand with one author and no external entity links.
4. **Rich, scannable pages.** Comparison tables, quick facts, 11–22 images, clear verdicts. Our articles are deep but text-heavy (2.4 images) and lack a “quick answer”.
5. **Internal-link density.** 69–185 links per article vs our 2–5 in-body links on 12 posts. They keep crawlers and readers inside the site.
6. **Freshness and trust signals.** Visible author, date, references, “reviewed” language. Our database pages have no author/date schema at all.
7. **Brand demand.** People search “Seriously Fish”, “Practical Fishkeeping”, “Aquarium Co-Op”. Our brand query ranks 9.8 because the name is ambiguous.

### What we already do better

- Integrated **database + problem solver + 14 calculators + stocking finder + learning paths** in one free site.
- Deeper explanatory articles than most affiliate sites (2,500 words average, 11 H2s).
- No ads/affiliate bias.
- Strong technical SEO foundation: canonical host, sitemap, redirects, 404 policy, 44 SEO regression tests.

---

## 3. Gap analysis → what to fix

| Gap | Evidence | Fix |
|---|---|---|
| Junk-impression page absorbs 53% of impressions | 5,462 imp / 2 clicks on filter article | Retarget the page to real buying intent, add comparison table + decision framework + filter finder, rewrite title/meta |
| Titles/descriptions don't earn clicks | 0–1% CTR at positions 6–10 | Rewrite top 20 titles/metas; add outcome, specificity, dates |
| Brand entity ambiguity | `aquamind` at 9.8 | Brand-first homepage title, `Organization.sameAs`, stronger About/author entity |
| 378 pages not indexed | Coverage export | Add `Article`/`Taxon` schema, author/date, internal links, richer unique metadata; reduce template sameness |
| Database pages have no content schema | Live HTML only has `BreadcrumbList` | Add `Taxon` (species/invertebrates), `Article` (plants/corals/equipment/problems), `FAQPage` where relevant |
| Thin media / links | 2.4 images, 5.5 links avg; 12 posts with 2 links | Add comparison tables, quick answers, curated internal links |
| No commercial-intent tool | Filter queries at pos 6–9, 0 clicks | Ship **Filter Finder** interactive tool |
| No algae triage tool | Algae queries 700+ impressions | Ship **Algae Identifier** decision tool |
| Weak freshness signals | 18 posts not updated since Oct 1; no visible updated date | Show “Updated” date, set `updatedAt` on edited posts |
| Missing author on BBA post | 781 imp page has no `Person` schema | Assign author + add author bio |
| List/hub pages lack ItemList/CollectionPage | `/tools`, `/problems` only breadcrumb | Add `CollectionPage`/`ItemList` |
| About page has a corrupted character | `design � from` | Fix text |
| No analytics beyond GSC | No GA4/GTM | Add event hooks already present; document GSC + Vercel as measurement |

---

## 4. The plan (8 workstreams)

### WS1 — Stop the CTR bleed on the filter page
- Retitle post + SEO title to **“How to Choose an Aquarium Filter: Types, Flow Rate & Cost”**.
- Add a **quick-answer box**: 3 bullets (tank size → filter type; flow 4–6× tank volume/hour; media volume beats cartridge swaps).
- Add a **comparison table**: sponge / HOB / internal / canister / sump × upfront cost tier, noise, maintenance, best tank size, shrimp/fry safety.
- Add a **“choose by tank size” decision table** (nano <40 L, 40–100 L, 100–250 L, 250 L+).
- Add a **cost section** using tiers (budget / mid / premium) and what drives price — no invented prices.
- Add **FAQ** (5 questions) + `FAQPage` schema.
- Add CTAs to `/tools/filter-finder`, `/tools/pump-flow`, `/equipment`, `/problems/filter-crash`, `/problems/low-filter-flow`.
- Rewrite meta description around “compare types, flow rate, running cost”.

### WS2 — CTR rewrite of the top 20 real pages
For each page: new `title`, `seo.metaTitle`, `seo.metaDescription`, `updatedAt`, and a short quick-answer/FAQ where missing.
Priority list:
1. filter article
2. black beard algae
3. TDS increasing
4. water-change frequency
5. biofilm / shrimp
6. pH-GH-KH-TDS-ammonia
7. pH fluctuations
8. green spot algae
9. shrimp molting
10. water change without stress
11. nitrogen cycle (both)
12. filter crash
13. low filter flow
14. temperature shock
15. `/tools`
16. `/species`
17. `/plants`
18. `/invertebrates`
19. `/problems`
20. `/posts` + categories

### WS3 — Database E-E-A-T + schema at scale
- Species/invertebrates: emit `Taxon` with `name`, `alternateName` (scientific), `description`, `image`, plus `Article` with author/publisher/dateModified/about.
- Plants/corals/equipment/problems: emit `Article` with headline, description, image, dateModified, author, publisher, `mainEntityOfPage`.
- Add visible “Last updated” + “Reviewed by Xing Zhuang” on every database detail page.
- Add `CollectionPage` + `ItemList` to `/plants`, `/corals`, `/invertebrates`, `/equipment`, `/problems`, `/tools`, `/finder`, `/learn`.
- Add `WebApplication` schema to tools.

### WS4 — Metadata at scale (no Sanity edit required)
- Species: keep curated titles, but ensure fallback is `${name} (${scientificName}): Care Guide`.
- Invertebrates: `${name}: Care Guide, Tank Size & Diet`.
- Plants: `${name}: Care Guide, Light, CO₂ & Placement`.
- Corals: `${name}: Care Guide, Light, Flow & Placement`.
- Equipment: `${brand} ${name}: Specs, Flow & Buying Guide`.
- Problems: `${title}: Causes, Symptoms & Treatment`.
- Build descriptions from excerpt + the most useful numeric facts (tank size, temp, pH, flow) so every snippet is specific.

### WS5 — New features
1. **`/tools/filter-finder`** — inputs: tank volume, tank type (freshwater/planted/saltwater), stocking level, noise sensitivity, budget tier, shrimp/fry. Output: recommended filter type(s), target flow (L/h), media plan, maintenance cadence, warnings. Links to filter article, pump-flow, equipment, problems.
2. **`/tools/algae-identifier`** — decision tree: appearance (black beard / green spot / brown dust / hair / staghorn / blue-green / green water) × location × tank age → likely algae, cause checklist, treatment steps, link to the matching article.
3. Add both to `toolsNav`, `/tools` grid, sitemap, home Discover, related links, and tests.

### WS6 — Internal linking & content refresh
- Add curated in-body links to the 12 posts that only have 2 links (3–5 each), pointing to database/tools/problems.
- Add a “Related guides” inline block after the intro for all posts (server-rendered, context-aware, no Sanity edit).
- Add article → tool links (filter → filter finder; algae → algae identifier; TDS/pH → water test interpreter; stocking → finder).
- Fix missing author on BBA post; set `updatedAt` on all edited posts.
- Fix corrupted character on About page.

### WS7 — Technical / index coverage
- Audit all internal links and 404s after build; fix any broken target.
- Keep redirect chains at one hop; verify 147 redirect sources resolve 200.
- Ensure sitemap has `lastmod` for database pages and excludes noindex/redirect URLs.
- Add breadcrumb + schema to list pages.
- Keep `/posts?category=` noindex/canonical; verify.
- Add `Organization.sameAs` (Facebook, Instagram, X, YouTube) and author sameAs.
- Change homepage title to lead with **AquaMind** and clarify the entity: “AquaMind — Aquarium Fish, Plant & Problem Database”.

### WS8 — Measurement & acceptance
- Use GSC as primary; add a repeatable script that snapshots GSC exports into `report/gsc-<date>/`.
- Success metrics after 28 days:
  - Filter page CTR ≥ 0.5% (from 0.04%).
  - Real-page CTR ≥ 2% on the top 20 pages (from 0.88%).
  - Brand query position ≤ 5 for `aquamind`.
  - Indexed database pages +100 (from ~180 to ~280+).
  - At least 3 new tool pages indexed and receiving impressions.
- Re-run full test suite, tsc, lint, build, SEO regression, local + production smoke.
- Push `main`, verify Vercel deployment.

---

## 5. What we will NOT do

- No invented prices, product rankings, medical/legal claims, or fake references.
- No mass thin-content generation to inflate page count.
- No Aquascaping Planner or My Tank scope.
- No affiliate links or paid product endorsements.
- No merging the old `backup/root-main-dirty-2026-12-03` branch.

---

## 6. Expected impact (conservative)

| Lever | Current | Target (28–56 days) | Clicks/quarter |
|---|---:|---:|---:|
| Filter page CTR | 0.04% | 0.5–1.0% | +25–50 |
| Top 20 real pages CTR | 0.88% | 2.0–3.0% | +50–100 |
| New tools (filter/algae) | 0 | 150–400 imp/mo | +10–30 |
| Database indexing | ~180 | 280+ | +30–80 |
| Brand query | pos 9.8 | pos ≤5 | +10–20 |

The 4,911 junk impressions will not disappear overnight; the goal is to stop them from defining the site’s CTR and to build real-intent surface area beside them.

---

## 7. Implementation log (2026-12-07)

### Content (Sanity production dataset)

| Change | Count / detail |
|---|---:|
| Posts with rewritten title + SEO title + description | 12 |
| Posts with a new `quickAnswer` block | 10 |
| Posts with a new FAQ block + FAQPage schema | 2 (filter guide, BBA) |
| Posts with a “Where to go next” internal-link section | 20 |
| Duplicate body H1 removed | 48 (all posts) |
| Missing author fixed | 1 (BBA) |
| Filter article comparison tables | 3 |
| New filter article sections | types at a glance, tank-size decision table, cost tiers, two-minute chooser |
| Posts with `updatedAt` refreshed | 18 |

### Code / SEO

- `Organization` schema now uses one entity: **AquaMind**, alternate name “AquaMind Blog”, real `sameAs` profiles (Facebook, Instagram, X, YouTube), logo `ImageObject`, contact point, and a disambiguating description.
- Homepage title now leads with the brand: **AquaMind — Aquarium Fish, Plant & Problem Database**.
- Visible social profiles added to the footer.
- Article template renders **Quick answer**, **FAQs**, and an **Updated** date; FAQPage JSON-LD is emitted only when FAQs exist.
- Database detail pages now emit:
  - `Taxon` + `Article` for species and invertebrates;
  - `Article` for plants, corals, equipment and problems;
  - `FAQPage` for problems (symptoms/causes/checks/avoid);
  - visible “Last updated” + `dateModified`;
  - `reviewedBy` when `lastReviewedAt` exists.
- List pages now emit `CollectionPage`/`ItemList` (`/tools`, `/problems`) and `BreadcrumbList` (`/posts`, `/learn`, `/start-here`, `/inspiration`, `/styles`, `/learn/[slug]`, `/inspiration/[slug]`, `/styles/[slug]`).
- New tools:
  - `/tools/filter-finder` — 5 inputs → 3 ranked filter types, target L/h, media plan, warnings;
  - `/tools/algae-identifier` — 8 visual descriptions → likely algae, causes, first steps, guide links.
- Both tools are in the tools nav, tools grid, homepage Discover, search quick links and sitemap.
- 404 page now offers search and six popular starting points.
- Database metadata fallbacks now target real queries:
  - plants: “Care Guide: Light, CO₂ & Placement”;
  - corals: “Care Guide: Light, Flow & Placement”;
  - invertebrates: “Care Guide, Tank Size & Diet”;
  - equipment: “Specs & Buying Guide”;
  - problems: “Causes, Symptoms & Treatment”.
- Condensed the filter article’s “Mechanical vs. Biological vs. Chemical” heading to “Mechanical, Biological and Chemical” to reduce false comparison-query matching.

### Verification

| Check | Result |
|---|---|
| `npx vitest run` (full) | **909/909 passed**, 76 files |
| `npx tsc --noEmit` | pass |
| `npx eslint` | pass |
| `npm run build` | pass |
| `npm run seo:check` | **44/44 passed** |
| Local production smoke | pass, **600 sitemap URLs** |
| Internal-link inventory | 200/200 targets passed |
| Rendered H1 count | 1 per page on sampled routes |
| Article structured data | BlogPosting + BreadcrumbList + FAQPage where applicable |
| Database structured data | Taxon/Article/Product + BreadcrumbList |

### Known limits

- GSC has no query-level click data for most queries (privacy threshold), so CTR changes must be measured at page level after 28 days.
- The 432 “X vs aquarium filter” queries are almost certainly AI-Mode comparison fan-out. They will keep inflating impressions; the fix is to win real buying queries beside them, not to chase the junk queries.
- 378 “discovered – not indexed” pages need time, external links and continued freshness; schema/internal-link fixes are necessary but not sufficient on a young domain.
