# AQUAMIND — SEO FINAL VERIFICATION: LEARN
## Pre-Remediation Check for R-T2 (sitemap) and R-T8 (server-rendered hubs)

**Status:** PASS — READ-ONLY VERIFICATION COMPLETE
**Date:** 2026-11-15
**Environment:** local production build `next start` on `http://localhost:3106`, build `bff3584` (= deployed commit)
**Data:** Sanity `zeohjejw/production`, read-only; local `sitemap.xml`
**Changes made:** none (no source, Sanity, sitemap, metadata, deploy, commit, push)

---

## 0. Premise correction (important)

The request describes "4 remaining `/learn/<slug>` URLs besides `/learn/beginner-s-first-freshwater-aquarium`" (i.e. 5 detail URLs). The dataset does **not** contain 5.

| Source | Result |
|---|---|
| Sanity `*[_type == "collection"]` | **4 documents** (`tmp/verify-learn-collections.out.txt`) |
| `_type == "learn"` documents | **0** (this is the sitemap bug) |
| `/learn` page cards | **4** links |
| Live sitemap `/learn*` URLs | **1** (`/learn` only) |

Therefore the Learn URL set is **5 total = 1 hub + 4 detail paths**. This verification covers all 5. The 3 detail URLs not previously checked are the nitrogen-cycle, planted-tank and marine paths.

---

## 1. SPEC-00 — All Learn routes

### 1.1 Result table (local, build `bff3584`)

| URL | Status | Title | Meta description | Canonical | Robots |
|---|---:|---|---|---|---|
| `/learn` | 200 | `Learning Paths — AquaMind \| AquaMind Blog` | Structured step-by-step learning paths for freshwater, planted and marine aquariums — from the nitrogen cycle to a thriving reef. | `https://www.aquamind.life/learn` | `index, follow` |
| `/learn/beginner-s-first-freshwater-aquarium` | 200 | `Beginner's First Freshwater Aquarium — Learning Path \| AquaMind Blog` | Follow this path from zero to a healthy first tank: choosing your setup, picking fish, and keeping the water safe. | self | `index, follow` |
| `/learn/understanding-and-managing-the-nitrogen-cycle` | 200 | `Understanding & Managing the Nitrogen Cycle — Learning Path \| AquaMind Blog` | Master the most important concept in aquariums: how the nitrogen cycle works, how to cycle a tank, and how to keep it stable. | self | `index, follow` |
| `/learn/planted-tank-essentials` | 200 | `Planted Tank Essentials — Learning Path \| AquaMind Blog` | Set up a lush planted aquarium: lighting, fertilization and CO₂ tuned to your tank volume. | self | `index, follow` |
| `/learn/marine-and-reef-fundamentals` | 200 | `Marine & Reef Fundamentals — Learning Path \| AquaMind Blog` | The essentials for starting saltwater: mixing salt, water flow and lighting for a healthy reef. | self | `index, follow` |

- H1 on each page equals the path title (hub H1 = `Learn step by step`); exactly **one** H1 per page.
- Title lengths 41–75 chars; meta descriptions 90–129 chars, **all unique**.
- Canonicals are absolute, https, `www`, and match the requested slug exactly. No trailing slash, no query string.
- No `noindex`. No `x-robots-tag` (local).

### 1.2 Content volume (raw HTML vs rendered DOM)

| URL | Initial `<main>` (HTML) | Server content in response | DOM after JS | Steps | Step links (all 200) |
|---|---:|---:|---:|---:|---:|
| `/learn` | 1 word (`Loading...`) | 151 words | 149 words | 4 path cards | 4/4 |
| `/learn/beginner-s-first-freshwater-aquarium` | 1 word (`Loading...`) | 202 words | 201 words | 4 | 4/4 |
| `/learn/understanding-and-managing-the-nitrogen-cycle` | 1 word (`Loading...`) | 166 words | 165 words | 3 | 3/3 |
| `/learn/planted-tank-essentials` | 1 word (`Loading...`) | 164 words | 163 words | 4 | 4/4 |
| `/learn/marine-and-reef-fundamentals` | 1 word (`Loading...`) | 190 words | 189 words | 4 | 4/4 |

Whole-body word counts (including navigation, footer and the streamed content): 271 / 325 / 291 / 286 / 313. The earlier Phase 01 figure "`/learn` = 271 words" was the **whole-body** count, not the main-content count.

### 1.3 Is the content server-rendered?

**Yes — fully.** This is the key correction to the Phase 01 assumption.

- The 4 detail pages are **statically prerendered at build**: `.next/server/app/learn/<slug>.html` exists for each (45,912–48,123 bytes), plus `.rsc` payloads.
- The full page content (H1, description, level, `N of M steps complete`, "Progress is saved on this device only.", every step title and every step link) is present in the **raw HTTP response**.
- It is not inside `<main>` initially. `<main>` contains only the app-level loading skeleton from `app/loading.tsx` (`sr-only` text "Loading..."). The real markup is emitted in a hidden streamed segment (`<div hidden id="S:0">`) and moved into `<main>` by Next's inline script.
- DOM word counts match the streamed segment within 1–2 words (difference = the sr-only "Loading..." text that leaves the DOM after the swap). **No prose is added by JavaScript.**

