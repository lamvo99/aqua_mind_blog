# Production Release — Sanity CDN images + CWV + SEO monitoring

**Date:** 2026-11-28
**Final `origin/main`:** `7febefb79865ab9a6e3d8de76e732a143fc11ec4`
**Production alias:** `https://www.aquamind.life`
**Overall status:** **released and healthy; CWV validation partial (residual font CLS / mobile LCP); field CWV unavailable**

---

## 1. Release summary

| Stage | Change | Merge SHA | Method | Production deployment | State |
|---|---|---|---|---|---|
| A | Sanity CDN image fix | `ace3fbba13d77b2c03f406f861ae469b7192eebb` | fast-forward from `2af845c` | `8117638157` | success |
| B | Core Web Vitals main min-height | `5ab4e6644619a8f46c95553cb3123b549d7125b2` | merge of `feat/core-web-vitals-2026-11-26` | `8118068102` | success |
| C | SEO regression monitoring | `7febefb79865ab9a6e3d8de76e732a143fc11ec4` | merge of `feat/seo-regression-monitoring-2026-11-26` | `8120699130` | success |

Deployment-specific URLs:

- A: `https://aqua-mind-blog-or0frmsum-xing-zhuang-s-projects.vercel.app`
- B: `https://aqua-mind-blog-m2gdjyutz-xing-zhuang-s-projects.vercel.app`
- C: `https://aqua-mind-blog-63i2kfb8z-xing-zhuang-s-projects.vercel.app`

All pushes were normal (no force). Vercel production deployments were created by the existing Git integration; no deployment configuration was changed.

---

## 2. Stage A — image smoke test (production)

Measured in the authenticated browser on `https://www.aquamind.life` after deployment `8117638157`:

| Route | Sanity `<img>` tags | Sanity requests | Status | 402 | Sanity via `/_next/image` | Console errors |
|---|---:|---:|---|---:|---:|---|
| TDS post | 6 | 2–4 | 200 | **0** | **0** | 0 |
| `/posts` | 18 | 1–9 | 200 | **0** | **0** | 0 |
| `/species` | 217 | 1–6 | 200 | **0** | **0** | 0 |
| `/category/aquarium-care` | 2 | 1 | 200 | **0** | **0** | 0 |
| `/` | 18 | 1 | 200 | **0** | **0** | 0 |

- TDS hero loaded in the DOM (`complete`, natural width 1000) and served from `cdn.sanity.io`; no broken images observed.
- A representative responsive candidate (`320w`) returned an image whose natural width was exactly 320.
- Local `/logo-3d.png` still uses `/_next/image` and returned 200/304.
- No image request returned 402; no Sanity request used `/_next/image`.
- Lazy images below the first viewport were present with direct Sanity URLs but not fetched in the headless viewport; this is expected lazy-loading behavior.

---

## 3. Stage B — production CWV validation

Full report: `report/production-cwv-validation-2026-11-28/PRODUCTION_CWV_VALIDATION_REPORT.md`.

- CWV commit `5d7ea8f` was **not** in production after Stage A; it was merged and deployed in Stage B.
- Production DOM confirms `<main id="main-content" class="flex-1 min-h-[calc(100vh-4rem)]">`.
- Lighthouse `12.8.2`, production, mobile (5 runs/route) and desktop (2 runs/route), medians:

| Route | Mobile score / LCP / CLS / TBT | Desktop score / LCP / CLS / TBT |
|---|---|---|
| Home | 71 / 2,568 ms / 0 / 960 ms | 94 / 864 ms / 0 / 58.5 ms |
| Post (TDS) | 58 / 3,927 ms / 0 (2/5 runs 0.145) / 1,179 ms | 88.5 / 1,292 ms / 0 / 196 ms |
| Category | 61 / 4,110 ms / 0 / 1,021 ms | 96.5 / 1,042 ms / 0 / 112.5 ms |
| Search | 67 / 2,941 ms / 0 / 1,688 ms | 92 / 780.5 ms / 0 / 97 ms |
| Tool | 72 / 2,322 ms / 0 / 1,406 ms | 96 / 614.5 ms / 0 / 147.5 ms |
| Posts listing | 43 / 5,363 ms / 0 / 1,969 ms | 79 / 1,636 ms / 0 / 252.5 ms |

**Findings**

