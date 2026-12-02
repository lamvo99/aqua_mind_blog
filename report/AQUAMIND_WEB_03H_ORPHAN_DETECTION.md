# AQUAMIND WEB-03H — ORPHAN DETECTION & LINK OPPORTUNITY AUDIT

**Phase:** WEB-03H
**Date:** 2026-11-18
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS**
**Mode:** read-only audit. No Sanity writes, schema/content/URL/SEO changes, commit, push or deployment.

---

## 1. Baseline and worktree verification

| Item | Value |
|---|---|
| Repository | `F:\AquaMind\aqua_mind_blog` |
| Worktree | `tmp/core-impl-worktree` |
| HEAD | `56d3bde` (= `origin/main`) |
| Production | `56d3bde` deployment (unchanged) |
| Worktree entries before/after | **37 / 37** (approved WEB-03C/D/E/F/G carry-over preserved) |
| Root checkout | pre-existing dirty state — untouched |
| Checkpoint before work | WEB-03A–WEB-03G **PASS** |
| Sanity perspective | published, `useCdn:false` for audits |

No source, test, schema or content file was changed. Only the three designated report files were updated.

---

## 2. Method and reproducibility

### 2.1 Route inventory

- Published Sanity documents: 37 posts, 218 species, 62 plants, 48 corals, 56 invertebrates, 46 equipment, 43 problems, 10 inspiration, 4 learning-path `collection` documents, 40 categories.
- Static/generated resources: 13 tool/calculator routes, 8 setup collections (`/collections/<slug>`), 4 knowledge hubs, 8 style hubs.
- Index/static pages (sources only, exempt from the orphan denominator): 19 index pages + 5 static pages; 23/24 returned 200, while `/styles` returned **404** (no style-index page exists).
- **589 pages crawled** from the current production build on `http://localhost:3106`; all **566 indexable resources returned HTTP 200**.

### 2.2 Link extraction

- Fetched rendered HTML for every resource and index/static source (Node `fetch` + `node-html-parser`).
- Extracted every `<a href>`; classified:
  - **global chrome** — inside `<header>`, `<footer>`, `<nav>` (including breadcrumbs);
  - **contextual/content** — inside `<main>` outside chrome;
  - **index/hub** — links from listing pages, homepage, category, hub and style pages;
  - **chrome**, **query-only**, **fragment-only**, **external**, **self** links separately.
- Counted raw instances and unique source pages separately; self-links excluded from inbound discovery.
- Normalized path: decode URI components, strip trailing slash (except `/`), compare pathname only. Raw hrefs retained in the audit JSON/CSV.

### 2.3 Data relationships

- Separately queried stored references: `post/entity/tool/problem/inspiration.relatedPosts`, `relatedProblems`, compatibility/equipment fields, `plants`, `equipment`, `relatedTools`, `categories`, `collection.steps`, `parentSpecies`.
- A stored reference is **not** counted as a rendered link unless the UI actually renders it. The two counts are reported separately.
- 3,414 stored inbound references across 195 resources; 0 unresolved stored targets.

### 2.4 Sitemap and discovery

- Fetched `/sitemap.xml`: **579 URLs**.
- 558 of 566 indexable resources are in the sitemap; 8 setup collection pages and the `/collections` index are also absent.
- 21 sitemap URLs are index/static pages outside the resource denominator.
- Empty categories are `noindex`; malformed-slug post is excluded and not in sitemap.

### 2.5 Classification rules

| Classification | Rule applied |
|---|---|
| **True orphan** | Indexable, rendered inbound sources = 0, and not in sitemap / no meaningful internal path |
| **Sitemap-only** | Indexable, rendered inbound sources = 0, present in sitemap, no meaningful hub/index path |
| **Hub/index discoverable** | No contextual content inbound, but at least one real listing/home/category/hub/style path |
| **Weakly connected** | Exactly one contextual source, or only global chrome/one indirect path |
| **Connected** | Two or more unique contextual sources (not a risk class) |
| **Not indexable / excluded** | Malformed slug, empty noindex category, unpublished, non-200 or no route |

`chrome` links never count as contextual evidence; sitemap presence alone never upgrades a page out of sitemap-only.

### 2.6 Commands / artifacts

Temporary read-only scripts (not added to application code):

- `tmp/w03h-audit.cjs` — route inventory, crawl, graph, data-reference and classification engine
- `tmp/w03h-summary.cjs`, `tmp/w03h-aggregate.cjs`, `tmp/w03h-validate.cjs` — independent summary and sample checks
- Outputs: `tmp/w03h-audit.json`, `tmp/w03h-inventory.csv`

---

## 3. Executive summary

| Metric | Count | Share of indexable |
|---|---:|---:|
| Indexable resources audited | **566** | 100% |
| Connected (2+ contextual sources) | **221** | 39.0% |
| Hub/index discoverable | **255** | 45.1% |
| Weakly connected | **90** | 15.9% |
| **True orphans** | **0** | **0.0%** |
| **Sitemap-only** | **0** | **0.0%** |
| Excluded / not indexable | **31** | — |

**No published routable resource met the true-orphan definition.** Every indexable page has at least one rendered inbound path, and the sitemap-only class is empty. The real weakness is not zero-inbound pages but **single-source dependency**: 90 resources have exactly one contextual source, and 255 have no contextual inbound at all (they are reachable only through a listing, category, hub or style index).

Main patterns:

1. **Database pages depend on their index.** 145/218 species and 29/48 corals have no contextual inbound; `/species` and `/corals` are their only discovery path.
2. **47 species are one-collection records.** 16 depend only on `/collections/nano-marine`, 9 only on `/collections/beginner-freshwater`, 8 only on `/collections/nano-aquarium`; another 14 depend on one article or one species page.
3. **All 10 inspiration records are hub-only.** Each is linked only from `/inspiration`; none receives a content link.
4. **Corals have 0 stored inbound data references** and 0 related article links. Their 19 non-hub classifications come entirely from setup collections (10 connected, 9 weak).
5. **8 setup collection pages are absent from the sitemap** (but are linked from `/collections`). This is a discoverability/SEO gap, not an orphan condition.
6. **3 broken internal links** on `/posts/why-is-my-aquarium-nitrate-always-high` point to `/posts/www.aquamind.life/posts/...` and return **404**.
7. **Literal duplicate links** are minimal: 4 duplicate instances across 3 resources (`/collections/low-tech-planted`, `/setup-planner`, `/problems/diagnose`).

---

## 4. Counts by resource family

| Family | Documents | Indexable | Connected | Hub/index | Weak | True orphan | Sitemap-only | Not in sitemap |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Posts / articles | 37 | 36 | 31 | 4 | 1 | 0 | 0 | 0 |
| Species (fish) | 218 | 218 | 26 | 145 | 47 | 0 | 0 | 0 |
| Plants | 62 | 62 | 54 | 5 | 3 | 0 | 0 | 0 |
| Corals | 48 | 48 | 10 | 29 | 9 | 0 | 0 | 0 |
| Invertebrates | 56 | 56 | 28 | 18 | 10 | 0 | 0 | 0 |
| Equipment | 46 | 46 | 26 | 14 | 6 | 0 | 0 | 0 |
| Problems | 43 | 43 | 21 | 20 | 2 | 0 | 0 | 0 |
| Inspiration | 10 | 10 | 0 | 10 | 0 | 0 | 0 | 0 |
| Learning paths (`/learn`) | 4 | 4 | 2 | 0 | 2 | 0 | 0 | 0 |
| Setup collections (`/collections`) | 8 | 8 | 0 | 8 | 0 | 0 | 0 | 8 |
| Categories | 40 | 10 | 6 | 0 | 4 | 0 | 0 | 0 |
| Tools / calculators | 13 | 13 | 11 | 1 | 1 | 0 | 0 | 0 |
| Knowledge hubs | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 0 |
| Style hubs | 8 | 8 | 2 | 1 | 5 | 0 | 0 | 0 |
| **Total** | **597** | **566** | **221** | **255** | **90** | **0** | **0** | **8** |

Excluded from the denominator: 1 malformed post + 30 empty/noindex categories = **31**. Drafts and unpublished documents were excluded before counting. `fowlr` is an intentionally unpublished setup collection in `lib/collections.ts` and has no route.

---

## 5. Family analysis

### 5.1 Posts / articles (36 indexable)

31 connected, 4 hub/index-only, 1 weak, 1 excluded. Articles are the healthiest family: the `/posts` index, category pages and WEB-03D relation modules provide multiple paths. The one weak post is `/posts/why-is-my-aquarium-nitrate-always-high` (one contextual source); it also contains the three malformed `/posts/www.aquamind.life/...` links (404).

### 5.2 Species (218)

26 connected, **145 hub/index-only**, **47 weak**, 0 orphan. The dominant pattern is index-only discovery: `/species` lists the record, but no other page links to it. The 47 weak records are mostly marine/freshwater species included in exactly one setup collection (`nano-marine`, `beginner-freshwater`, `nano-aquarium`) plus a handful linked from one article or one other species. This is a reader-journey gap, not a crawl failure.

### 5.3 Plants (62)

54 connected, 5 hub-only, 3 weak. WEB-03G low-tech/CO₂ links materially improved this family: 54 plants now have at least two contextual sources. The remaining three are single-source records (two via `/collections/low-tech-planted`, one via the CO₂ article).

### 5.4 Corals (48)

10 connected, **29 hub-only**, 9 weak, 0 orphan. **0 stored inbound references** and **0 related article links**. Collection pages (`beginner-reef`, `soft-coral`) account for all non-hub inbound. The coral family has the clearest content gap: its connectivity is structural (listing/collection) rather than editorial.

### 5.5 Invertebrates (56)

28 connected, 18 hub-only, 10 weak. Collection pages (`beginner-invertebrates`, `shrimp-aquarium`) and entity cross-links provide paths; 10 records are single-source collection entries.

### 5.6 Equipment (46)

26 connected, 14 hub-only, 6 weak. Equipment has high stored inbound volume (1,011 references) from species/plants/corals, but 14 pages still have no contextual rendered inbound. WEB-03G added equipment → problem links, but there is no problem → equipment reverse module, so problem pages do not create equipment inbound.

### 5.7 Problems (43)

21 connected, 20 hub-only, 2 weak. Problem ↔ entity links are healthy; most hub-only problems are reachable from `/problems` and a category but lack a second content source.

### 5.8 Tools / calculators (13)

11 connected, 1 hub-only (`/tools/diagnostic`), 1 weak (`/problems/diagnose`). Tool pages receive strong entity-resource links. `/problems/diagnose` is linked from the diagnostic tool and two hubs but has only one contextual source.

### 5.9 Learning paths (`/learn`, 4)

2 connected, 2 weak. Paths are linked from `/learn`, article “part of this learning path” modules and hubs; the two weak paths depend on a single article.

### 5.10 Setup collections (`/collections`, 8)

All 8 are hub/index-only: linked from `/collections` and (for some) hubs, but no content page links back to them. All 8 are absent from sitemap. This is a discovery gap and an opportunity for curated links from related articles/hubs.

### 5.11 Categories (40 documents, 10 indexable)

6 connected, 4 weak, 30 excluded empty categories. Categories are navigation/index nodes; their low content-source count is expected. Empty categories are `noindex` and excluded from the denominator.

### 5.12 Knowledge hubs and styles (4 + 8)

Hubs: 4 connected (linked from navigation, `/hubs`, and many articles). Styles: 2 connected, 5 weak, 1 hub-only. The 5 weak styles are single-sourced by their matching inspiration record; the reverse style → inspiration link is missing. All 8 style pages are linked from `/inspiration`, but the `/styles` index route itself returns **404**, so there is no dedicated style index. This is the clearest high-confidence link opportunity in the audit.

### 5.13 Inspiration (10)

All 10 are hub/index-only: linked only from `/inspiration`; none has a content inbound. Pairing them with the matching style hub would give readers a natural style ↔ real-scape path.

---

## 6. True orphans, sitemap-only, and exclusions

### 6.1 True orphan count: 0

No indexable page had zero rendered inbound sources. Every family has at least one real index/listing path; global chrome was not required to make that true. There is therefore no true-orphan evidence table to sample.

### 6.2 Sitemap-only count: 0

No indexable page was reachable only from the sitemap. Eight pages are **not in the sitemap** but are hub/index discoverable (`/collections/*`), which is the opposite condition and is reported as an SEO gap in §8.

### 6.3 Excluded / not indexable (31)

| Family | Count | Reason |
|---|---:|---|
| Post | 1 | Malformed slug: `29185395-aafd-44b6-bb37-3f489d604a56` (`Slug neocaridina-shrimp-reproduction-cycle`), preserved per WEB-03G exception; route returns 200 but is not canonical/indexable |
| Category | 30 | No published posts; existing category route is `noindex` and suppressed from homepage/category links |
| Drafts / unpublished | 0 | Excluded before the published denominator |

The malformed post is not linked from the sitemap and is not counted as a true orphan because it is not indexable. No slug was edited.

---

## 7. Weakly connected resources (90)

Each row has exactly one contextual source (or only chrome/one indirect path). `Content source` is the single rendered contextual route; `Data refs` is the stored inbound count, which may include non-rendered references and is therefore not treated as a link.