Practical consequence:

| Consumer | What it sees |
|---|---|
| Browser with JS | Full page after the swap (≈150–200 ms local) |
| Crawler parsing the whole document (Googlebot) | Full content, in the hidden segment |
| Extractor scoped to `<main>` / text-only, no JS | Loading skeleton (1 word) |
| `view-source` | Skeleton in `<main>`, content later in the document |

This pattern comes from `app/loading.tsx` and applies **app-wide**, not only to Learn (verified on `/species`, `/posts`, article pages — all show a 1-word skeleton inside `<main>`). It is not a Learn-specific defect.

### 1.4 Structure consistency and content value

| Aspect | Finding |
|---|---|
| Template | Identical across the 4 detail pages: hero image → topic label → H1 → level badge + "N steps" → one-sentence description → checklist → "Browse all learning paths" |
| Steps per path | 3–4, each linking to a real article or tool (15/15 return 200) |
| Unique prose | One description sentence (90–125 chars) per page; no per-step summaries, no explainer body, no FAQ, no author/date |
| Estimated time | Only the Marine path has values (`30 min`, `10 min`, `5 min`, `5 min`); the other three paths have `estimatedTime: null` |
| Overlap | `beginner` step 2 and `planted` step 1 both link `/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step`; `beginner` step 1 and `marine` step 1 both link the same beginner guide |
| Value verdict | Good as a curriculum/navigation surface; weak as a standalone search landing page (~165–200 words of unique text, no original explanation) |

---

## 2. SPEC-01 — Browser rendering

Method: Playwright Chromium (1366×900), `networkidle` + 600 ms, main-content `innerText` compared with the server-streamed segment. Raw JSON: `tmp/verify-learn-final-v2.json`, `tmp/verify-learn-final-v3.json`.

### 2.1 Raw vs DOM

| URL | Raw `<main>` | Raw content (streamed) | DOM `<main>` | Delta (DOM − streamed) |
|---|---:|---:|---:|---:|
| `/learn` | 1 | 151 | 149 | −2 |
| `beginner-s-first-freshwater-aquarium` | 1 | 202 | 201 | −1 |
| `understanding-and-managing-the-nitrogen-cycle` | 1 | 166 | 165 | −1 |
| `planted-tank-essentials` | 1 | 164 | 163 | −1 |
| `marine-and-reef-fundamentals` | 1 | 190 | 189 | −1 |

### 2.2 What JavaScript actually does

| Item | In raw HTML | Added/changed by JS |
|---|---|---|
| H1, topic, level, description | Yes (streamed) | — |
| "0 of N steps complete" | Yes (with React text-node comments) | Recounts after user action |
| "Progress is saved on this device only." | Yes | Replaced by "Path complete — well done!" at 100% |
| Step titles + links | Yes (streamed) | — |
| Progress bar width | `0%` inline style | Animates as steps are completed |
| Reset button | No | Appears only when ≥1 step is checked |
| Checkbox state | All unchecked | Restored from `localStorage` key `aquamind_learn_<slug>` |
| Console errors | — | 0 on all 5 pages |

**Conclusion:** hydration adds no content and no new text. It (a) relocates the streamed segment into `<main>`, and (b) adds state/interaction (checkbox toggling, reset button, progress restore). The page is not "JS-rendered content"; it is "server-rendered content behind a loading boundary".

### 2.3 Rendered DOM checks

- 1 `<h1>` per page, matching the Sanity title.
- Detail pages: `<ol>` with 3 or 4 `<li>`, one `aria-label="Mark \"…\" complete"` button per step.
- Hub: 4 `/learn/<slug>` cards, no orphan card.
- Images: hero image per detail page with `alt` = path title (hub has none).
- No console errors, no hydration mismatch warnings.

---

## 3. SPEC-02 — Sitemap consistency

| Learn URL | In sitemap | HTTP | Canonical | Notes |
|---|---|---:|---|---|
| `/learn` | **Yes** | 200 | self | Present (priority 0.6, weekly) |
| `/learn/beginner-s-first-freshwater-aquarium` | **No** | 200 | self | Live, indexed-eligible, linked from hub |
| `/learn/understanding-and-managing-the-nitrogen-cycle` | **No** | 200 | self | Same |
| `/learn/planted-tank-essentials` | **No** | 200 | self | Same |
| `/learn/marine-and-reef-fundamentals` | **No** | 200 | self | Same |

- Local sitemap: **575 URLs**, 0 duplicates, 0 query strings, exactly **1** Learn URL.
- All 4 missing URLs are reachable from `/learn` (4 links in raw HTML) and return 200 with correct self-canonicals, so they are **discoverable but not submitted**.
- Root cause is unchanged and code-level: `app/sitemap.ts:118` queries `_type == "learn"`; the documents are `_type == "collection"` (4 docs). `tests/sitemap.test.ts:56` mocks the learn query result, so the bug is invisible to CI.
- No sitemap edit was made.

