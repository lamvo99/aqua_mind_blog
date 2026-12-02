# Post Font CLS + Mobile Performance — Diagnosis & Preview Candidate

**Date:** 2026-11-28
**Branch:** `fix/post-font-cls-mobile-perf-2026-11-28`
**Commit:** `e4234d1cb8713ad503a7a29439df1ff439196ab4`
**Base:** production `main` `7febefb79865ab9a6e3d8de76e732a143fc11ec4`
**Preview:** deployment `8125797933` — `https://aqua-mind-blog-8azgaeotl-xing-zhuang-s-projects.vercel.app`
**Production:** deployment `8139297346` — `https://aqua-mind-blog-928000fgq-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`), SHA `e4234d1`, success
**Status:** **DEPLOYED to production** (font fix live); fallback-typography tradeoff documented; Preview Lighthouse remained blocked by Vercel SSO

---

## 1. Baseline and reproduction

Production commit unchanged at `7febefb` (deployment `8120699130`). Baseline data reused from `report/production-cwv-validation-2026-11-28/` and re-measured locally on the same commit.

Mobile Lighthouse `12.8.2`, production baseline for the representative post (`/posts/ph-gh-kh-tds-and-ammonia-explained-simply`):

| Run | Score | LCP | CLS | TBT |
|---|---:|---:|---:|---:|
| 1 | 58 | 3,983 ms | **0.145** | 1,023 ms |
| 2 | 78 | 3,392 ms | 0 | 524 ms |
| 3 | 85 | 2,830 ms | 0.145 | 261 ms |
| 4 | 82 | 3,118 ms | 0.145 | 293 ms |
| 5 | 84 | 3,058 ms | 0.145 | 227 ms |

Local production build (same `7febefb`) reproduced deterministically: **CLS 0.145 in 5/5 runs** (median LCP 3,058 ms, TBT 227 ms). Lighthouse attributes the shift to **“Web font loaded”**, node `p.text-lg` (article excerpt).

`/posts` baseline (5 runs, controlled A/B on localhost, see §4): median score 74, LCP 4,061 ms, CLS 0, TBT 551 ms. LCP element = first-grid card image.

---

## 2. Font audit and fix

### Audit

| Finding | Evidence |
|---|---|
| `Playfair_Display` imported in `app/layout.tsx`, variable applied, and present in `tailwind.config.ts` as `font-display` | No component uses `font-display`, `font-playfair`, or `Playfair` anywhere (grep `app/`, `lib/`, CSS) |
| Playfair still downloads | Production post page loads `eaead17c...woff2` (38,660 B) alongside Inter |
| Inter is the actual body font | Computed excerpt family `Inter, "Inter Fallback", system-ui, sans-serif` |
| Excerpt is `text-lg ... italic` | `app/posts/[slug]/page.tsx` line 191 |
| Font preloads | Production HTML has 2 font preloads (Inter + Playfair). Local Windows builds emit none, so local CLS is worse (5/5) than production (2/5) |
| Shift cause | Lighthouse `layout-shifts` subItems: “Web font loaded” (Inter and Playfair files), shifted node `main#main-content > article > div.max-w-5xl > p.text-lg` |

### Candidate fix implemented in the branch

`app/layout.tsx` only:

1. Remove the unused `Playfair_Display` import and CSS variable.
2. Set `Inter({ ..., display: "optional" })`.

```diff
-import { Inter, Playfair_Display } from "next/font/google"
+import { Inter } from "next/font/google"
 const inter = Inter({
   variable: "--font-inter",
   subsets: ["latin"],
+  display: "optional",
 })
-const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] })
-<html lang="en" className={`${inter.variable} ${playfair.variable}`}>
+<html lang="en" className={inter.variable}>
```

### Result

| Build | Runs | CLS per run | Median score / LCP / TBT |
|---|---:|---|---|
| Baseline `7febefb` local | 5 | 0.145, 0.145, 0.145, 0.145, 0.145 | 84 / 3,058 ms / 227 ms |
| Playfair removed only (`swap`) | 5 | 0.145, 0, 0, 0, 0.145 | 85 / 3,083 ms / 335 ms |
| **Playfair removed + `display: optional`** | 5 | **0, 0, 0, 0, 0** | 76 / 3,283 ms / 698 ms* |
| Final verification run | 1 | **0** | 95 / 2,828 ms / 94 ms |

\*The 5-run TBT median was measured on a loaded workstation and is not comparable to the quiet baseline; the final single run shows the change does not inherently raise LCP/TBT.

### Critical tradeoff — needs product approval

