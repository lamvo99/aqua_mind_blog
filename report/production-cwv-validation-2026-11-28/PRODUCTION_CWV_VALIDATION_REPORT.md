# Production Core Web Vitals Validation — 2026-11-28

**Production URL:** `https://www.aquamind.life`
**CWV release:** merge `5ab4e66` (includes `5d7ea8f`), deployment `8118068102`
**Final main at report time:** `7febefb` (deployment `8120699130`, no runtime change after CWV)
**Status:** **partial — footer CLS fixed; residual font-swap CLS and mobile LCP/TBT concerns; no field data**

---

## 1. Method

- Tool: Lighthouse `12.8.2` via ephemeral `npx` (no project dependency), system Chrome, headless.
- Production URLs only (`https://www.aquamind.life`), not Preview.
- Mobile: Lighthouse default mobile form factor with simulated throttling.
- Desktop: `--preset=desktop`.
- Runs:
  - Mobile: **5 runs per route** (first batch 2, follow-up 3), median reported.
  - Desktop: **2 runs per route**, median reported.
- Each run recorded: Performance score, LCP, CLS, TBT (lab proxy, not INP), FCP, Speed Index, TTI, transfer size, requests, LCP element, CLS shifted elements.
- Raw evidence: `evidence/prod-{route}-{mode}-r{n}.json`, `evidence/summary.json`, `evidence/summary.csv`.
- Machine load was not controlled (several runs back-to-back); mobile TBT/LCP variance is material and called out below.

---

## 2. Results — medians

### Mobile

| Route | Score | LCP (ms) | CLS | TBT (ms) | LCP element |
|---|---:|---:|---:|---:|---|
| Home | 71 | 2,568 | 0 | 960 | H1 gradient text |
| Post (TDS) | 58 | 3,927 | 0 (2/5 runs: **0.145**) | 1,179 | Hero image |
| Category | 61 | 4,110 | 0 | 1,021 | First card image |
| Search | 67 | 2,941 | 0 | 1,688 | Cookie-consent paragraph |
| Tool | 72 | 2,322 | 0 | 1,406 | Intro paragraph |
| Posts listing | 43 | 5,363 | 0 | 1,969 | First card image |

### Desktop

| Route | Score | LCP (ms) | CLS | TBT (ms) | LCP element |
|---|---:|---:|---:|---:|---|
| Home | 94 | 864 | 0 | 58.5 | H1 gradient text |
| Post (TDS) | 88.5 | 1,292 | 0 | 196 | Hero image |
| Category | 96.5 | 1,042 | 0 | 112.5 | First card image |
| Search | 92 | 780.5 | 0 | 97 | Cookie-consent paragraph |
| Tool | 96 | 614.5 | 0 | 147.5 | Intro paragraph |
| Posts listing | 79 | 1,636 | 0 | 252.5 | First card image |

Search runs loaded results (`/api/search` present in every run). Raw: `evidence/summary.csv`.

---

## 3. CLS findings

### Footer shift — fixed

No run reports the footer as a shifted element. The `min-h-[calc(100vh-4rem)]` main shell is effective on short and long pages and on search with asynchronously loaded results. Production DOM confirms:

```html
<main id="main-content" class="flex-1 min-h-[calc(100vh-4rem)]">
```

### Residual: post body font-swap (2 of 5 mobile runs)

Two runs (`prod-post-mobile-r1.json`, `r5`) measured **CLS 0.145**. Lighthouse attributes the shift to **“Web font loaded”** for two `next/font` files, and the shifted node is the article excerpt:

```text
main#main-content > article > div.max-w-5xl > p.text-lg
```

Exact shift value is identical in both runs (`0.1448159594507047`), so this is a font-swap race, not random measurement noise. It is unrelated to the Sanity `<img>` change and not the footer.

**Proposed narrow follow-up (needs design approval):**
1. Remove the unused `Playfair_Display` import/preload (the `--font-playfair` variable is not used anywhere), reducing competing font requests.
2. Evaluate `Inter({ display: "optional" })` or a tuned fallback/metrics override for the article font. This can eliminate the swap at the cost of showing the fallback font on slow first loads.

No font/cookie-consent change was made in this release.

---

## 4. LCP findings

- **Search** LCP is the **cookie-consent paragraph** on mobile and desktop. Search content is fine; the consent UI is the largest paint. Compact/deferred consent remains a product/legal decision (unchanged).
- **Post/category/posts** LCP elements are Sanity images served directly from `cdn.sanity.io` (no `/_next/image`), with correct responsive descriptors. Hero requests return 200; no 402.
- Mobile LCP exceeds 2.5 s on home (borderline), post, category, search and posts; tool passes. Desktop LCP is good on every route.
- Mobile TBT is high and variable (`/posts` 1,969 ms median; search 1,688 ms). This is a lab proxy, **not INP**, and the runs were executed back-to-back on a loaded workstation; treat mobile TBT as directional only.

---

## 5. Comparison with the previous local baseline

| Route | Local mobile after CWV fix (2026-11-26) | Production mobile median (2026-11-28) |
|---|---:|---:|
| Home | 2,574 ms | 2,568 ms |
| Post | 3,058 ms | 3,927 ms |
| Category | 3,287 ms | 4,110 ms |
| Search | 2,429 ms | 2,941 ms |
| Tool | 2,281 ms | 2,322 ms |
| Posts | 3,337 ms | 5,363 ms |

Desktop production is at or better than the previous local desktop numbers on most routes. Mobile production is slower on post/category/search/posts; possible contributors are production network/CDN latency, heavier production data (more cards/images), and uncontrolled machine load. This is a **lab-only** comparison.

---

## 6. Field data

**Not available.** 
- PageSpeed Insights API returned `Quota exceeded ... Queries per day` for the unkeyed project.
- No CrUX API key, Search Console API credentials, or Vercel Speed Insights access is configured in this environment.
- No field LCP/INP/CLS values are claimed. A 28-day observation window after this release is needed before field data is meaningful.

---

## 7. Conclusion

- **Footer CLS fix:** effective (0 footer shifts in all runs; CLS 0 on 11/12 route–mode medians).
- **Residual CLS:** intermittent post body font swap (0.145 in 2/5 mobile runs); narrow follow-up proposed, not implemented.
- **Images:** production uses direct Sanity CDN; 0 Sanity requests through `/_next/image`; 0 × 402; responsive descriptors verified.
- **Mobile performance:** LCP/TBT still exceed “good” thresholds in lab on most routes; desktop is healthy.
- **Overall:** **partial pass** — the targeted layout-shift fix shipped and works; broader mobile LCP/TBT and font/consent residuals need separate work.

---

## 8. Evidence

- `evidence/prod-*.json` — 24 mobile + 12 desktop Lighthouse runs (42 files total including retries)
- `evidence/summary.json`, `evidence/summary.csv`
- `evidence/` deployment metadata is in `report/production-release-2026-11-28/evidence/`