| Family | Route | Content source | Data refs | Suggested action |
|---|---|---|---:|---|
| Posts / articles | `/posts/why-is-my-aquarium-nitrate-always-high` | `/posts/ammonia-nitrite-nitrate-aquarium` | 1 | LOW — index/hub paths already exist; monitor, no action. |
| Species (fish) | `/species/clarkii-clownfish` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/bicolor-blenny` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/pajama-cardinalfish` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/antennarius-striatus` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/diamond-watchman-goby` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/black-cap-basslet` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/bartlett-s-anthias` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/corydoras-sterbai` | `/species/hemigrammus-bleheri` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/amatitlania-nigrofasciata` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hemigrammus-bleheri` | `/species/corydoras-sterbai` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/sphaerichthys-osphromenoides` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/pseudepiplatys-annulatus` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/peckoltia-compta` | `/species/hemigrammus-bleheri` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/parosphromenus-linkei` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/betta-macrostoma` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/salarias-fasciatus` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/synchiropus-splendidus` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/boraras-maculatus` | `/species/bala-shark` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/cryptocentrus-cinctus` | `/invertebrates/lysmata-amboinensis` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/nemateleotris-magnifica` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/centropyge-bispinosa` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/chrysiptera-cyanea` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/pseudocheilinus-hexataenia` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/gramma-loreto` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hypancistrus-zebra` | `/species/hemigrammus-bleheri` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/crossocheilus-oblongus` | `/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/maroon-clownfish` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/mikrogeophagus-ramirezi` | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hemigrammus-rhodostomus` | `/species/corydoras-sterbai` | 1 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/amphiprion-percula` | `/collections/nano-marine` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/apistogramma-cacatuoides` | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/celestichthys-erythromicron` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/danio-margaritatus` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/danio-rerio` | `/posts/the-nitrogen-cycle-explained-simply` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hyphessobrycon-herbertaxelrodi` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hyphessobrycon-megalopterus` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/hypostomus-plecostomus` | `/posts/aquarium-fish-food-types-and-how-to-use-them` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/labidochromis-caeruleus` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/melanotaenia-boesemani` | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/melanotaenia-praecox` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/mikrogeophagus-altispinosus` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/nematobrycon-palmeri` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/phenacogrammus-interruptus` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/poecilia-reticulata` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/pterophyllum-scalare` | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/trichogaster-lalius` | `/collections/beginner-freshwater` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Species (fish) | `/species/trigonostigma-espei` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Plants | `/plants/plant-java-fern-narrow-leaf` | `/collections/low-tech-planted` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Plants | `/plants/plant-java-fern-windelov` | `/collections/low-tech-planted` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Plants | `/plants/plant-rotala-wallichii` | `/posts/why-does-a-planted-aquarium-need-co2` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Corals | `/corals/montipora-digitata` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/honeycomb-brain-coral` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/open-brain-coral` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/caulastrea-furcata` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/favia-favus` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/pavona-cactusis` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/candy-cane-coral` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/duncan-coral` | `/collections/beginner-reef` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Corals | `/corals/zoanthids` | `/collections/soft-coral` | 0 | MEDIUM — add a second curated reef path or coral care article; coral content gap is known. |
| Invertebrates | `/invertebrates/brittle-star` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/fromia-starfish` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/astraea-snail` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/mithraculus-sculptus` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/sabellastarte-magnifica` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/lysmata-amboinensis` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/lysmata-debelius` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/stenopus-hispidus` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/caridina-dennerli-red-cherry` | `/collections/shrimp-aquarium` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Invertebrates | `/invertebrates/cerith-snail` | `/collections/beginner-invertebrates` | 0 | MEDIUM — add one second curated path/cross-link; current reader journey depends on a single source. |
| Equipment | `/equipment/activated-carbon` | `/posts/different-types-of-aquarium-filters-pros-and-cons` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Equipment | `/equipment/filter-floss` | `/posts/your-first-30-days-with-an-aquarium-a-beginner-s-journal` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Equipment | `/equipment/aquarium-cooling-fan` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Equipment | `/equipment/uv-sterilizer` | `/posts/first-aquarium-equipment-checklist` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Equipment | `/equipment/equip-co2-diffuser` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Equipment | `/equipment/equip-co2-drop-checker` | `/collections/nano-aquarium` | 0 | MEDIUM — add one second contextual link from a related guide or problem; do not auto-reciprocate. |
| Problems | `/problems/dinoflagellates` | `/equipment/uv-sterilizer` | 1 | MEDIUM — add an equipment/tool role link only where the relationship is explicit; no schema change. |
| Problems | `/problems/problem-ph-crash` | `/posts/ph-gh-kh-tds-and-ammonia-explained-simply` | 0 | MEDIUM — add an equipment/tool role link only where the relationship is explicit; no schema change. |
| Learning paths (`/learn`) | `/learn/planted-tank-essentials` | `/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step` | 0 | MEDIUM — add one second contextual link from a related article or hub. |
| Learning paths (`/learn`) | `/learn/marine-and-reef-fundamentals` | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | 0 | MEDIUM — add one second contextual link from a related article or hub. |
| Categories | `/category/aquarium-equipment` | `/posts/different-types-of-aquarium-filters-pros-and-cons` | 1 | LOW — category index node; one content chip is expected. No action. |
| Categories | `/category/aquarium-care` | `/posts/aquarium-fish-food-types-and-how-to-use-them` | 1 | LOW — category index node; one content chip is expected. No action. |
| Categories | `/category/equipment` | `/posts/first-aquarium-equipment-checklist` | 1 | LOW — category index node; one content chip is expected. No action. |
| Categories | `/category/freshwater-fish` | `/posts/the-easiest-aquarium-fish-for-beginners` | 1 | LOW — category index node; one content chip is expected. No action. |
| Tools / calculators | `/problems/diagnose` | `/tools/diagnostic` | 0 | LOW — already linked from the diagnostic tool and two hubs. No action. |
| Style hubs | `/styles/dutch` | `/inspiration/dutch-planted-tank` | 0 | HIGH — add a reciprocal example link from the style page to `/inspiration/dutch-planted-tank`. |
| Style hubs | `/styles/jungle` | `/inspiration/jungle-biotope` | 0 | HIGH — add a reciprocal example link from the style page to `/inspiration/jungle-biotope`. |
| Style hubs | `/styles/biotope` | `/inspiration/amazon-biotope` | 0 | HIGH — add a reciprocal example link from the style page to `/inspiration/amazon-biotope`. |
| Style hubs | `/styles/reef` | `/inspiration/reef-nano` | 0 | HIGH — add a reciprocal example link from the style page to `/inspiration/reef-nano`. |
| Style hubs | `/styles/paludarium` | `/inspiration/nano-paludarium` | 0 | HIGH — add a reciprocal example link from the style page to `/inspiration/nano-paludarium`. |

**Reading the list:**

- **HIGH** (5 styles): add the reverse style → inspiration example link. Exact pairs: `dutch` → `/inspiration/dutch-planted-tank`, `jungle` → `/inspiration/jungle-biotope`, `biotope` → `/inspiration/amazon-biotope`, `reef` → `/inspiration/reef-nano`, `paludarium` → `/inspiration/nano-paludarium`.
- **MEDIUM** (most species/plants/corals/invertebrates/equipment): one second curated path would remove the single-source dependency. Do not auto-reciprocate and do not add keyword-only links; use the existing collection/source as the editorial starting point.
- **LOW** (categories, `/problems/diagnose`, the nitrate post): these are index/navigation nodes or already have adequate hub paths; no action needed for the orphan objective.

---

## 8. High-confidence opportunities

| Priority | Opportunity | Reader benefit | Evidence |
|---|---|---|---|
| **HIGH** | Fix the 3 broken links in `/posts/why-is-my-aquarium-nitrate-always-high`: `/posts/www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter`, `.../cloudy-aquarium-water`, `.../new-tank-syndrome` | Three visible clicks currently 404 instead of opening the intended articles | Crawl found 3 unknown internal hrefs; direct requests return **404** |
| **HIGH** | Add `/collections` and its 8 child collection routes to the sitemap (or explicitly document their exclusion) | These useful setup collections are invisible to sitemap-based discovery | 8/8 are hub-index discoverable via `/collections`, but 0/8 child routes and the `/collections` index are in `sitemap.xml` |
| **HIGH** | Add reciprocal style → inspiration example links for the 5 weak styles | Readers on a style guide can see a real scape; the 10 inspiration records currently have no content inbound | exact pairs in §7; all 10 inspiration records are hub-only |
| **MEDIUM** | Add a second curated path for the 47 single-source species | Reduces single-source dependency for marine/freshwater records with a clear collection affinity | 16 nano-marine, 9 beginner-freshwater, 8 nano-aquarium, 14 article/entity-sourced |
| **MEDIUM** | Add a second path for the 9 weak corals and 10 weak invertebrates | Moves useful records beyond one collection page without inventing compatibility claims | collection-only weak rows in §7 |
| **MEDIUM** | Review the 14 hub-only equipment pages for a relevant guide/problem link | Improves equipment discovery without a schema change | equipment has 1,011 stored refs but 14 pages with 0 contextual inbound |
| **HIGH (content, not links)** | Address the coral article gap: 0/48 `relatedPosts`, 0 stored inbound references | Coral pages cannot offer a next care-guide step; generic freshwater links would be wrong | WEB-03G report + current data |
| **MEDIUM** | Restore or link a `/styles` index (currently 404), or ensure every style hub has a stable index path | Readers can reach style pages only through inspiration records; there is no style overview page | `/styles` returns 404; 8 style pages all need the inspiration index path |
| **LOW** | Remove the 4 duplicate link instances on `/collections/low-tech-planted`, `/setup-planner`, `/problems/diagnose` | Cleaner analytics and accessibility; no reader-path change | duplicate-instance audit |

No mass linking, keyword-only inference, automatic reciprocity, or new schema is proposed. Every recommendation above names an existing route and a reader-journey reason.

---

## 9. Validation

| Check | Result |
|---|---|
| Route inventory completeness | 597 resources (566 indexable + 31 excluded); all 14 families represented |
| HTTP status | 566/566 indexable routes return **200**; 23/24 index/static sources return 200; `/styles` returns **404** |
| Sitemap | 579 URLs; 558/566 resources included; 8 setup collections absent; 21 index/static URLs |
| Empty-category handling | `/category/aquascaping` returns **noindex**; 30 empty categories excluded |
| Malformed post | route returns 200 but excluded; not in sitemap; no slug edit |
| Sample family verification | 14/14 family samples: the named source page contains the inbound href |
| Broken internal links | 3/3 confirmed **404** |
| Stored data references | 3,414 inbound refs / 195 resources; 0 unresolved targets |
| Duplicate detection | 4 duplicate instances across 3 resources |
| Query/fragment/external | 0 query-only, 1,405 fragment-only, 167 external; none counted as route inbound |
| Chrome vs contextual | Separated in every count; global chrome never used as the sole orphan evidence |
| No source/Sanity writes | Confirmed: audit scripts only fetched; no mutation call |
| Worktree | 37 entries before/after; HEAD `56d3bde`; WEB-03C/D/E/F/G preserved |

Sample checks (source contains target href): post ← nitrate article; species ← `/collections/nano-marine`; plant ← `/collections/low-tech-planted`; coral ← `/collections/beginner-reef`; invertebrate ← `/collections/beginner-invertebrates`; equipment ← filters article; problem ← UV sterilizer; tool ← `/tools/diagnostic`; learning path ← 40cm setup article; setup collection ← `/collections`; category ← filters article; hub ← `/hubs`; style ← `/inspiration/reef-nano`; inspiration ← `/inspiration`.

---

## 10. Limitations

- The graph is based on the current production build's rendered HTML. Client-only search results and interactive states are not crawlable; `/search` is treated as an index source, not an orphan target.
- Global header/footer/breadcrumb links are counted but never used to upgrade an otherwise zero-contextual resource.
- Data relationship counts measure stored references, not guaranteed rendering; the report keeps them separate.
- 8 `/collections/*` pages are valid, linked routes but missing from the sitemap; this is an SEO/discovery gap, not proof that they are orphans.
- `/styles` returns 404, so style pages have no dedicated index in the current build; they remain reachable through `/inspiration`. This is reported as a hub/discovery gap, not an orphan classification.
- The malformed Neocaridina post remains excluded per the WEB-03G exception. Its route is live but non-canonical and absent from sitemap.
- Link recommendations are editorial; this phase does not apply them.

---

## 11. No-change / worktree confirmation

WEB-03H is **read-only**. No Sanity write, patch, import, delete, body edit, publication, schema change, code change, URL/redirect/canonical/robots/sitemap/metadata change, migration or production action occurred. No commit, push, deploy, Vercel/DNS/environment action. Root checkout untouched; worktree remains 37 entries at HEAD `56d3bde`. No WEB-03I work was started.

---

## 12. Full resource-level inventory

<details>
<summary>Open the 597-row inventory (family, route, title, ID, sitemap, inbound counts, data refs, classification)</summary>

| Family | Route | Title | ID | Sitemap | All inst/src | Content src | Index src | Data refs | Classification | Action |
|---|---|---|---|---:|---:|---:|---:|---|---|
| post | `/posts/low-tech-aquarium-without-co2` | Low-Tech Aquarium: How to Grow Plants Without CO₂ | 11836483-abee-4e5c-84c7-883dee551e33 | yes | 19/19 | 17 | 2 | 16 | connected | No action |
| post | `/posts/first-aquarium-equipment-checklist` | First Aquarium Equipment Checklist: Everything You Actually Need | 14faf060-cfef-4c72-9629-c84b59182a6a | yes | 7/7 | 4 | 3 | 4 | connected | No action |
| post | `/posts/essential-minerals-for-aquarium-shrimp` | Essential Minerals for Aquarium Shrimp: What They Need and Why | 1b30922e-e84b-422a-9707-de765af85426 | yes | 6/6 | 5 | 1 | 5 | connected | No action |
| post | `/posts/Slug neocaridina-shrimp-reproduction-cycle` | The Neocaridina Shrimp Reproduction Cycle: Every Stage Explained | 29185395-aafd-44b6-bb37-3f489d604a56 | no | 1/1 | 0 | 1 | 0 | not-indexable: malformed slug | Excluded |
| post | `/posts/aquarium-ph-fluctuations-day-and-night` | Aquarium pH Fluctuations Between Day and Night: Normal or a Problem? | 2af0b8b6-f2bb-4687-ab7d-a5650b0e68ef | yes | 6/6 | 2 | 4 | 4 | connected | No action |
| post | `/posts/aquarium-ph-understanding-adjusting-safely` | Aquarium pH: Understanding and Adjusting pH Safely | 2edf9ee0-0340-4e7f-bbbc-e3d107b227d1 | yes | 20/20 | 14 | 6 | 1 | connected | No action |
| post | `/posts/your-first-30-days-with-an-aquarium-a-beginner-s-journal` | Your First 30 Days With an Aquarium: A Beginner's Journal | 35519b9f-9e99-4482-aded-fdf56e94d638 | yes | 7/7 | 4 | 3 | 9 | connected | No action |
| post | `/posts/the-easiest-aquarium-fish-for-beginners` | The Easiest Aquarium Fish for Beginners | 358ae9b7-d28e-486f-8395-91b8eea2592f | yes | 27/27 | 25 | 2 | 25 | connected | No action |
| post | `/posts/green-spot-algae-causes-and-how-to-get-rid-of-it` | Green Spot Algae: Why It Appears and How to Get Rid of It | 3e3865e4-9fcd-4d99-b6b2-42a4909f2383 | yes | 3/3 | 0 | 3 | 0 | hub-index | No action |
| post | `/posts/the-nitrogen-cycle-the-foundation-of-every-aquarium` | The Nitrogen Cycle: The Foundation of Every Aquarium | 54ee737f-b6ca-4a29-8711-9a8f7c6c7067 | yes | 8/8 | 5 | 3 | 12 | connected | No action |
| post | `/posts/mini-cycle-after-cleaning-aquarium-filter` | Mini-Cycle After Cleaning Your Aquarium Filter: Why It Happens and What to Do | 558a8866-da92-49aa-b2ed-10b617c90760 | yes | 5/5 | 2 | 3 | 2 | connected | No action |
| post | `/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step` | Setting Up a 40cm Aquarium for Beginners: Step by Step | 57b180a8-2b42-4b56-8677-21d1c88d692d | yes | 37/37 | 35 | 2 | 40 | connected | No action |
| post | `/posts/the-nitrogen-cycle-explained-simply` | The Nitrogen Cycle Explained Simply | 657b9f2f-25df-4dcb-9104-fc1e77f181a4 | yes | 14/14 | 12 | 2 | 14 | connected | No action |
| post | `/posts/how-to-set-up-a-neocaridina-shrimp-tank` | How to Set Up a Neocaridina Shrimp Tank From Scratch | 6fec430c-cb66-4dbc-85e1-fb719c71c405 | yes | 10/10 | 9 | 1 | 9 | connected | No action |
| post | `/posts/ammonia-nitrite-nitrate-aquarium` | Ammonia, Nitrite, and Nitrate in Aquariums: The 3 Critical Water Parameter | 783cbf23-46a5-40ad-a744-c9d2f5e29457 | yes | 6/6 | 2 | 4 | 3 | connected | No action |
| post | `/posts/how-to-change-aquarium-water-without-stressing-fish` | How to Change Aquarium Water Without Stressing Fish | 86ba539d-352a-416c-9a7b-5031d396e7a1 | yes | 7/7 | 5 | 2 | 16 | connected | No action |
| post | `/posts/ph-gh-kh-tds-and-ammonia-explained-simply` | pH, GH, KH, TDS & Ammonia Explained Simply | 8918603b-80a2-456f-abea-d84c3c3a2dd3 | yes | 5/5 | 3 | 2 | 5 | connected | No action |
| post | `/posts/different-types-of-aquarium-filters-pros-and-cons` | Different Types of Aquarium Filters: Pros and Cons | 8a27f344-c8e7-4dbf-8067-9b2ec2a7ed8f | yes | 10/10 | 8 | 2 | 13 | connected | No action |
| post | `/posts/tds-meter-aquarium-total-dissolved-solids` | TDS in Aquariums: What Does a TDS Meter Actually Measure? | 9c5b3e34-244e-4f5d-8a7d-c1d553a5efcb | yes | 19/19 | 14 | 5 | 1 | connected | No action |
| post | `/posts/aquarium-algae-types-causes-identification` | Aquarium Algae: Types, Causes, and How to Identify Them | b6a32eaf-5526-469b-a5b2-cb9248dd7bd4 | yes | 8/8 | 6 | 2 | 6 | connected | No action |
| post | `/posts/how-to-cycle-a-shrimp-tank` | How to Cycle a Shrimp Tank Before Adding Shrimp | b712d132-61bb-41e9-bb5d-cec62964eb0f | yes | 4/4 | 3 | 1 | 2 | connected | No action |
| post | `/posts/aquarium-ph-buffering` | Aquarium pH Buffering: Understanding Buffer Capacity and Water Stability | c0fcaf2b-40e5-49ba-9329-6b83959b6df3 | yes | 17/17 | 13 | 4 | 0 | connected | No action |
| post | `/posts/why-does-aquarium-tds-keep-increasing` | Why Does Aquarium TDS Keep Increasing? Caus | c1659463-9644-45b5-a420-ab22c97755a6 | yes | 5/5 | 0 | 5 | 0 | hub-index | No action |
| post | `/posts/aquarium-fish-food-types-and-how-to-use-them` | Aquarium Fish Food: Types and How to Use Them | c707b85c-1d22-4bd3-b9cb-2407dc374ea3 | yes | 9/9 | 8 | 1 | 9 | connected | No action |
| post | `/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners` | 20–30L Nano Aquarium: The Perfect Choice for Beginners? | d07f41f4-58e1-4794-aaa1-2c6873e1b866 | yes | 32/32 | 30 | 2 | 30 | connected | No action |
| post | `/posts/cloudy-aquarium-water` | Cloudy Aquarium Water: Why It Happens and What to Do | d334d8a4-4efc-4c20-b1f7-aa7fffb06ea9 | yes | 3/3 | 0 | 3 | 1 | hub-index | No action |
| post | `/posts/how-often-should-you-change-aquarium-water` | How Often Should You Change Aquarium Water? | d8eebef4-6b25-4895-8e5f-8c6e546305bc | yes | 9/9 | 7 | 2 | 14 | connected | No action |
| post | `/posts/budgeting-for-your-first-aquarium-how-much-is-enough` | Budgeting for Your First Aquarium: How Much Is Enough? | d92ce721-50df-47a6-b88a-ede573a7dc7f | yes | 10/10 | 7 | 3 | 9 | connected | No action |
| post | `/posts/keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide` | Keeping Aquarium Fish: Where to Start? A Complete Beginner’s Guide | ea6c2361-f6a3-4e7b-9782-ff3f8a15cd7a | yes | 20/20 | 17 | 3 | 18 | connected | No action |
| post | `/posts/why-is-my-aquarium-nitrate-always-high` | Why Is My Aquarium Nitrate Always High? Causes and Solutions | eb448f6d-5721-47bc-ad91-ae72eb0f2785 | yes | 5/5 | 1 | 4 | 1 | weak | See §7 |
| post | `/posts/brown-diatoms-in-a-new-aquarium` | Brown Diatoms in a New Aquarium: Why They Appear and What to Do | ed1afb26-c583-4683-abb4-9b38a3064968 | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| post | `/posts/why-do-shrimp-fail-to-molt-successfully` | Why Do Shrimp Fail to Molt Successfully? Causes and What to Check | f6ca0e4d-7e51-44d5-8d84-16413096cf7a | yes | 3/3 | 2 | 1 | 3 | connected | No action |
| post | `/posts/new-tank-syndrome` | New Tank Syndrome: What It Is and How to Get Through It | f73fc39d-a979-4bfd-9bd1-e6bce5856842 | yes | 6/6 | 4 | 2 | 4 | connected | No action |
| post | `/posts/gh-kh-aquarium-water-hardness` | GH and KH in Aquariums: What Is Water Hardness? | f8d9a1bd-648b-4356-8fbd-b1aed1c95496 | yes | 8/8 | 3 | 5 | 3 | connected | No action |
| post | `/posts/why-does-a-planted-aquarium-need-co2` | Why Does a Planted Aquarium Need CO₂? | f98ff70b-ae9c-48d5-b138-355d1639bfd1 | yes | 9/9 | 7 | 2 | 6 | connected | No action |
| post | `/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it` | Black Beard Algae (BBA): Causes and How to Get Rid of It | fb10ea44-d583-4f56-af03-3d7eff0360a1 | yes | 5/5 | 2 | 3 | 3 | connected | No action |
| post | `/posts/what-is-biofilm-and-why-do-shrimp-need-it` | What Is Biofilm and Why Do Shrimp Need It? | fc24b982-08d4-487e-9c78-78d102fff2b1 | yes | 6/6 | 5 | 1 | 5 | connected | No action |
| species | `/species/fantail-goldfish` | Fantail Goldfish | 1z8rQFHeojDMTUo2hXSUxN | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/gasteropelecus-sternicla-hatchetfish` | Hatchetfish | 1z8rQFHeojDMTUo2hXSV4m | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/copperband-butterflyfish` | Copperband Butterflyfish | 1z8rQFHeojDMTUo2hXSVV6 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/koi` | Koi | 1z8rQFHeojDMTUo2hXSViG | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/australian-redclaw-crayfish` | Australian Redclaw Crayfish | 1z8rQFHeojDMTUo2hXSWMZ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pterophyllum-scalare-marble` | Marble Angelfish | 5oQB2MZ7gmZXjdwFqSs3qH | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/oscar` | Oscar | 7kdig6Bk6SZq4GZkXcVXjK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/flamehawkfish` | Flamehawkfish | 7kdig6Bk6SZq4GZkXcVYRS | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/channa-marulioides` | Emperor Snakehead | G6zzfp6s5dlbun6AVzKgoN | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/channa-pulchra` | Rainbow Snakehead | G6zzfp6s5dlbun6AVzKgu5 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/zebrasoma-veliferum` | Sailfin Tang | G6zzfp6s5dlbun6AVzKmc5 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/clarkii-clownfish` | Clarkii Clownfish | G6zzfp6s5dlbun6AVztvbi | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/powder-blue-tang` | Powder Blue Tang | G6zzfp6s5dlbun6AVztvrt | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/raccoon-butterflyfish` | Raccoon Butterflyfish | G6zzfp6s5dlbun6AVztwWo | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/longnose-butterflyfish` | Longnose Butterflyfish | G6zzfp6s5dlbun6AVztwgK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/bicolor-blenny` | Bicolor Blenny | G6zzfp6s5dlbun6AVztxQx | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/pajama-cardinalfish` | Pajama Cardinalfish | G6zzfp6s5dlbun6AVztxmq | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/antennarius-striatus` | Frogfish | Gk33CfLE6ahVd3Ve601V4E | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/polypterus-ornatipinnis` | Ornate Bichir | Gk33CfLE6ahVd3Ve602cco | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/polypterus-delhezi` | Delhezi Bichir | Gk33CfLE6ahVd3Ve602cqq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/polypterus-endlicheri` | Endlicheri Bichir | Gk33CfLE6ahVd3Ve602d2X | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/phractocephalus-hemioliopterus` | Red-tailed Catfish | Gk33CfLE6ahVd3Ve602em7 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pomacanthus-imperator` | Emperor Angelfish | Gk33CfLE6ahVd3Ve602fPs | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/diodon-holocanthus` | Porcupine Puffer | Gk33CfLE6ahVd3Ve602tRs | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/purple-tang` | Purple Tang | Gk33CfLE6ahVd3Ve61PY2c | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/melanurus-wrasse` | Melanurus Wrasse | Gk33CfLE6ahVd3Ve61PZR9 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/flasher-wrasse` | Flasher Wrasse | Gk33CfLE6ahVd3Ve61PZmC | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/snowflake-eel` | Snowflake Eel | Gk33CfLE6ahVd3Ve61PagK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/arc-eye-hawkfish` | Arc-eye Hawkfish | Gk33CfLE6ahVd3Ve61Pb63 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/diamond-watchman-goby` | Diamond Watchman Goby | Gk33CfLE6ahVd3Ve61PbHk | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/black-cap-basslet` | Black Cap Basslet | Gk33CfLE6ahVd3Ve61Pc4r | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/bartlett-s-anthias` | Bartlett's Anthias | Gk33CfLE6ahVd3Ve61PcZG | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/corydoras-sterbai` | Sterbai Corydoras | I9bI8W8ZWcEwyIzM9Ci1Vw | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/amatitlania-nigrofasciata` | Convict Cichlid | I9bI8W8ZWcEwyIzM9Ciih6 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/hemigrammus-bleheri` | Firehead Tetra | I9bI8W8ZWcEwyIzM9Cj9MC | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/sphaerichthys-osphromenoides` | Chocolate Gourami | I9bI8W8ZWcEwyIzM9Cj9WG | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/dario-dario` | Scarlet Badis | I9bI8W8ZWcEwyIzM9Cj9gK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/brachygobius-doriae` | Bumblebee Goby | I9bI8W8ZWcEwyIzM9CjDNI | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pseudepiplatys-annulatus` | Clown Killifish | I9bI8W8ZWcEwyIzM9CjDXM | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/pterois-volitans` | Lionfish | I9bI8W8ZWcEwyIzM9CttMO | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/panaque-nigrolineatus` | Royal Pleco | I9bI8W8ZWcEwyIzM9CuEcq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/peckoltia-compta` | Leopard Frog Pleco | I9bI8W8ZWcEwyIzM9CuG2u | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/parosphromenus-linkei` | Licorice Gourami | I9bI8W8ZWcEwyIzM9CuWy8 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/gnathonemus-petersii` | Elephantnose Fish | I9bI8W8ZWcEwyIzM9CuXNI | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/rocio-octofasciata` | Jack Dempsey | I9bI8W8ZWcEwyIzM9DFXpw | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/betta-imbellis` | Betta Imbellis | I9bI8W8ZWcEwyIzM9DJbjY | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/betta-macrostoma` | Betta Macrostoma | I9bI8W8ZWcEwyIzM9DJbye | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/iriatherina-werneri` | Threadfin Rainbowfish | I9bI8W8ZWcEwyIzM9DJePc | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/elacatinus-oceanops` | Neon Goby | I9bI8W8ZWcEwyIzM9DXMwe | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| species | `/species/ecsenius-stigmatura` | Tailspot Blenny | I9bI8W8ZWcEwyIzM9DXNJI | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/salarias-fasciatus` | Lawnmower Blenny | I9bI8W8ZWcEwyIzM9DXNau | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/halichoeres-chrysus` | Yellow Coris Wrasse | I9bI8W8ZWcEwyIzM9DXNv2 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/sewellia-lineolata` | Hillstream Loach | IlX7xILobrukz7d5JnTgRq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/apistogramma-trifasciata` | Three Stripe Dwarf Cichlid | IlX7xILobrukz7d5JnfjuY | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| species | `/species/synchiropus-splendidus` | Mandarin Fish | IlX7xILobrukz7d5JnfkJq | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/boraras-maculatus` | Pygmy Rasbora | IlX7xILobrukz7d5Jng1HC | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/laetacara-curviceps` | Smiling Cichlid | IlX7xILobrukz7d5Jng1QE | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/paracanthurus-hepatus` | Blue Tang | IlX7xILobrukz7d5JnvaIg | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/cryptocentrus-cinctus` | Yellow Watchman Goby | IlX7xILobrukz7d5Jo2V6E | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/nemateleotris-magnifica` | Firefish Goby | IlX7xILobrukz7d5Jo2VIs | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/centropyge-bispinosa` | Coral Beauty Angelfish | IlX7xILobrukz7d5Jo2X54 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/chrysiptera-cyanea` | Blue Devil Damselfish | IlX7xILobrukz7d5Jo2XHi | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/apistogramma-agassizii` | Agassiz Dwarf Cichlid | J1Tx0fWCuGNPno99A6UR1F | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| species | `/species/pseudocheilinus-hexataenia` | Six Line Wrasse | J1Tx0fWCuGNPno99A6heVR | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/gramma-loreto` | Royal Gramma | J1Tx0fWCuGNPno99A6hesW | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/sundadanio-axelrodi` | Neon Blue Rasbora | J1Tx0fWCuGNPno99A6hq84 | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| species | `/species/nanochromis-parilus` | Congo Dwarf Cichlid | J1Tx0fWCuGNPno99A6hqNS | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/hypancistrus-zebra` | Zebra Pleco | J1Tx0fWCuGNPno99A6hsP7 | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/pseudosphromenus-dayi` | Spiketail Gourami | J1Tx0fWCuGNPno99A6i7Ae | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/malpulutta-kretseri` | Sri Lanka Gourami | J1Tx0fWCuGNPno99A6i7Sb | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/geophagus-altifrons` | Eartheater Cichlid | J1Tx0fWCuGNPno99A6i8Pa | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/biotodoma-cupido` | Cupido Cichlid | J1Tx0fWCuGNPno99A6i8hX | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/carinotetraodon-travancoricus` | Pea Puffer | J1Tx0fWCuGNPno99A79QPg | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/epalzeorhynchos-frenatum` | Rainbow Shark | J1Tx0fWCuGNPno99A79QpK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/botia-almorhae` | Yoyo Loach | J1Tx0fWCuGNPno99A79RMf | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/paracheirodon-simulans` | Green Neon Tetra | J1Tx0fWCuGNPno99A79RmJ | yes | 5/5 | 4 | 1 | 3 | connected | No action |
| species | `/species/cyphotilapia-frontosa` | Frontosa Cichlid | J1Tx0fWCuGNPno99A79S9O | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/synodontis-multipunctatus` | Synodontis Catfish | J1Tx0fWCuGNPno99A79evp | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/macropodus-opercularis` | Paradise Fish | J1Tx0fWCuGNPno99A79fDm | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/crossocheilus-oblongus` | Siamese Algae Eater | J1Tx0fWCuGNPno99A7ACJO | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/ctenochaetus-strigosus` | Kole Tang | J1Tx0fWCuGNPno99A7KH8y | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/green-terror` | Green Terror | PZ8Kai1VvEL468NS2Kni6M | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/dwarf-snakehead` | Dwarf Snakehead | PZ8Kai1VvEL468NS2LLZxZ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/peacock-bass` | Peacock Bass | PZ8Kai1VvEL468NS2LLa6x | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/marine-betta` | Marine Betta | PZ8Kai1VvEL468NS2LLaUQ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/poecilia-sphenops-molly` | Molly | PZ8Kai1VvEL468NS2LLaqK | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/atractosteus-spatula` | Alligator Gar | bXkDxvOEdfzf4NR9Z3ReYR | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/naso-lituratus` | Naso Tang | bXkDxvOEdfzf4NR9Z3S1rN | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/maroon-clownfish` | Maroon Clownfish | bXkDxvOEdfzf4NR9Z4MeU8 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/tomato-clownfish` | Tomato Clownfish | bXkDxvOEdfzf4NR9Z4Mel7 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/queen-angelfish` | Queen Angelfish | bXkDxvOEdfzf4NR9Z4MgqS | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/cleaner-wrasse` | Cleaner Wrasse | bXkDxvOEdfzf4NR9Z4Mh0u | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/longnose-hawkfish` | Longnose Hawkfish | bXkDxvOEdfzf4NR9Z4Mi1c | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/queen-triggerfish` | Queen Triggerfish | bXkDxvOEdfzf4NR9Z4MicC | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/stars-and-stripes-puffer` | Stars and Stripes Puffer | bXkDxvOEdfzf4NR9Z4MjaI | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/corydoras-pygmaeus` | Pygmy Corydoras | ofTl1CTOUWuLwM28PxTCJT | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| species | `/species/trichogaster-chuna` | Honey Gourami | ofTl1CTOUWuLwM28PxTCMJ | yes | 4/4 | 3 | 1 | 2 | connected | No action |
| species | `/species/microdevario-kubotai` | Kubotai Rasbora | ofTl1CTOUWuLwM28PxTCP9 | yes | 4/4 | 3 | 1 | 2 | connected | No action |
| species | `/species/boraras-brigittae` | Chili Rasbora | ofTl1CTOUWuLwM28PxTCRz | yes | 6/6 | 5 | 1 | 4 | connected | No action |
| species | `/species/garra-rufa` | Red Garra | ofTl1CTOUWuLwM28PxTCUp | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/mikrogeophagus-ramirezi` | German Blue Ram | ofTl1CTOUWuLwM28PxTCXf | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/nannostomus-beckfordi` | Golden Pencilfish | ofTl1CTOUWuLwM28PxTCaV | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| species | `/species/hemigrammus-rhodostomus` | Rummynose Tetra | ofTl1CTOUWuLwM28PxTCdL | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| species | `/species/gasteropelecus-sternicla` | Silver Hatchetfish | ofTl1CTOUWuLwM28PxTEQ3 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/betta-smaragdina` | Emerald Betta | ofTl1CTOUWuLwM28PxTESt | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/panaqolus-maccus` | Clown Pleco | ofTl1CTOUWuLwM28PxTEVj | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/tropheus-duboisi` | Dubois’ Tropheus | ofTl1CTOUWuLwM28PxTEYZ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/centropyge-loricula` | Flame Angelfish | ofTl1CTOUWuLwM28PxTEbP | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/amphiprion-percula` | Percula Clownfish | ofTl1CTOUWuLwM28PxTEeF | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/asian-snakehead` | Asian Snakehead | sebdKYryWZgYP2rm3noGMy | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/dwarf-chain-loach` | Dwarf Chain Loach | sebdKYryWZgYP2rm3noGak | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/senegal-bichir` | Senegal Bichir | sebdKYryWZgYP2rm3noGuQ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/bucktooth-parrot` | Bucktooth Parrot | sebdKYryWZgYP2rm3noHTq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pterapogon-kauderni` | Banggai Cardinalfish | sebdKYryWZgYP2rm3noHja | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/siganus-vulpinus` | Foxface Rabbitfish | sebdKYryWZgYP2rm3noI7C | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/carassius-auratus-common` | Common Goldfish | sebdKYryWZgYP2rm3oqsPG | yes | 6/6 | 5 | 1 | 3 | connected | No action |
| species | `/species/oranda-goldfish` | Oranda Goldfish | sebdKYryWZgYP2rm3oqtze | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/ranchu-goldfish` | Ranchu Goldfish | sebdKYryWZgYP2rm3oqu9U | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/dwarf-pencilfish` | Dwarf Pencilfish | sebdKYryWZgYP2rm3oquNG | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| species | `/species/pike-cichlid` | Pike Cichlid | sebdKYryWZgYP2rm3oquiu | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/dwarf-lionfish` | Dwarf Lionfish | sebdKYryWZgYP2rm3oquwg | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/clown-triggerfish` | Clown Triggerfish | sebdKYryWZgYP2rm3oqvOE | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/zebra-moray-eel` | Zebra Moray Eel | sebdKYryWZgYP2rm3oqvc0 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/amphiprion-ocellaris` | Ocellaris Clownfish | species-amphiprion-ocellaris | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| species | `/species/ancistrus-cf-cirrhosus` | Bristlenose Pleco | species-ancistrus-cf-cirrhosus | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/andinoacara-pulcher` | Blue Acara | species-andinoacara-pulcher | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/aphyosemion-australe` | Lyretail Killifish | species-aphyosemion-australe | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/apistogramma-cacatuoides` | Cockatoo Dwarf Cichlid | species-apistogramma-cacatuoides | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/aplocheilus-lineatus` | Golden Wonder Killifish | species-aplocheilus-lineatus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/arapaima-gigas` | Arapaima | species-arapaima-gigas | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/bala-shark` | Bala Shark | species-bala-shark | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/betta-splendens` | Siamese Fighting Fish | species-betta-splendens | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/black-arowana` | Black Arowana | species-black-arowana | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/black-ghost-knifefish` | Black Ghost Knifefish | species-black-ghost-knifefish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/black-moor-goldfish` | Black Moor Goldfish | species-black-moor-goldfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/botia-striata` | Zebra Loach | species-botia-striata | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/carassius-auratus` | Fancy Goldfish | species-carassius-auratus | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/celestichthys-erythromicron` | Emerald Dwarf Rasbora | species-celestichthys-erythromicron | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/chromis-viridis` | Green Chromis | species-chromis-viridis | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/chromobotia-macracanthus` | Clown Loach | species-chromobotia-macracanthus | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/clown-knifefish` | Clown Knifefish | species-clown-knifefish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/corydoras-aeneus` | Bronze Corydoras | species-corydoras-aeneus | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/corydoras-paleatus` | Peppered Corydoras | species-corydoras-paleatus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/corydoras-panda` | Panda Corydoras | species-corydoras-panda | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/corydoras-trilineatus` | Three-Lined Corydoras | species-corydoras-trilineatus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/danio-margaritatus` | Celestial Pearl Danio | species-danio-margaritatus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/danio-rerio` | Zebrafish | species-danio-rerio | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/denison-barb` | Denison Barb | species-denison-barb | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/figure-8-puffer` | Figure-8 Puffer | species-figure-8-puffer | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/freshwater-stingray` | Freshwater Stingray | species-freshwater-stingray | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/giant-danio` | Giant Danio | species-giant-danio | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/gymnocorymbus-ternetzi` | Black Skirt Tetra | species-gymnocorymbus-ternetzi | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/halfbeak` | Halfbeak | species-halfbeak | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/hyphessobrycon-amandae` | Ember Tetra | species-hyphessobrycon-amandae | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/hyphessobrycon-eques` | Serpae Tetra | species-hyphessobrycon-eques | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/hyphessobrycon-herbertaxelrodi` | Black Neon Tetra | species-hyphessobrycon-herbertaxelrodi | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/hyphessobrycon-megalopterus` | Black Phantom Tetra | species-hyphessobrycon-megalopterus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/hyphessobrycon-pulchripinnis` | Lemon Tetra | species-hyphessobrycon-pulchripinnis | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/hypostomus-plecostomus` | Common Pleco | species-hypostomus-plecostomus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/iridescent-shark` | Iridescent Shark | species-iridescent-shark | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/jaguar-cichlid` | Jaguar Cichlid | species-jaguar-cichlid | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/kryptopterus-vitreolus` | Glass Catfish | species-kryptopterus-vitreolus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/labidochromis-caeruleus` | Electric Yellow Cichlid | species-labidochromis-caeruleus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/longnose-gar` | Longnose Gar | species-longnose-gar | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/melanotaenia-boesemani` | Boesemani Rainbowfish | species-melanotaenia-boesemani | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/melanotaenia-praecox` | Dwarf Neon Rainbowfish | species-melanotaenia-praecox | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/midas-cichlid` | Midas Cichlid | species-midas-cichlid | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/mikrogeophagus-altispinosus` | Bolivian Ram | species-mikrogeophagus-altispinosus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/nematobrycon-palmeri` | Emperor Tetra | species-nematobrycon-palmeri | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/orinoco-peacock-bass` | Orinoco Peacock Bass | species-orinoco-peacock-bass | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/osteoglossum-bicirrhosum` | Silver Arowana | species-osteoglossum-bicirrhosum | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/otocinclus-affinis` | Otocinclus Catfish | species-otocinclus-affinis | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pangio-kuhlii` | Kuhli Loach | species-pangio-kuhlii | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/paracheirodon-axelrodi` | Cardinal Tetra | species-paracheirodon-axelrodi | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| species | `/species/paracheirodon-innesi` | Neon Tetra | species-paracheirodon-innesi | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| species | `/species/pelvicachromis-pulcher` | Kribensis | species-pelvicachromis-pulcher | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pethia-conchonius` | Rosy Barb | species-pethia-conchonius | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pethia-padamya` | Odessa Barb | species-pethia-padamya | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/phenacogrammus-interruptus` | Congo Tetra | species-phenacogrammus-interruptus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/pictus-catfish` | Pictus Catfish | species-pictus-catfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/poecilia-reticulata` | Guppy | species-poecilia-reticulata | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/poecilia-sphenops` | Short-finned Molly | species-poecilia-sphenops | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/poecilia-wingei` | Endler's Livebearer | species-poecilia-wingei | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pseudanthias-squamipinnis` | Lyretail Anthias | species-pseudanthias-squamipinnis | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pseudotropheus-zebra` | Zebra Mbuna Cichlid | species-pseudotropheus-zebra | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/pterophyllum-scalare` | Angelfish | species-pterophyllum-scalare | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/puntigrus-tetrazona` | Tiger Barb | species-puntigrus-tetrazona | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/puntius-titteya` | Cherry Barb | species-puntius-titteya | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| species | `/species/pygocentrus-nattereri` | Red-bellied Piranha | species-pygocentrus-nattereri | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/red-bellied-pacu` | Red-Bellied Pacu | species-red-bellied-pacu | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/red-devil-cichlid` | Red Devil Cichlid | species-red-devil-cichlid | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/red-tail-shark` | Red-Tail Shark | species-red-tail-shark | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/ryukin-goldfish` | Ryukin Goldfish | species-ryukin-goldfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/sailfin-pleco` | Sailfin Pleco | species-sailfin-pleco | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/scleropages-formosus` | Asian Arowana | species-scleropages-formosus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/scleropages-jardinii` | Jardini Arowana | species-scleropages-jardinii | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/serrasalmus-rhombeus` | Black Piranha | species-serrasalmus-rhombeus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/severum` | Severum | species-severum | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/spotted-gar` | Spotted Gar | species-spotted-gar | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/spotted-snakehead` | Spotted Snakehead | species-spotted-snakehead | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/symphysodon-aequifasciatus` | Discus | species-symphysodon-aequifasciatus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/telescope-goldfish` | Telescope Goldfish | species-telescope-goldfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/thorichthys-meeki` | Firemouth Cichlid | species-thorichthys-meeki | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/three-barred-peacock-bass` | Three-Barred Peacock Bass | species-three-barred-peacock-bass | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/tiger-shovelnose-catfish` | Tiger Shovelnose Catfish | species-tiger-shovelnose-catfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/tinfoil-barb` | Tinfoil Barb | species-tinfoil-barb | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/trichogaster-lalius` | Dwarf Gourami | species-trichogaster-lalius | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/trichopodus-leerii` | Pearl Gourami | species-trichopodus-leerii | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/trichopodus-trichopterus` | Three-Spot Gourami | species-trichopodus-trichopterus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/trichopsis-pumila` | Sparkling Gourami | species-trichopsis-pumila | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/trigonostigma-espei` | Lambchop Rasbora | species-trigonostigma-espei | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| species | `/species/trigonostigma-heteromorpha` | Harlequin Rasbora | species-trigonostigma-heteromorpha | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/walking-catfish` | Walking Catfish | species-walking-catfish | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/weeks-bichir` | Weeks Bichir | species-weeks-bichir | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/wolf-cichlid` | Wolf Cichlid | species-wolf-cichlid | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/xiphophorus-hellerii` | Swordtail | species-xiphophorus-hellerii | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/xiphophorus-maculatus` | Southern Platy | species-xiphophorus-maculatus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| species | `/species/zebrasoma-flavescens` | Yellow Tang | species-zebrasoma-flavescens | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| plant | `/plants/ludwigia-red` | Ludwigia Red | 1z8rQFHeojDMTUo2hXSWr0 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| plant | `/plants/alternanthera-reineckii-mini` | Alternanthera Reineckii Mini | 1z8rQFHeojDMTUo2hXSWv7 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| plant | `/plants/red-rotala` | Red Rotala | 7kdig6Bk6SZq4GZkXcVaBK | yes | 33/33 | 32 | 1 | 32 | connected | No action |
| plant | `/plants/anubias-nana-petite` | Anubias nana Petite | BruaGKYCGDRQjkiQDnlBjA | yes | 18/18 | 17 | 1 | 13 | connected | No action |
| plant | `/plants/vesicularia-montagnei` | Christmas Moss | I9bI8W8ZWcEwyIzM9Ciitg | yes | 17/17 | 16 | 1 | 13 | connected | No action |
| plant | `/plants/rotala-sp-hra` | Rotala sp. h'ra | I9bI8W8ZWcEwyIzM9Cj9qO | yes | 28/28 | 27 | 1 | 27 | connected | No action |
| plant | `/plants/ludwigia-arcuata` | Ludwigia arcuata | I9bI8W8ZWcEwyIzM9CjA0S | yes | 13/13 | 12 | 1 | 12 | connected | No action |
| plant | `/plants/bacopa-caroliniana` | Bacopa caroliniana | I9bI8W8ZWcEwyIzM9CjAAW | yes | 18/18 | 17 | 1 | 14 | connected | No action |
| plant | `/plants/myriophyllum-aquaticum` | Myriophyllum | I9bI8W8ZWcEwyIzM9CtuPo | yes | 14/14 | 13 | 1 | 13 | connected | No action |
| plant | `/plants/peacock-moss` | Peacock Moss | I9bI8W8ZWcEwyIzM9CuIEm | yes | 16/16 | 15 | 1 | 15 | connected | No action |
| plant | `/plants/sagittaria-platyphylla` | Sagittaria | I9bI8W8ZWcEwyIzM9CuIOq | yes | 9/9 | 8 | 1 | 8 | connected | No action |
| plant | `/plants/limnophila-aromatica` | Rice Paddy Herb | I9bI8W8ZWcEwyIzM9CuYam | yes | 8/8 | 7 | 1 | 7 | connected | No action |
| plant | `/plants/limnobium-laevigatum` | Frogbit | I9bI8W8ZWcEwyIzM9DFYK8 | yes | 13/13 | 12 | 1 | 10 | connected | No action |
| plant | `/plants/lemna-minor` | Duckweed | I9bI8W8ZWcEwyIzM9DXPL6 | yes | 14/14 | 13 | 1 | 11 | connected | No action |
| plant | `/plants/taxiphyllum-alternans` | Taiwan Moss | IlX7xILobrukz7d5Jnflew | yes | 6/6 | 5 | 1 | 5 | connected | No action |
| plant | `/plants/vesicularia-ferriei` | Weeping Moss | IlX7xILobrukz7d5JnfltO | yes | 15/15 | 14 | 1 | 14 | connected | No action |
| plant | `/plants/flame-moss` | Flame Moss | IlX7xILobrukz7d5Jng2hi | yes | 15/15 | 14 | 1 | 11 | connected | No action |
| plant | `/plants/lilaeopsis-brasiliensis` | Lilaeopsis | IlX7xILobrukz7d5Jng4A2 | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/ceratopteris-thalictroides` | Water Sprite | IlX7xILobrukz7d5Jo2xiA | yes | 10/10 | 9 | 1 | 9 | connected | No action |
| plant | `/plants/glossostigma-elatinoides` | Glossostigma | J1Tx0fWCuGNPno99A6Ttdg | yes | 9/9 | 8 | 1 | 8 | connected | No action |
| plant | `/plants/phyllanthus-fluitans` | Red Root Floater | J1Tx0fWCuGNPno99A79SZ2 | yes | 6/6 | 5 | 1 | 5 | connected | No action |
| plant | `/plants/rotala-macrandra` | Rotala Macrandra | J1Tx0fWCuGNPno99A79SjI | yes | 4/4 | 3 | 1 | 3 | connected | No action |
| plant | `/plants/ludwigia-super-red` | Ludwigia Super Red | J1Tx0fWCuGNPno99A79StY | yes | 11/11 | 10 | 1 | 10 | connected | No action |
| plant | `/plants/pistia-stratiotes` | Dwarf Lettuce | J1Tx0fWCuGNPno99A7KJ84 | yes | 12/12 | 11 | 1 | 9 | connected | No action |
| plant | `/plants/salvinia-cucullata` | Salvinia | J1Tx0fWCuGNPno99A7KJKt | yes | 13/13 | 12 | 1 | 12 | connected | No action |
| plant | `/plants/taxiphyllum-barbieri` | Java Moss | J1Tx0fWCuGNPno99A7KvLg | yes | 9/9 | 8 | 1 | 6 | connected | No action |
| plant | `/plants/aegagropila-linnaei` | Marimo Moss Ball | J1Tx0fWCuGNPno99A7KvVw | yes | 10/10 | 9 | 1 | 8 | connected | No action |
| plant | `/plants/staurogyne-repens` | Staurogyne repens | WeSCIjvgoYC0LmYF97LSPP | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/cryptocoryne-beckettii` | Cryptocoryne beckettii | ofTl1CTOUWuLwM28PxTLTD | yes | 9/9 | 8 | 1 | 7 | connected | No action |
| plant | `/plants/hydrocotyle-tripartita` | Hydrocotyle tripartita | ofTl1CTOUWuLwM28PxTLW3 | yes | 6/6 | 5 | 1 | 5 | connected | No action |
| plant | `/plants/pygmy-chain-sword` | Pygmy Chain Sword | ofTl1CTOUWuLwM28PxTLYt | yes | 7/7 | 6 | 1 | 6 | connected | No action |
| plant | `/plants/pogostemon-stellatus` | Pogostemon stellatus | ofTl1CTOUWuLwM28PxTLbj | yes | 9/9 | 8 | 1 | 7 | connected | No action |
| plant | `/plants/rotala-indica` | Rotala indica | ofTl1CTOUWuLwM28PxTLeZ | yes | 8/8 | 7 | 1 | 7 | connected | No action |
| plant | `/plants/anacharis` | Anacharis | ofTl1CTOUWuLwM28PxTLhP | yes | 21/21 | 20 | 1 | 16 | connected | No action |
| plant | `/plants/blyxa-japonica` | Blyxa japonica | ofTl1CTOUWuLwM28PxTLn5 | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/alternanthera-reineckii` | Alternanthera reineckii | plant-alternanthera-reineckii | yes | 11/11 | 10 | 1 | 10 | connected | No action |
| plant | `/plants/amazon-sword` | Amazon Sword | plant-amazon-sword | yes | 12/12 | 11 | 1 | 9 | connected | No action |
| plant | `/plants/ambulia` | Ambulia | plant-ambulia | yes | 15/15 | 14 | 1 | 11 | connected | No action |
| plant | `/plants/anubias-barteri` | Anubias barteri | plant-anubias-barteri | yes | 19/19 | 18 | 1 | 15 | connected | No action |
| plant | `/plants/plant-bolbitis-heudelotii` | Bolbitis Heudelotii | plant-bolbitis-heudelotii | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| plant | `/plants/bucephalandra` | Bucephalandra | plant-bucephalandra | yes | 14/14 | 13 | 1 | 13 | connected | No action |
| plant | `/plants/cabomba-caroliniana` | Cabomba caroliniana | plant-cabomba-caroliniana | yes | 14/14 | 13 | 1 | 11 | connected | No action |
| plant | `/plants/cryptocoryne-balansae` | Cryptocoryne balansae | plant-cryptocoryne-balansae | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/plant-cryptocoryne-parva` | Cryptocoryne Parva | plant-cryptocoryne-parva | yes | 4/4 | 3 | 1 | 0 | connected | No action |
| plant | `/plants/cryptocoryne-wendtii` | Cryptocoryne wendtii | plant-cryptocoryne-wendtii | yes | 4/4 | 3 | 1 | 2 | connected | No action |
| plant | `/plants/dwarf-baby-tears` | Dwarf Baby Tears | plant-dwarf-baby-tears | yes | 6/6 | 5 | 1 | 4 | connected | No action |
| plant | `/plants/dwarf-hairgrass` | Dwarf Hairgrass | plant-dwarf-hairgrass | yes | 11/11 | 10 | 1 | 10 | connected | No action |
| plant | `/plants/dwarf-sagittaria` | Dwarf Sagittaria | plant-dwarf-sagittaria | yes | 9/9 | 8 | 1 | 6 | connected | No action |
| plant | `/plants/hornwort` | Hornwort | plant-hornwort | yes | 14/14 | 13 | 1 | 11 | connected | No action |
| plant | `/plants/java-fern` | Java Fern | plant-java-fern | yes | 13/13 | 12 | 1 | 13 | connected | No action |
| plant | `/plants/plant-java-fern-narrow-leaf` | Java Fern Narrow Leaf | plant-java-fern-narrow-leaf | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| plant | `/plants/plant-java-fern-windelov` | Java Fern Windelov | plant-java-fern-windelov | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| plant | `/plants/ludwigia-repens` | Ludwigia repens | plant-ludwigia-repens | yes | 8/8 | 7 | 1 | 7 | connected | No action |
| plant | `/plants/marsilea-hirsuta` | Marsilea hirsuta | plant-marsilea-hirsuta | yes | 8/8 | 7 | 1 | 7 | connected | No action |
| plant | `/plants/monte-carlo` | Monte Carlo | plant-monte-carlo | yes | 10/10 | 9 | 1 | 9 | connected | No action |
| plant | `/plants/plant-pogostemon-helferi` | Pogostemon Helferi | plant-pogostemon-helferi | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| plant | `/plants/rotala-rotundifolia` | Rotala rotundifolia | plant-rotala-rotundifolia | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/plant-rotala-wallichii` | Rotala Wallichii | plant-rotala-wallichii | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| plant | `/plants/plant-thai-onion-plant` | Thai Onion Plant | plant-thai-onion-plant | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| plant | `/plants/vallisneria-spiralis` | Vallisneria spiralis | plant-vallisneria-spiralis | yes | 15/15 | 14 | 1 | 13 | connected | No action |
| plant | `/plants/water-wisteria` | Water Wisteria | plant-water-wisteria | yes | 12/12 | 11 | 1 | 11 | connected | No action |
| plant | `/plants/scarlet-temple` | Scarlet Temple | sebdKYryWZgYP2rm3oqyay | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/dendronephthya` | Dendronephthya | 1z8rQFHeojDMTUo2hX9Rpx | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/acan-lord` | Acan Lord | 1z8rQFHeojDMTUo2hXSXLR | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/scolymia` | Scolymia | 1z8rQFHeojDMTUo2hXSXOj | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/sinularia-leather` | Sinularia Leather | 1z8rQFHeojDMTUo2hXSXVJ | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/montipora-digitata` | Montipora Digitata | 5oQB2MZ7gmZXjdwFqSrVl7 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/galaxea` | Galaxea | BruaGKYCGDRQjkiQDnlmjC | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/cauliflower-coral` | Cauliflower Coral | BruaGKYCGDRQjkiQDnlmlr | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/bird-s-nest-coral` | Bird’s Nest Coral | BruaGKYCGDRQjkiQDnlmoW | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/honeycomb-brain-coral` | Honeycomb Brain Coral | BruaGKYCGDRQjkiQDnlmrB | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/elegance-coral` | Elegance Coral | BruaGKYCGDRQjkiQDnlmtq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/open-brain-coral` | Open Brain Coral | BruaGKYCGDRQjkiQDnlmwV | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/fungia-coral` | Fungia Coral | Gk33CfLE6ahVd3Ve601Vay | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/briareum-asbestinum` | Green Star Polyps | I9bI8W8ZWcEwyIzM9CjDmS | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/palythoa-spp` | Palythoa | I9bI8W8ZWcEwyIzM9CttlY | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/lobophyllia-spp` | Lobo Coral | I9bI8W8ZWcEwyIzM9Ctty8 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/plerogyra-sinuosa` | Bubble Coral | I9bI8W8ZWcEwyIzM9Ctu8C | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/dendrophyllia-spp` | Dendrophyllia Coral | I9bI8W8ZWcEwyIzM9DJffc | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/euphyllia-glabrescens` | Torch Coral | IlX7xILobrukz7d5JnTHt0 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/discosoma-spp` | Discosoma Mushroom | IlX7xILobrukz7d5JnTgZ4 | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/caulastrea-furcata` | Trumpet Coral | IlX7xILobrukz7d5Jng29O | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/favia-favus` | Favia Brain Coral | IlX7xILobrukz7d5Jng2TG | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/stylophora-pistillata` | Stylophora Coral | IlX7xILobrukz7d5JnvhK2 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/echinophyllia-spp` | Chalice Coral | IlX7xILobrukz7d5Jnvipy | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/pavona-cactusis` | Pavona Coral | IlX7xILobrukz7d5Jo2Xh0 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/rhodactis-spp` | Rhodactis Mushroom | IlX7xILobrukz7d5Jo2rGw | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/euphyllia-divisa` | Frogspawn Coral | J1Tx0fWCuGNPno99A6TtLj | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/xenia-spp` | Xenia Coral | J1Tx0fWCuGNPno99A6TtVz | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/capnella-imbricata` | Kenya Tree Coral | J1Tx0fWCuGNPno99A6UVbu | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/sun-coral` | Sun Coral | PZ8Kai1VvEL468NS2KnjUP | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/tubing-coral` | Tubing Coral | PZ8Kai1VvEL468NS2KnkWY | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/pocillopora` | Pocillopora | PZ8Kai1VvEL468NS2LLdGW | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/alveopora-coral` | Alveopora Coral | bXkDxvOEdfzf4NR9Z3Reey | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/blastomussa` | Blastomussa | coral-blastomussa | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/candy-cane-coral` | Candy Cane Coral | coral-candy-cane-coral | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/duncan-coral` | Duncan Coral | coral-duncan-coral | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/goniopora` | Goniopora | coral-goniopora | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/coral-gorgonian` | Gorgonian | coral-gorgonian | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/hammer-coral` | Hammer Coral | coral-hammer-coral | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/coral-lobophytum-leather` | Lobophytum Leather | coral-lobophytum-leather | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/montipora-capricornis` | Montipora Capricornis | coral-montipora-capricornis | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/coral-porites` | Porites | coral-porites | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/ricordea-mushroom` | Ricordea Mushroom | coral-ricordea-mushroom | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/staghorn-acropora` | Staghorn Acropora | coral-staghorn-acropora | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/coral-table-acropora` | Table Acropora | coral-table-acropora | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/toadstool-leather` | Toadstool Leather | coral-toadstool-leather | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| coral | `/corals/coral-turbinaria` | Turbinaria | coral-turbinaria | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| coral | `/corals/zoanthids` | Zoanthids | coral-zoanthids | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| coral | `/corals/stylophora-pistillata-catspaw` | Cat's Paw Coral | sebdKYryWZgYP2rm3or0mk | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/brittle-star` | Brittle Star | 1z8rQFHeojDMTUo2hXSXkw | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/neocaridina-davidi-cherry` | Cherry Shrimp (Red Trade Form) | 5oQB2MZ7gmZXjdwFqSs4kl | yes | 32/32 | 31 | 1 | 26 | connected | No action |
| invertebrate | `/invertebrates/neritina-natalensis` | Nerite Snail | 5oQB2MZ7gmZXjdwFqSs8fJ | yes | 21/21 | 20 | 1 | 17 | connected | No action |
| invertebrate | `/invertebrates/magnificent-anemone` | Magnificent Anemone | G6zzfp6s5dlbun6AVztyBa | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/chocolate-chip-starfish` | Chocolate Chip Starfish | G6zzfp6s5dlbun6AVztyJC | yes | 3/3 | 2 | 1 | 1 | connected | No action |
| invertebrate | `/invertebrates/fromia-starfish` | Fromia Starfish | G6zzfp6s5dlbun6AVztyQo | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/trochus-snail` | Trochus Snail | Gk33CfLE6ahVd3Ve61Pe08 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/astraea-snail` | Astraea Snail | Gk33CfLE6ahVd3Ve61Pewb | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/hymenocera-picta` | Harlequin Shrimp | I9bI8W8ZWcEwyIzM9CuIo0 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/geosesarma-dennerle` | Vampire Crab | I9bI8W8ZWcEwyIzM9DFZ8S | yes | 25/25 | 24 | 1 | 24 | connected | No action |
| invertebrate | `/invertebrates/tylomelania-spp` | Rabbit Snail | I9bI8W8ZWcEwyIzM9DJhXM | yes | 29/29 | 28 | 1 | 26 | connected | No action |
| invertebrate | `/invertebrates/caridina-cantonensis-taiwan-bee` | Taiwan Bee Shrimp | I9bI8W8ZWcEwyIzM9DXOqu | yes | 15/15 | 14 | 1 | 12 | connected | No action |
| invertebrate | `/invertebrates/caridina-cantonensis-blue-bolt` | Blue Bolt Shrimp | I9bI8W8ZWcEwyIzM9DXP0y | yes | 16/16 | 15 | 1 | 12 | connected | No action |
| invertebrate | `/invertebrates/mithraculus-sculptus` | Emerald Crab | IlX7xILobrukz7d5Jnfm4E | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/nassarius-spp` | Nassarius Snail | IlX7xILobrukz7d5JnfmDG | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/turbo-spp` | Turbo Snail | IlX7xILobrukz7d5JnfmKU | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/paguristes-cadenati` | Scarlet Hermit Crab | IlX7xILobrukz7d5Jng5wE | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/neocaridina-blue-diamond` | Blue Diamond Shrimp | IlX7xILobrukz7d5JngE2Q | yes | 20/20 | 19 | 1 | 13 | connected | No action |
| invertebrate | `/invertebrates/sabellastarte-magnifica` | Feather Duster Worm | IlX7xILobrukz7d5Jo2rTa | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/atya-gabonensis` | Vampire Shrimp | J1Tx0fWCuGNPno99A6UVmA | yes | 23/23 | 22 | 1 | 22 | connected | No action |
| invertebrate | `/invertebrates/caridina-babaulti` | Babaulti Shrimp | J1Tx0fWCuGNPno99A6UVyz | yes | 17/17 | 16 | 1 | 12 | connected | No action |
| invertebrate | `/invertebrates/caridina-blue-tiger` | Blue Tiger Shrimp | J1Tx0fWCuGNPno99A6hj3X | yes | 13/13 | 12 | 1 | 10 | connected | No action |
| invertebrate | `/invertebrates/caridina-snowball` | Snowball Shrimp | J1Tx0fWCuGNPno99A6iAEQ | yes | 11/11 | 10 | 1 | 9 | connected | No action |
| invertebrate | `/invertebrates/neocaridina-golden-back-yellow` | Golden Back Yellow Shrimp | J1Tx0fWCuGNPno99A6iAOg | yes | 18/18 | 17 | 1 | 12 | connected | No action |
| invertebrate | `/invertebrates/procambarus-clarkii-blue` | Blue Crayfish | J1Tx0fWCuGNPno99A79WPX | yes | 28/28 | 27 | 1 | 24 | connected | No action |
| invertebrate | `/invertebrates/caridina-cantonensis-king-kong` | King Kong Shrimp | J1Tx0fWCuGNPno99A7KIaj | yes | 17/17 | 16 | 1 | 14 | connected | No action |
| invertebrate | `/invertebrates/caridina-dennerli` | Sulawesi Cardinal Shrimp | J1Tx0fWCuGNPno99A7KIq7 | yes | 13/13 | 12 | 1 | 11 | connected | No action |
| invertebrate | `/invertebrates/tridacna-maxima` | Tridacna Maxima Clam | J1Tx0fWCuGNPno99A7Ket0 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/caridina-omnipos-sulawesi-cardinal-shrimp` | Caridina omnipos (Sulawesi Cardinal Shrimp) | PZ8Kai1VvEL468NS2LLdvC | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| invertebrate | `/invertebrates/holothuria` | Sea Cucumber | PZ8Kai1VvEL468NS2LLeDy | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/sebae-anemone` | Sebae Anemone | bXkDxvOEdfzf4NR9Z4Mjof | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/pom-pom-crab` | Pom-Pom Crab | bXkDxvOEdfzf4NR9Z4MkUT | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/pencil-urchin` | Pencil Urchin | bXkDxvOEdfzf4NR9Z4MkcJ | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/anentome-helena` | Assassin Snail | invertebrate-anentome-helena | yes | 18/18 | 17 | 1 | 14 | connected | No action |
| invertebrate | `/invertebrates/astropecten-polyacanthus` | Sand-Sifting Starfish | invertebrate-astropecten-polyacanthus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/atyopsis-moluccensis` | Bamboo Shrimp | invertebrate-atyopsis-moluccensis | yes | 15/15 | 14 | 1 | 13 | connected | No action |
| invertebrate | `/invertebrates/caridina-cantonensis` | Crystal Red Shrimp | invertebrate-caridina-cantonensis | yes | 15/15 | 14 | 1 | 10 | connected | No action |
| invertebrate | `/invertebrates/caridina-multidentata` | Amano Shrimp | invertebrate-caridina-multidentata | yes | 21/21 | 20 | 1 | 14 | connected | No action |
| invertebrate | `/invertebrates/entacmaea-quadricolor` | Bubble-Tip Anemone | invertebrate-entacmaea-quadricolor | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/limnopilos-naiyanetri` | Thai Micro Crab | invertebrate-limnopilos-naiyanetri | yes | 19/19 | 18 | 1 | 18 | connected | No action |
| invertebrate | `/invertebrates/lysmata-amboinensis` | Cleaner Shrimp | invertebrate-lysmata-amboinensis | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/lysmata-debelius` | Fire Shrimp | invertebrate-lysmata-debelius | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/lysmata-wurdemanni` | Peppermint Shrimp | invertebrate-lysmata-wurdemanni | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/melanoides-tuberculata` | Malaysian Trumpet Snail | invertebrate-melanoides-tuberculata | yes | 12/12 | 11 | 1 | 9 | connected | No action |
| invertebrate | `/invertebrates/mespilia-globulus` | Tuxedo Urchin | invertebrate-mespilia-globulus | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/neocaridina-davidi` | Red Cherry Shrimp | invertebrate-neocaridina-davidi | yes | 22/22 | 21 | 1 | 16 | connected | No action |
| invertebrate | `/invertebrates/palaemon-paludosus` | Ghost Shrimp | invertebrate-palaemon-paludosus | yes | 24/24 | 23 | 1 | 19 | connected | No action |
| invertebrate | `/invertebrates/perisesarma-bidens` | Red Claw Crab | invertebrate-perisesarma-bidens | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/phymanthus-crucifer` | Rock Flower Anemone | invertebrate-phymanthus-crucifer | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| invertebrate | `/invertebrates/planorbarius-corneus` | Great Ramshorn Snail | invertebrate-planorbarius-corneus | yes | 19/19 | 18 | 1 | 16 | connected | No action |
| invertebrate | `/invertebrates/pomacea-bridgesii` | Mystery Snail | invertebrate-pomacea-bridgesii | yes | 17/17 | 16 | 1 | 14 | connected | No action |
| invertebrate | `/invertebrates/stenopus-hispidus` | Coral Banded Shrimp | invertebrate-stenopus-hispidus | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/vittina-natalensis` | Zebra Nerite Snail | invertebrate-vittina-natalensis | yes | 16/16 | 15 | 1 | 14 | connected | No action |
| invertebrate | `/invertebrates/caridina-dennerli-red-cherry` | Sulawesi Red Cherry Shrimp | sebdKYryWZgYP2rm3or1AM | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/cerith-snail` | Cerith Snail | sebdKYryWZgYP2rm3or1pg | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| invertebrate | `/invertebrates/sexy-anemone-shrimp` | Sexy Anemone Shrimp | sebdKYryWZgYP2rm3or21U | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/planted-led-light` | Planted LED Light | 1z8rQFHeojDMTUo2hXSXqh | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/reef-led-light` | Reef LED Light | 1z8rQFHeojDMTUo2hXSXuo | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/dosing-pump` | Dosing Pump | 1z8rQFHeojDMTUo2hXSYAR | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/calcium-reactor` | Calcium Reactor | 5oQB2MZ7gmZXjdwFqSrZVh | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/refractometer` | Refractometer | 5oQB2MZ7gmZXjdwFqSra6F | yes | 22/22 | 21 | 1 | 20 | connected | No action |
| equipment | `/equipment/aquarium-thermometer` | Aquarium Thermometer | I9bI8W8ZWcEwyIzM9CjFgi | yes | 8/8 | 6 | 2 | 6 | connected | No action |
| equipment | `/equipment/media-reactor` | Media Reactor | I9bI8W8ZWcEwyIzM9DXs4W | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/gravel-vacuum` | Gravel Vacuum | IlX7xILobrukz7d5JnTI3q | yes | 4/4 | 3 | 1 | 0 | connected | No action |
| equipment | `/equipment/dechlorinator` | Dechlorinator | IlX7xILobrukz7d5JnTkGU | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| equipment | `/equipment/wave-maker` | Wave Maker | IlX7xILobrukz7d5JnfmX8 | yes | 76/76 | 75 | 1 | 75 | connected | No action |
| equipment | `/equipment/activated-carbon` | Activated Carbon | IlX7xILobrukz7d5Jnfmla | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/par-meter` | PAR Meter | IlX7xILobrukz7d5JnvlZm | yes | 19/19 | 18 | 1 | 17 | connected | No action |
| equipment | `/equipment/aquarium-soil-substrate` | Aquarium Soil Substrate | IlX7xILobrukz7d5JnvloE | yes | 89/89 | 88 | 1 | 87 | connected | No action |
| equipment | `/equipment/automatic-water-change-system` | Automatic Water Change System | IlX7xILobrukz7d5Jo2s7K | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/digital-ph-meter` | Digital pH Meter | J1Tx0fWCuGNPno99A6Ttnw | yes | 7/7 | 6 | 1 | 6 | connected | No action |
| equipment | `/equipment/tds-meter` | TDS Meter | J1Tx0fWCuGNPno99A6UXsx | yes | 9/9 | 8 | 1 | 8 | connected | No action |
| equipment | `/equipment/return-pump` | Return Pump | J1Tx0fWCuGNPno99A6hjas | yes | 69/69 | 68 | 1 | 68 | connected | No action |
| equipment | `/equipment/aquarium-chiller` | Aquarium Chiller | J1Tx0fWCuGNPno99A6hjl8 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/filter-floss` | Filter Floss | J1Tx0fWCuGNPno99A6hwkO | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/aquarium-cooling-fan` | Aquarium Cooling Fan | J1Tx0fWCuGNPno99A6hwxD | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/auto-top-off-system` | Auto Top-Off System | J1Tx0fWCuGNPno99A79h5B | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/uv-sterilizer` | UV Sterilizer | J1Tx0fWCuGNPno99A7Kfv7 | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/digital-heater` | Digital Heater | PZ8Kai1VvEL468NS2LLeg8 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/aquasoil-substrate` | Aquasoil Substrate | PZ8Kai1VvEL468NS2LLfrf | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/equip-co2-diffuser` | CO2 Diffuser | equip-co2-diffuser | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/equip-co2-drop-checker` | CO2 Drop Checker | equip-co2-drop-checker | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| equipment | `/equipment/equip-t5-fluorescent-light` | T5 Fluorescent Light | equip-t5-fluorescent-light | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/air-pump` | Air Pump | equipment-air-pump | yes | 62/62 | 61 | 1 | 59 | connected | No action |
| equipment | `/equipment/canister-filter` | Canister Filter | equipment-canister-filter | yes | 66/66 | 65 | 1 | 64 | connected | No action |
| equipment | `/equipment/circulation-pump-powerhead` | Circulation Pump (Powerhead) | equipment-circulation-pump-powerhead | yes | 57/57 | 56 | 1 | 56 | connected | No action |
| equipment | `/equipment/co-regulator-kit` | CO₂ Regulator Kit | equipment-co-regulator-kit | yes | 44/44 | 43 | 1 | 43 | connected | No action |
| equipment | `/equipment/hang-on-back-filter` | Hang-On-Back Filter | equipment-hang-on-back-filter | yes | 92/92 | 91 | 1 | 90 | connected | No action |
| equipment | `/equipment/internal-filter` | Internal Filter | equipment-internal-filter | yes | 85/85 | 84 | 1 | 83 | connected | No action |
| equipment | `/equipment/led-aquarium-light` | LED Aquarium Light | equipment-led-aquarium-light | yes | 52/52 | 51 | 1 | 50 | connected | No action |
| equipment | `/equipment/master-test-kit` | Master Test Kit | equipment-master-test-kit | yes | 13/13 | 10 | 3 | 8 | connected | No action |
| equipment | `/equipment/sponge-filter` | Sponge Filter | equipment-sponge-filter | yes | 73/73 | 72 | 1 | 71 | connected | No action |
| equipment | `/equipment/submersible-heater` | Submersible Heater | equipment-submersible-heater | yes | 38/38 | 37 | 1 | 36 | connected | No action |
| equipment | `/equipment/protein-skimmer` | Protein Skimmer | ofTl1CTOUWuLwM28PxTUcx | yes | 58/58 | 57 | 1 | 57 | connected | No action |
| equipment | `/equipment/automatic-fish-feeder` | Automatic Fish Feeder | ofTl1CTOUWuLwM28PxTUfn | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/ro-di-water-filter` | RO/DI Water Filter | ofTl1CTOUWuLwM28PxTUid | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/air-stone` | Air Stone | ofTl1CTOUWuLwM28PxTUlT | yes | 4/4 | 3 | 1 | 1 | connected | No action |
| equipment | `/equipment/aquarium-gravel` | Aquarium Gravel | ofTl1CTOUWuLwM28PxTUoJ | yes | 65/65 | 64 | 1 | 63 | connected | No action |
| equipment | `/equipment/co-cylinder` | CO₂ Cylinder | ofTl1CTOUWuLwM28PxTUr9 | yes | 39/39 | 38 | 1 | 38 | connected | No action |
| equipment | `/equipment/water-test-strips` | Water Test Strips | ofTl1CTOUWuLwM28PxTUtz | yes | 7/7 | 6 | 1 | 5 | connected | No action |
| equipment | `/equipment/flake-fish-food` | Flake Fish Food | ofTl1CTOUWuLwM28PxTUwp | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| equipment | `/equipment/algae-scraper` | Algae Scraper | sebdKYryWZgYP2rm3or3AK | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| problem | `/problems/fin-rot` | Fin Rot | BruaGKYCGDRQjkiQDnlsx5 | yes | 87/87 | 86 | 1 | 83 | connected | No action |
| problem | `/problems/old-tank-syndrome` | Old Tank Syndrome | BruaGKYCGDRQjkiQDnlszk | yes | 105/105 | 104 | 1 | 103 | connected | No action |
| problem | `/problems/hair-algae` | Hair Algae | BruaGKYCGDRQjkiQDnlt2P | yes | 35/35 | 34 | 1 | 31 | connected | No action |
| problem | `/problems/staghorn-algae` | Staghorn Algae | BruaGKYCGDRQjkiQDnlt54 | yes | 28/28 | 27 | 1 | 26 | connected | No action |
| problem | `/problems/plant-nutrient-deficiency` | Plant Nutrient Deficiency | BruaGKYCGDRQjkiQDnlt7j | yes | 19/19 | 18 | 1 | 16 | connected | No action |
| problem | `/problems/dropsy` | Dropsy | BruaGKYCGDRQjkiQDnltAO | yes | 73/73 | 72 | 1 | 70 | connected | No action |
| problem | `/problems/temperature-shock` | Temperature Shock | BruaGKYCGDRQjkiQDnltD3 | yes | 81/81 | 80 | 1 | 80 | connected | No action |
| problem | `/problems/filter-crash` | Filter Crash | BruaGKYCGDRQjkiQDnltFi | yes | 76/76 | 75 | 1 | 73 | connected | No action |
| problem | `/problems/columnaris-cotton-mouth` | Columnaris (Cotton Mouth) | I9bI8W8ZWcEwyIzM9DFYjI | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/planaria-infestation` | Planaria Infestation | I9bI8W8ZWcEwyIzM9DFYtM | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/black-beard-algae` | Black Beard Algae (BBA) | I9bI8W8ZWcEwyIzM9DNIu8 | yes | 29/29 | 27 | 2 | 26 | connected | No action |
| problem | `/problems/velvet-disease-oodinium` | Velvet Disease (Oodinium) | IlX7xILobrukz7d5JnvacY | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/fish-lice-argulus` | Fish Lice (Argulus) | IlX7xILobrukz7d5Jo2qVy | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/dinoflagellates` | Dinoflagellates | IlX7xILobrukz7d5Jo2qgo | yes | 2/2 | 1 | 1 | 1 | weak | See §7 |
| problem | `/problems/hole-in-the-head-disease` | Hole in the Head Disease | IlX7xILobrukz7d5Jo2wxC | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/saprolegnia-water-mold` | Saprolegnia (Water Mold) | IlX7xILobrukz7d5Jo2xIs | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/hydra-infestation` | Hydra Infestation | J1Tx0fWCuGNPno99A79Tvf | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/ich-white-spot-disease` | Ich (White Spot Disease) | J1Tx0fWCuGNPno99A7AE36 | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/swim-bladder-disease` | Swim Bladder Disease | J1Tx0fWCuGNPno99A7AEDM | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/flukes-gill-skin-parasites` | Flukes (Gill and Skin Parasites) | J1Tx0fWCuGNPno99A7KJcq | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/anchor-worm-lernaea` | Anchor Worm (Lernaea) | J1Tx0fWCuGNPno99A7KJpf | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/pop-eye-exophthalmia` | Pop Eye (Exophthalmia) | J1Tx0fWCuGNPno99A7KutT | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/problem-aiptasia-infestation` | Aiptasia Infestation | problem-aiptasia-infestation | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/brown-diatom-algae` | Brown Diatom Algae | problem-brown-diatom-algae | yes | 15/15 | 14 | 1 | 12 | connected | No action |
| problem | `/problems/problem-brown-jelly-disease` | Brown Jelly Disease | problem-brown-jelly-disease | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/cloudy-water` | Cloudy Water | problem-cloudy-water | yes | 89/89 | 87 | 2 | 84 | connected | No action |
| problem | `/problems/problem-coral-bleaching` | Coral Bleaching | problem-coral-bleaching | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/cyanobacteria` | Cyanobacteria (Blue-Green Slime) | problem-cyanobacteria | yes | 79/79 | 78 | 1 | 75 | connected | No action |
| problem | `/problems/fish-gasping-surface` | Fish Gasping at Surface | problem-fish-gasping-surface | yes | 80/80 | 78 | 2 | 76 | connected | No action |
| problem | `/problems/fish-hiding` | Fish Hiding or Chronic Stress | problem-fish-hiding | yes | 63/63 | 62 | 1 | 59 | connected | No action |
| problem | `/problems/green-water` | Green Water Algae Bloom | problem-green-water | yes | 26/26 | 25 | 1 | 23 | connected | No action |
| problem | `/problems/problem-heater-stuck-off` | Heater Stuck Off | problem-heater-stuck-off | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| problem | `/problems/problem-heater-stuck-on` | Heater Stuck On | problem-heater-stuck-on | yes | 3/3 | 2 | 1 | 2 | connected | No action |
| problem | `/problems/high-ammonia` | High Ammonia Poisoning | problem-high-ammonia | yes | 73/73 | 70 | 3 | 69 | connected | No action |
| problem | `/problems/problem-high-nitrate` | High Nitrate | problem-high-nitrate | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| problem | `/problems/problem-high-nitrite` | High Nitrite | problem-high-nitrite | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| problem | `/problems/low-filter-flow` | Low Filter Flow | problem-low-filter-flow | yes | 70/70 | 69 | 1 | 68 | connected | No action |
| problem | `/problems/problem-ph-crash` | pH Crash | problem-ph-crash | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| problem | `/problems/problem-ph-drift` | pH Drift | problem-ph-drift | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/plant-leaves-melting` | Plant Leaves Melting | problem-plant-leaves-melting | yes | 24/24 | 23 | 1 | 22 | connected | No action |
| problem | `/problems/problem-rapid-tissue-necrosis-rtn` | Rapid Tissue Necrosis (RTN) | problem-rapid-tissue-necrosis-rtn | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/problem-slow-tissue-necrosis-stn` | Slow Tissue Necrosis (STN) | problem-slow-tissue-necrosis-stn | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| problem | `/problems/white-spot-disease` | White Spot Disease (Ich) | problem-white-spot-disease | yes | 61/61 | 60 | 1 | 60 | connected | No action |
| inspiration | `/inspiration/small-iwagumi-nano` | Small Iwagumi Nano | BruaGKYCGDRQjkiQDnm04r | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/amazon-biotope` | Amazon Biotope | BruaGKYCGDRQjkiQDnm07W | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/reef-nano` | Reef Nano | BruaGKYCGDRQjkiQDnm0AB | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| inspiration | `/inspiration/mountain-valley-scape` | Mountain Valley Scape | BruaGKYCGDRQjkiQDnm0Cq | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/planted-community-aquarium` | Planted Community Aquarium | BruaGKYCGDRQjkiQDnm0FV | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/classic-iwagumi` | Classic Iwagumi | inspiration-classic-iwagumi | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/dutch-planted-tank` | Dutch Planted Tank | inspiration-dutch-planted-tank | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| inspiration | `/inspiration/jungle-biotope` | Jungle Biotope | inspiration-jungle-biotope | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| inspiration | `/inspiration/low-tech-nature-aquarium` | Low-Tech Nature Aquarium | inspiration-low-tech-nature-aquarium | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| inspiration | `/inspiration/nano-paludarium` | Nano Paludarium | inspiration-nano-paludarium | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| learning-path | `/learn/beginner-s-first-freshwater-aquarium` | Beginner's First Freshwater Aquarium | BruaGKYCGDRQjkiQDp4GQt | yes | 4/4 | 3 | 1 | 0 | connected | No action |
| learning-path | `/learn/understanding-and-managing-the-nitrogen-cycle` | Understanding & Managing the Nitrogen Cycle | BruaGKYCGDRQjkiQDp4Ggr | yes | 4/4 | 3 | 1 | 0 | connected | No action |
| learning-path | `/learn/planted-tank-essentials` | Planted Tank Essentials | ofTl1CTOUWuLwM28Pz5VVv | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| learning-path | `/learn/marine-and-reef-fundamentals` | Marine & Reef Fundamentals | ofTl1CTOUWuLwM28Pz5Vmx | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| collection | `/collections/beginner-freshwater` | Beginner freshwater aquarium | — | no | 2/2 | 0 | 2 | 0 | hub-index | No action |
| collection | `/collections/nano-aquarium` | Nano aquarium | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| collection | `/collections/low-tech-planted` | Low-tech planted aquarium | — | no | 3/2 | 0 | 2 | 0 | hub-index | No action |
| collection | `/collections/shrimp-aquarium` | Shrimp aquarium | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| collection | `/collections/beginner-reef` | Beginner reef aquarium | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| collection | `/collections/soft-coral` | Soft coral aquarium | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| collection | `/collections/nano-marine` | Nano marine aquarium | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| collection | `/collections/beginner-invertebrates` | Beginner invertebrates | — | no | 1/1 | 0 | 1 | 0 | hub-index | No action |
| category | `/category/aquascaping` | Aquascaping | 06f4da7e-5b59-45d2-aff9-c561b846471d | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquarium-equipment` | Aquarium Equipment | 11eae50e-c05f-4339-af78-a4b18d8f18b2 | yes | 3/3 | 1 | 1 | 1 | weak | See §7 |
| category | `/category/beginner-guides` | Beginner Guides | 224462f1-e900-43fb-8030-33541b47fa29 | yes | 15/15 | 14 | 1 | 14 | connected | No action |
| category | `/category/aquarium-chemicals` | Aquarium Chemicals | 2929ae1d-d184-4087-8dbc-a1fc3d09801f | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/photography-and-video` | Photography & Video | 2983936b-6d0d-410b-909b-e4ec339ef955 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/social-media` | Social Media | 2aee315d-45d7-4581-b3da-ab1cdde003d0 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/native-vietnamese-fish` | Native Vietnamese Fish | 3ad0ed51-9dbc-4cc6-8946-d626183c4b31 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquarium-care` | Aquarium Care | 3bca2388-04b5-49b6-b647-599059d4952c | yes | 5/5 | 1 | 1 | 1 | weak | See §7 |
| category | `/category/freshwater` | Freshwater | 4a749b8e-1d9d-4050-b7d1-d3d444e129f8 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/diseases-and-treatment` | Diseases & Treatment | 4e829c84-ab18-4df9-ac3b-3a1ccc358f9e | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/history-and-culture` | History & Culture | 5668c3a9-0d16-419b-8505-7051c376ccb1 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquascape-styles` | Aquascape Styles | 5de59db0-6858-4d47-9418-583b9342c573 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/community` | Community | 6c3e0c8b-e072-4c02-a05b-87e4144d2aa6 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/world-aquascaping` | World Aquascaping | 70c5d462-3713-494e-b833-397acc7b7944 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/maintenance` | Maintenance | 784ffcdd-7185-400b-9878-af473fbdcf62 | yes | 7/7 | 3 | 1 | 3 | connected | No action |
| category | `/category/diy-and-projects` | DIY & Projects | 8d5799ca-95ef-4ddd-b2bd-9f8e00286a5e | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/terrarium-and-paludarium` | Terrarium & Paludarium | 952e6b88-a2fd-4b90-8ca4-76fa08b874b3 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/equipment` | Equipment | 95d9222d-8bc1-4198-b948-f703bb726cbb | yes | 3/3 | 1 | 1 | 1 | weak | See §7 |
| category | `/category/advanced-aquarium` | Advanced Aquarium | 9dd38795-6dda-46dd-a08f-25b23235d4d9 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/semi-aquatic-reptiles` | Semi-Aquatic Reptiles | 9f59e3f7-1830-4bd5-82af-f28d72b0b0cd | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquarium-lifestyle` | Aquarium Lifestyle | afa8e91d-00ac-4118-9739-bc6a7f90e062 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/corals-and-reef` | Corals & Reef | b84c1342-d148-4687-bef8-a5e9df5730b1 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/learning-center` | Learning Center | b9a10610-6cae-4e35-af39-1f60bd29ce97 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/marketplace-and-community` | Marketplace & Community | bbc8ccf8-3636-479b-957a-231256ce1b96 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/marine-fish-and-invertebrates` | Marine Fish & Invertebrates | bfa706b9-7ade-4513-99ba-873a09685e6f | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/freshwater-fish` | Freshwater Fish | c1e20b59-00a4-48c7-8dd7-d628700bd72a | yes | 4/4 | 1 | 1 | 1 | weak | See §7 |
| category | `/category/saltwater-and-reef` | Saltwater & Reef | c2634bcc-68d9-4d58-a5bd-8b61b28b97a2 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/equipment-reviews` | Equipment Reviews | c7ce39ec-4eae-4217-a880-3134cc5e8908 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/species-guides` | Species Guides | d61f0747-87c2-4be2-8edf-6b5c2055805f | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/tips-and-tricks` | Tips & Tricks | d6fbac55-c5be-4eea-962e-0577bf1230c8 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquatic-plants` | Aquatic Plants | dc529acc-07c8-451a-aa3e-374533b6da57 | yes | 9/9 | 6 | 1 | 6 | connected | No action |
| category | `/category/unique-creatures` | Unique Creatures | e087a913-0a63-4656-bc66-d4dafe8c1c6f | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/aquarium` | Aquarium | e25f2958-5af0-4e76-a93a-39611708736f | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/science-and-research` | Science & Research | e7529dab-6251-4b53-8f1f-f0c7f2b97ff3 | yes | 10/10 | 6 | 1 | 6 | connected | No action |
| category | `/category/pest-and-problems` | Pest & Problems | f126ee8c-e524-4c79-bd5b-04edfe86055a | yes | 13/13 | 9 | 1 | 9 | connected | No action |
| category | `/category/nature-ecosystems` | Nature Ecosystems | f51b3bab-9750-4feb-9a6b-d6b1e2c5f1ee | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/reviews` | Reviews | f89650c7-9ce0-41c2-acd2-8388bbc4a2a9 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/diy-aquarium` | DIY Aquarium | fae943fa-ead3-446e-8a9b-2493e32ddfc9 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| category | `/category/shrimp` | Shrimp | fc86ef90-9c82-4162-a320-52b0c004479e | yes | 8/8 | 5 | 1 | 6 | connected | No action |
| category | `/category/outdoor-ponds-and-fishing` | Outdoor Ponds & Fishing | ff0d9dc4-e28e-446d-9c7b-6dec1b6b0ce2 | no | 0/0 | 0 | 0 | 0 | not-indexable: noindex empty category | Excluded |
| tool | `/tools/aquarium-calculator` | Aquarium Calculator | — | yes | 7/7 | 5 | 1 | 0 | connected | No action |
| tool | `/tools/aquarium-volume` | Aquarium Volume Calculator | — | yes | 11/11 | 9 | 2 | 0 | connected | No action |
| tool | `/tools/co2` | CO₂ Calculator | — | yes | 73/73 | 70 | 2 | 1 | connected | No action |
| tool | `/tools/compatibility-checker` | Compatibility Checker | — | yes | 324/324 | 323 | 1 | 0 | connected | No action |
| tool | `/tools/diagnostic` | Problem Diagnostic | — | yes | 2/2 | 0 | 2 | 0 | hub-index | No action |
| tool | `/tools/dosing` | Dosing Calculator | — | yes | 67/67 | 66 | 1 | 3 | connected | No action |
| tool | `/tools/lighting` | Lighting Calculator | — | yes | 119/119 | 113 | 3 | 5 | connected | No action |
| tool | `/tools/pump-flow` | Pump Flow Calculator | — | yes | 54/54 | 50 | 2 | 1 | connected | No action |
| tool | `/tools/salt-mixing` | Salt Mixing Calculator | — | yes | 50/50 | 49 | 1 | 1 | connected | No action |
| tool | `/tools/stocking` | Stocking Calculator | — | yes | 282/282 | 278 | 2 | 1 | connected | No action |
| tool | `/tools/water-change` | Water Change Calculator | — | yes | 19/19 | 16 | 3 | 11 | connected | No action |
| tool | `/setup-planner` | Setup Planner | — | yes | 6/5 | 2 | 2 | 0 | connected | No action |
| tool | `/problems/diagnose` | Diagnose My Problem | — | yes | 6/4 | 1 | 3 | 0 | weak | See §7 |
| hub | `/hubs/water-parameters` | water parameters | — | yes | 389/389 | 388 | 1 | 0 | connected | No action |
| hub | `/hubs/planted-tank` | planted tank | — | yes | 74/74 | 72 | 2 | 0 | connected | No action |
| hub | `/hubs/aquarium-problems` | aquarium problems | — | yes | 52/52 | 50 | 2 | 0 | connected | No action |
| hub | `/hubs/aquarium-equipment` | aquarium equipment | — | yes | 51/51 | 49 | 2 | 0 | connected | No action |
| style | `/styles/iwagumi` | iwagumi | — | yes | 3/3 | 2 | 1 | 0 | connected | No action |
| style | `/styles/dutch` | dutch | — | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| style | `/styles/nature-aquarium` | nature aquarium | — | yes | 4/4 | 3 | 1 | 0 | connected | No action |
| style | `/styles/jungle` | jungle | — | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| style | `/styles/biotope` | biotope | — | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| style | `/styles/walstad` | walstad | — | yes | 1/1 | 0 | 1 | 0 | hub-index | No action |
| style | `/styles/reef` | reef | — | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |
| style | `/styles/paludarium` | paludarium | — | yes | 2/2 | 1 | 1 | 0 | weak | See §7 |

</details>

---

**Final status: PASS** — complete read-only audit of 566 indexable resources across 14 families; 0 true orphans, 90 weakly connected, 255 hub/index discoverable, 31 excluded. No Sanity/source changes or deployment.
