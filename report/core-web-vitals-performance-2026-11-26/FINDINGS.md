# FINDINGS — Evidence-based bottlenecks

**Task:** `AQUAMIND_CORE_WEB_VITALS_PERFORMANCE_TASK_2026-11-26`  
**Date:** 2026-11-26

---

## Prioritized issues

### P0 — Footer layout shift from streamed content (all routes)

- **Symptom:** CLS 0.122 on home/post/tool/posts mobile, 0.132 home desktop, 0.131 post desktop, 0.088 category mobile, 0.045 category desktop.
- **Evidence:**
  - Lighthouse `layout-shifts` reports `body > footer` as the shifted node.
  - A CDP layout-shift observer captured the footer initially intersecting the viewport (`y≈407`) and moving out as streamed content arrived.
  - The same footer shift occurred with and without cookie consent, ruling out the consent banner as the cause.
- **Affected routes:** all routes using the root layout; search is worse because client-fetched results add further height.
- **Root cause:** the root layout renders `<Footer />` immediately while the page content streams; on short/first-paint states the footer is inside the viewport, then moves down as content arrives.
- **Fix:** reserve a viewport-aware minimum height for `<main>` (`min-h-[calc(100vh-4rem)]`) so the footer starts below the fold while content streams.
- **Expected impact:** CLS → ~0 on all measured routes; no content/SEO change.
- **Risk:** short pages require a small scroll to reach the footer. Reversible one-line change.

### P1 — Search results push the footer (search)

- **Symptom:** CLS 0.676 mobile, 0.947 desktop on `/search?q=shrimp`.
- **Evidence:** footer repeated in Lighthouse `layout-shifts`; search results load after the 300 ms debounce and fetch.
- **Root cause:** initial search page is short, footer is near/inside the viewport, then results load and push it down.
- **Fix:** the same main min-height keeps the footer below the fold during loading/results. Desktop search after-state with results loaded (51 requests) has CLS 0.
- **Expected impact:** removes the largest CLS source on search.
- **Risk:** same small-scroll tradeoff as P0.

### P2 — Consent banner is the search LCP element

- **Symptom:** baseline search mobile LCP 2.19 s; Lighthouse LCP element is the cookie-consent paragraph. After the min-height fix, search mobile LCP is still the consent paragraph (~2.43 s in one run).
- **Root cause:** the consent UI is a full-screen modal with a large paragraph; on the content-light search page it becomes the largest contentful paint.
- **Proposed fix:** change consent presentation to a compact, non-modal bottom bar or defer it until after initial content/interaction.
- **Status:** **not implemented.** This is a consent/product/legal UX decision, not a pure performance change. It needs approval before altering.
- **Expected impact:** would likely reduce search LCP and some TBT.
- **Risk:** compliance and UX; requires product/legal review.

### P2 — Listing LCP image is high-priority but lazy

- **Symptom:** baseline category/posts LCP images are the first card images; the rendered `<img>` had `fetchpriority="high"` but `loading="lazy"`.
- **Proposed fix:** make only the first listing image eager/preloaded.
- **Status:** **tested and reverted.** A build with `priority`/eager loading on the first card regressed mobile TBT/LCP (home mobile TBT 244→644 ms in the experiment; category/search runs were noisy/failed). The safer baseline behavior was retained.
- **Conclusion:** do not eager-load listing images without a more controlled image/LCP strategy.

### P3 — Unused Playfair font import

- **Symptom:** `Playfair_Display` is imported and its CSS variable is set in `app/layout.tsx`, but no source file uses `--font-playfair` or `font-playfair`.
- **Evidence:** no Playfair font request appeared in the measured network waterfall; the only font request was Inter (~48.7 KB).
- **Status:** not changed; it adds no measured runtime request. Removing it would be cleanup, not a validated CWV improvement.

### P3 — Large source logo (`public/logo-3d.png`, 1.14 MB)

- **Symptom:** 1024×1024 source file used at 32–36 px in navbar/footer.
- **Evidence:** Next Image serves optimized variants at ~1.2–1.8 KB in measured pages.
- **Status:** not a client CWV bottleneck. Optional asset cleanup for repository/optimizer hygiene; not implemented because it is not performance-verified.

### P3 — Footer and other shared client JavaScript

- **Symptom:** shared First Load JS ~103 KB; footer is a client component because it contains the newsletter form.
- **Proposed fix:** split the footer into a server shell + small client newsletter form; optionally lazy-load below-fold comments.
- **Status:** not implemented. No measured JS/TBT improvement was isolated in this task, and the change would be broader than the validated CLS fix.

---

## What was implemented

Only **P0/P1**: one layout class on `<main>`.

```diff
- <main id="main-content" className="flex-1">{children}</main>
+ <main id="main-content" className="flex-1 min-h-[calc(100vh-4rem)]">{children}</main>
```

The font `display: optional` and listing image eager-loading experiments were tested and reverted because they did not provide a reliable improvement.

---

## Residual / follow-up

1. **Consent banner LCP (search):** requires product/legal approval for a compact or deferred consent presentation.
2. **Full-site performance crawl:** not performed; this task used six representative routes plus repeats.
3. **Field data:** no CrUX/INP evidence; lab TBT only.
4. **Image strategy:** a future task could test explicit `sizes`/preload for only the true LCP image with controlled runs.
5. **JavaScript reduction:** footer split and below-fold comments could be evaluated in a separate focused task.