---

## 4. Priority conclusions

### R-T2 — Add 4 `/learn/<slug>` URLs to the sitemap

**Keep P1. Low risk, high certainty, do first in Phase 02.**

| Factor | Assessment |
|---|---|
| Correctness | All 4 URLs are 200, canonical self, unique titles/descriptions, single H1 |
| Discovery value | They are linked from `/learn` but absent from the sitemap — submission is a one-line code fix (`_type == "collection"`) |
| Risk | Very low; no URL changes, no redirects |
| Side effect | Exposes 4 moderately thin pages to crawl; acceptable because they are already linked and indexable |
| Test | Sitemap contains the 4 URLs; each returns 200; `lastmod` uses a real date, not generation time |

### R-T8 — "Server-render hub content"

**Re-scope and downgrade from P2 to P2-low / verify-first. The original premise is partly wrong.**

| Finding | Consequence |
|---|---|
| Learn content is already fully server-rendered (in the HTML response) | Rewriting the pages for "SSR" is unnecessary |
| The initial `<main>` is a 1-word skeleton from `app/loading.tsx` | The real risk is the loading boundary, app-wide, not Learn content |
| Googlebot executes JS and the content is in the same response | Indexation risk is lower than Phase 01 assumed |
| Non-JS extractors, `view-source` readers and simple parsers see only "Loading..." | Residual risk for secondary crawlers/tools; also a UX flash on slow connections |

Recommended action order for R-T8:

1. **Do not touch the Learn content for word count or "SSR".**
2. Run GSC URL Inspection on `/learn` and one detail path. If Google reports the rendered page correctly, close R-T8 as "no action".
3. If rendering/crawl issues appear, the fix is to remove or scope the app-level `loading.tsx` boundary for static content routes (or give those routes their own non-suspending shell), not to rewrite pages.
4. Consider the same check for `/wiki`, whose directory is genuinely client-only (intro text is in HTML, but "All (430)" counts/categories are not) — that one is a different, still-open case.

### Net effect on Phase 02 sequencing

1. R-T2 (sitemap `collection`) — P1, first.
2. R-T1 (404 status) — P1, unchanged.
3. R-T4 (pagination) — P1, unchanged.
4. R-T8 — verify-first, likely no code change.

---

## 5. Not verifiable in this environment

| Item | Why | Data needed |
|---|---|---|
| Google's actual rendered view and index status of the 4 URLs | Requires Search Console | URL Inspection for `/learn` + the 4 paths |
| Whether the 4 URLs sit in "Discovered" / "Crawled – not indexed" | Coverage export has no URL lists | Page-indexing export with URL column |
| Vercel edge output vs local `next start` | Local build only; no production diff run for Learn | `curl` diff prod vs local, or Vercel logs |
| Crawl-budget impact of the loading boundary | Needs server logs / crawl stats | GSC Crawl stats |
| Whether these paths were previously published under other slugs | Needs URL history | GSC URL Inspection history / server logs |

Not verifiable ≠ blocked: every SPEC completed with direct evidence.

---

## 6. Evidence index

| Artifact | Content |
|---|---|
| `tmp/verify-learn-collections.out.txt` | 4 `collection` docs, slugs, steps, levels, descriptions |
| `tmp/verify-learn-final-v3.json` | Per-URL status, title, description, canonical, robots, H1, skeleton detection, streamed-segment words, link statuses |
| `tmp/verify-learn-final-v2.json` | Raw vs DOM comparison, DOM structure, console errors |
| `tmp/verify-learn-final-v2.out.txt` | Compact run output |
| `tmp/verify-learn-summary.out.txt` | Metadata lengths, descriptions, step-link map |
| `tmp/verify-stream-pattern.cjs` | Skeleton/stream pattern spot-check on `/wiki`, `/species`, `/posts`, article page |
| `tmp/core-impl-worktree/.next/server/app/learn/*.html` | Prerendered HTML files (45,912–48,123 bytes) proving build-time rendering |
| `tmp/core-impl-worktree/app/loading.tsx` | Skeleton source (`min-h-[80vh]`, `sr-only` "Loading...") |
| `tmp/core-impl-worktree/app/sitemap.ts:118` | `_type == "learn"` query (R-T2 root cause) |
| `tmp/core-impl-worktree/app/learn/[slug]/page.tsx:44-53` | Metadata: title, description, canonical |

---

## 7. Read-only proof

- No file under `app/`, `lib/`, `sanity/`, `public/`, `tests/` was touched.
- No Sanity write; all queries unauthenticated-read or read-token only.
- No sitemap, robots, metadata or redirect edit.
- No deployment, commit, push or branch change.
- Audit checkout `tmp/core-impl-worktree` remains at `bff3584` with a clean working tree.
- Only new artifacts: this report, scratch scripts/outputs under `tmp/`, plus the checkpoint/current-state entries requested.

*Verification complete. No remediation implemented.*