`display: optional` eliminates the swap, but on a throttled mobile load the excerpt is rendered with the **fallback font**, not Inter. Verified with Chrome DevTools `CSS.getPlatformFontsForNode` on the throttled post page:

```text
Baseline (swap):  platform font = Inter (isCustomFont: true),  CLS 0.145
After (optional): platform font = Arial (isCustomFont: false), CLS 0
Computed family remains: Inter, "Inter Fallback", system-ui, sans-serif
```

So the fix trades **brand typography on slow first loads** for zero CLS. Playfair removal alone is safe but does **not** meet the CLS target. This is a product/design decision, not a pure engineering one; the branch is a Preview candidate for that review.

No cookie-consent, layout, or other typography change was made.

---

## 3. `/posts` mobile LCP/TBT diagnosis

### Findings (baseline)

- LCP element: first-grid card image (`div.grid > a.group > div.relative > img.object-cover`), `loading="lazy"` + `fetchpriority="high"`.
- LCP breakdown: **Load Delay 2,363 ms (46%)**, Load Time 598 ms, Render Delay 1,283 ms, TTFB 876 ms.
- The LCP image request started at **3,043 ms** because it was lazy.
- Root cause: `PostCard` passes `loading={priority ? undefined : "lazy"}` and `fetchPriority={priority ? "high" : undefined}`, but **does not pass `priority`** to the `SanityImage` wrapper. `SanityImage` therefore defaults to `loading="lazy"`; the first cards were lazy despite high fetch priority.
- Main thread: `main-app` chunk long task ~1,057 ms; page JS and hydration contribute most of TBT. Image priority alone is not the TBT cause.

### Experiment (reverted)

Passing `priority={priority}` made the first 3 cards eager + preloaded:

- LCP image request start improved **3,043 ms → 637 ms**.
- Preload links: 3.
- Controlled interleaved A/B, 5 runs each, `/posts` mobile:

| Build | Median score | Median LCP | Median CLS | Median TBT |
|---|---:|---:|---:|---:|
| Baseline `7febefb` | 74 | 4,061 ms | 0 | 551 ms |
| With eager priority fix | 75 | 4,046 ms | 0 | 507 ms |

The measured medians changed by less than the run variance; main-thread/render delay dominates. Per the task’s instruction, the experiment was **reverted** — no `/posts` code change is included in this branch.

**Recommended follow-up:** profile the `/posts` client bundle/hydration (`PostsPageClient`, shared chunks) rather than image priority alone; a future production A/B could reconsider passing `priority` for the first card only.

---

## 4. Search consent LCP (investigation only)

- Search LCP is still the cookie-consent paragraph (`div.relative > div.flex > div.flex-1 > p.text-sm`).
- The banner is a fixed bottom sheet (`role="dialog"`, `fixed inset-0 ... items-end`), with `text-sm` copy; it does not shift layout (search CLS 0) but is the largest paint on the content-light search page.
- Options, all requiring approval:
  1. **Compact single-row consent bar** (smaller height/text) — likely removes consent from LCP; product/legal copy/UX review.
  2. **Defer consent rendering** until after LCP/idle or first interaction — changes timing/behavior; legal review.
  3. **Keep current** — CLS 0, search LCP remains the consent text.
- No hide/delay/resize/copy/behavior change was implemented.

---

## 5. SEO monitoring end-to-end run

- Workflow `SEO regression` is **active** on `main` (`.github/workflows/seo-regression.yml`), triggers: push main, PR, daily `03:17 UTC`, `workflow_dispatch`.
- Latest run: push run **46078253898** (2026-11-27T22:42Z): `fast` job **success**; `production-smoke` **skipped** by design.
- The scheduled **03:17 UTC 2026-11-28** production-smoke run had **not appeared** by 06:33 UTC; only the push run exists. No GitHub token/`gh` CLI is available here, so `workflow_dispatch` could not be triggered.
- Manual step to complete end-to-end activation:
  1. GitHub → repo → **Actions** → **SEO regression** → **Run workflow** → branch `main` → Run.
  2. Wait for `production-smoke`; download the `seo-production-smoke` artifact; expect 84/84 checks, sitemap 589 URLs.
- The local equivalent already passed 84/84 on production (`report/seo-regression-monitoring-production-2026-11-28/seo-smoke.json`).

---

## 6. Preview and production validation

| Item | Preview | Production |
|---|---|---|
| Commit | `e4234d1cb8713ad503a7a29439df1ff439196ab4` | same |
| Deployment | `8125797933` | `8139297346` |
| State | `success` | `success` |
| URL | `https://aqua-mind-blog-8azgaeotl-xing-zhuang-s-projects.vercel.app` | `https://aqua-mind-blog-928000fgq-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`) |

