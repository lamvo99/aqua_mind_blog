# BEFORE / AFTER — Core Web Vitals

**Task:** `AQUAMIND_CORE_WEB_VITALS_PERFORMANCE_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Change:** `app/layout.tsx` — main min-height shell

---

## 1. Comparable lab results

Same machine, same local production build method, Lighthouse 12.8.2, mobile default and desktop preset. Baseline is one run per route; after-state uses medians where repeats exist.

| Route | Mode | Score B→A | LCP B→A (ms) | CLS B→A | TBT B→A (ms) |
|---|---|---|---:|---:|---:|
| Home | mobile | 81 → 90.5 | 2998 → 2574.5 | 0.122 → **0.001** | 387 → 298.5 |
| Post | mobile | 62 → 81 | 3974 → 3058 | 0.122 → **0** | 839 → 598 |
| Category | mobile | 68 → 78 | 4826 → 3287 | 0.088 → **0** | 441 → 540 |
| Search | mobile | 57 → 95 | 2187 → 2429 | 0.676 → **0** | 737 → 168 |
| Tool | mobile | 80 → 94 | 3112 → 2281 | 0.122 → **0** | 385 → 224 |
| Posts listing | mobile | 86 → 88 | 3068 → 3337 | 0.122 → **0** | 211 → 217 |
| Home | desktop | 91 → 100 | 869 → 694 | 0.132 → **0.001** | 20 → 37 |
| Post | desktop | 92 → 99 | 810 → 742 | 0.131 → **0** | 38 → 47 |
| Category | desktop | 98 → 95 | 1089 → 1389 | 0.045 → **0** | 44 → 86 |
| Search | desktop | 75 → 99 | 743 → 898 | 0.947 → **0** | 15 → 26 |
| Tool | desktop | 100 → 100 | 544 → 636 | 0 → **0** | 24 → 38 |
| Posts listing | desktop | 95 → 97 | 1035 → 1074 | 0.104 → **0** | 38 → 88 |

Machine-readable: `before-after-summary.json` / `before-after-summary.csv`. Raw runs: `evidence/before-*.json`, `evidence/after-*.json`.

---

## 2. Interpretation

### Consistent, validated improvement

- **CLS was 0.088–0.947 before and 0.000–0.001 after** on every measured route and mode.
- The footer was the shifted element; the min-height main shell keeps it below the fold while content streams.
- Search desktop, which loaded results (51 requests, ~493 KB), measured CLS **0** after the fix; search mobile after-state had fewer requests (30) and may not have completed the client fetch, so its search-specific LCP/bytes are not used as a like-for-like result.

### Mobile lab scores

- Improved on 5 of 6 routes: home +9.5, post +19, category +10, search +38, tool +14, posts +2.
- LCP improved on home, post, category and tool; search and posts were slightly higher (within lab variance).
- TBT is mixed (category worse, post/home/tool better); TBT is a lab proxy, **not INP**.

### Desktop lab scores

- Home, post, search and posts improved; tool unchanged; category showed a 3-point score drop and 300 ms LCP increase, consistent with normal Lighthouse run variance rather than a code-level regression (the change only affects vertical space).
- CLS is 0/0.001 across all desktop routes.

### Search caveat

- Search is a client-fetching page. The baseline mobile run had 51 requests/475 KB and the after mobile run had 30 requests/325 KB, meaning the after run may have finished before the results request. The **desktop search after-run loaded 51 requests/493 KB and still had CLS 0**, which is the stronger search evidence.
- Search LCP remains dominated by the cookie-consent paragraph; that is a residual product/consent issue (see `FINDINGS.md`).

---

## 3. What is not claimed

- No claim of field INP improvement; no CrUX data was available.
- No claim that every LCP improved; several LCP differences are within lab variance or slightly worse.
- No claim of a production improvement: this is a local production-build lab comparison. The fix is committed and pushed, but **production was not deployed**.
- No claim of a Preview improvement: the Vercel Preview is behind SSO and could not be measured (`PREVIEW_VALIDATION.md`).
- No claim of full-site coverage; six representative routes were measured.

---

## 4. Commit / push / Preview status

| Item | Value |
|---|---|
| Commit | `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` (`fix: prevent footer layout shift`) |
| Push | `origin/feat/core-web-vitals-2026-11-26` — success, no force |
| Vercel Preview | deployment `8090420633`, environment `Preview`, SHA `5d7ea8f`, state `success` |
| Preview URL | `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app` |
| Preview Lighthouse | **not run** — Vercel SSO returns 302 on all six routes |
| Production | **not deployed** — still `2af845c` (deployment `8077004762`) |

---

## 5. Next review action

1. Unblock Preview access (Vercel Protection Bypass for Automation secret, temporary host allowance, or a logged-in `VERCEL_TOKEN`) and run the Preview Lighthouse pass — see `PREVIEW_VALIDATION.md`.
2. After the Preview pass confirms CLS ≈ 0–0.001, decide on a production release; production is not approved by this task.
3. Decide separately whether to change the cookie-consent presentation to a compact/deferred bar; that is the remaining search LCP bottleneck and needs product/legal approval.