- **Footer CLS fixed:** no footer shifts in any run; CLS 0 on every route/mode median.
- **Residual post CLS 0.145 (2 of 5 mobile runs):** Lighthouse cause = **“Web font loaded”**, shifted node = article excerpt `p.text-lg`. It is a font-swap race, unrelated to the image change or footer. Proposed narrow follow-up (not implemented): remove unused Playfair Display, then evaluate `display: "optional"` / tuned fallback metrics with design approval.
- **Search LCP** remains the cookie-consent paragraph (`p.text-sm`); CLS 0 and search results loaded (`/api/search` present). Compact/deferred consent remains product/legal work.
- **Mobile LCP** exceeds 2.5 s on home (borderline), post, category, search and posts; tool passes. Desktop LCP is good on all routes.
- **TBT** is lab-only, **not INP**; mobile values were high and variable because runs were executed back-to-back on a loaded workstation.
- **Field data:** not available. PageSpeed Insights unkeyed quota was exhausted; no CrUX key / Search Console API / Vercel Speed Insights access is configured. A 28-day window is needed after release.

**Conclusion:** **partial pass** — the targeted footer layout-shift fix shipped and works; mobile LCP/TBT, the post font-swap CLS, and the consent LCP remain follow-ups.

---

## 4. Stage C — SEO regression monitoring

Full report: `report/seo-regression-monitoring-production-2026-11-28/SEO_REGRESSION_MONITORING_PRODUCTION_REPORT.md`.

- Merged `84cf278` + `4a966d2` (LF policy) + `414e289` (Windows scan timeout) into `7febefb`.
- `npm run seo:check`: **44/44 pass**.
- `tsc` 0, lint 0, production build 0.
- Full suite: **678 passed / 5 failed (683)** — same 5 baseline failures plus the `tests/search.test.ts` import error.
- GitHub Actions run **https://github.com/lamvo99/aqua_mind_blog/actions/runs/46078253898**:
  - `fast` job: **success**.
  - `production-smoke` job: **skipped** (runs only on schedule/workflow_dispatch).
- Local production smoke against `https://www.aquamind.life`: **84 checks / 0 failures**; sitemap **589 URLs**; 96/96 internal-link targets passed; unknown URL 404 + noindex; search/filtered noindex; W1 301s and P1 308s correct.
- Workflow triggers: push to `main`, pull_request, daily `03:17 UTC` schedule, `workflow_dispatch`.
- The scheduled/manual production-smoke job has not been observed yet; `workflow_dispatch` was not triggered because this environment has no GitHub auth token. The equivalent script ran locally and passed.

Compatibility fixes required for the monitor on Windows:

- `.gitattributes` forces LF for `scripts/seo/*.mjs` and the SEO test (CRLF caused a Vitest transform error).
- The static source scan allows 15 s (previously hit the 5 s default on this workstation).

No unrelated SEO monitor scope was added.

---

## 5. Safety and repository state

- **No force-push, reset, clean, stash-pop, history rewrite, or destructive Git command.**
- Root checkout (pre-existing dirty tree) was not touched; local root `main` remains at `48148ac` and was never checked out for the release.
- Unrelated worktrees untouched:
  - `tmp/core-impl-worktree`: **74 entries**, unchanged.
  - `tmp/core-web-vitals-worktree`: **0**.
  - `tmp/sanity-image-worktree`: **0**.
  - `tmp/seo-monitoring-worktree`: **0** (work committed on its feature branch).
  - `tmp/wave1-release-worktree`: **0**.
  - Release worktree `tmp/prod-release-2026-11-28`: **0**.
- No Sanity content/schema writes; no environment-variable, Vercel protection/billing, cookie-consent, or legal-copy changes.
- No new dependencies; Lighthouse was run ephemerally via `npx`.

---

## 6. Production health

| Check | Result |
|---|---|
| `https://www.aquamind.life/` | 200 |
| `https://www.aquamind.life/sitemap.xml` | 200 |
| TDS hero Sanity URL | 200 |
| Sanity image 402 responses | 0 |
| Sanity via `/_next/image` | 0 |
| Main CWV class | present |
| SEO production smoke | 84/84 pass |
| CI fast job | success |

---

## 7. Remaining issues / next steps

1. **Post font-swap CLS** (0.145 in 2/5 mobile runs): remove unused Playfair, evaluate `display: "optional"` / fallback metrics; needs design approval.
2. **Mobile LCP/TBT** (especially `/posts`, category, post, search): profile JS/listing weight and image candidate sizes; TBT is not INP.
3. **Search LCP** = cookie-consent paragraph: compact/deferred consent requires product/legal approval.
4. **Field CWV**: enable CrUX/Search Console or Vercel Speed Insights and review after 28 days.
5. **SEO scheduled smoke**: confirm the first `03:17 UTC` scheduled run and its artifact; optionally run `workflow_dispatch` from GitHub.
6. Optional cleanup: pre-size the two local logo assets or mark only them `unoptimized` if Image Optimization quota remains constrained.