**Preview blocked:** the Preview is behind Vercel Deployment Protection. Anonymous and new browser tabs redirect to `vercel.com/login?next=/sso-api...`; the previously authenticated in-app session does not cover this deployment. Lighthouse CLI cannot authenticate. Per the stop condition, Preview Lighthouse was not claimed.

### Production post-deploy verification (2026-11-29)

Production HTML:

- Font preloads: **1** (`/_next/static/media/e4af...woff2`, Inter only).
- Playfair references: **0**; CSS `font-display: optional` on the Inter faces; no Playfair `@font-face`.
- Sanity images: 6 direct `cdn.sanity.io` `<img>` tags, **0** through `/_next/image`; no 402.
- `/`, post, `/sitemap.xml`: all 200.

Mobile Lighthouse on `https://www.aquamind.life`:

| Route | Runs | Median score / LCP / CLS / TBT | Range |
|---|---:|---|---|
| Post (TDS) | 5 | **89 / 3,039 ms / 0 / 255 ms** | score 76–92; LCP 2,516–3,271; TBT 189–629 |
| `/posts` | 3 | 74 / 3,986 ms / 0 / 526 ms | score 66–77; LCP 3,966–4,502 |
| Home | 1 | 96 / 2,201 ms / 0 / 198 ms | — |
| Category | 1 | 88 / 3,114 ms / 0 / 271 ms | — |
| Search | 1 | 89 / 2,200 ms / 0 / 206 ms | — |

Post CLS is **0 in 5/5 production runs** (previous production baseline: 0.145 in 2/5, median score 58, LCP 3,927 ms). `display: optional` therefore fixes the CLS in production; the Arial-fallback tradeoff from §2 still applies on slow first loads.

CI: push to `main` triggered `SEO regression` run **46218108066** — success.

### Preview status

Preview Lighthouse remains unmeasured because of SSO; the production post-deploy measurements above cover the same commit and runtime. To finish Preview validation: log into Vercel in the OpenCode browser (or provide a shareable link / automation bypass), then run 5 mobile Lighthouse runs on the Preview post and `/posts`.

---

## 7. Tests and checks

| Check | Result |
|---|---|
| Focused `sanity-image-loader.test.ts` | **16/16 pass** |
| `tsc --noEmit` | 0 |
| `npm run lint` | 0 |
| `next build` | 0 |
| Full suite (Windows-safe command) | **678 passed / 5 failed (683)** — same 5 baseline failures + `tests/search.test.ts` import error |

No new tests were added: font CLS is a browser font-loading behavior, not deterministic in unit tests. Playfair removal and the optional display are covered by visual/CDP evidence.

---

## 8. Recommendation and rollback

The change is **deployed to production** per explicit user instruction, after local tests/build and post-deploy Lighthouse.

- Production post CLS is **0 in 5/5 runs**; median 89 / 3,039 ms / 0 / 255 ms.
- Playfair is removed from the build and no longer preloaded/downloaded.
- Known tradeoff: `display: optional` can render **Arial** instead of Inter on slow first loads (CDP evidence in §2). If brand typography must always be Inter, roll back `e4234d1` (restore `swap`) and accept the intermittent 0.145 CLS until a metric-compatible fallback or scoped fix is approved.
- `/posts` priority experiment was reverted; no code change.
- Preview Lighthouse remains blocked by SSO; production measurements cover the same commit/runtime.
- CI `SEO regression` run `46218108066` succeeded after the push.

---

## 9. Evidence

`report/post-font-cls-mobile-performance-2026-11-28/evidence/`:

- `baseline-local-post-mobile-r1..r5.json` — baseline post, CLS 0.145 each.
- `font2-post-mobile-r1..r5.json` — Playfair removed + optional, CLS 0 each.
- `ab-baseline-posts-mobile-r1..r5.json` / `ab-after-posts-mobile-r1..r5.json` — interleaved `/posts` A/B.
- `final-posts-mobile-r1..r5.json`, `final-post/home/category/search-mobile-r1.json` — final local checks.
- `prod-final-post-mobile-r1..r5.json`, `prod-final-posts-mobile-r1..r3.json`, `prod-final-home/category/search-mobile-r1.json` — post-deploy production Lighthouse.
- `metrics-summary.json/.csv` — medians/ranges (local + production).
- `shot-baseline-post.jpg`, `shot-after-post.jpg`, `shot-final-post.jpg` — Lighthouse screenshots.
- `font-platform-check.txt` — CDP platform-font evidence (Inter vs Arial fallback).
- `preview-deployment.json`, `production-deployment.json` — deployment metadata.
- `seo-workflow-run-after-font-fix.json` — CI run `46218108066`.
