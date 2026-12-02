# BASELINE — Core Web Vitals & Performance

**Task:** `AQUAMIND_CORE_WEB_VITALS_PERFORMANCE_TASK_2026-11-26`  
**Date:** 2026-11-26  
**Base commit:** `2af845c98b610daa340cd02fbb86e0c61db1ed25` (`origin/main`)  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-web-vitals-worktree`  
**Branch:** `feat/core-web-vitals-2026-11-26`

---

## 1. Conditions

- **Build:** local production build (`next build`, `NEXT_DIST_DIR=.next-cwv`), served with `next start -p 3101`.
- **Tooling:** Lighthouse `12.8.2` via ephemeral `npx` (no project dependency added), system Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`, headless.
- **Modes:**
  - Mobile: Lighthouse default mobile form factor, simulated throttling (`rtt 150 ms`, `1.6 Mbps`, CPU slowdown 4×), mobile screen emulation.
  - Desktop: `--preset=desktop`.
- **Scope:** lab data only. CrUX/field data and real-user INP were not available; TBT is used only as a lab proxy and is **not** INP.
- **Routes:** homepage, one article, one category/listing, search, reef-dosing tool, and the `/posts` listing (extra heavy listing).
- **Repeatability:** one baseline Lighthouse run per route/mode. Lighthouse lab variance is material; after-state measurements include repeats for home, post and category mobile.

Commands:

```powershell
npm run build
npx next start -p 3101
npx --yes lighthouse <url> --only-categories=performance --output=json \
  --output-path=... --chrome-flags="--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage" \
  --max-wait-for-load=60000 --quiet
# desktop: add --preset=desktop
```

---

## 2. Baseline results

Raw JSON: `evidence/before-{route}-{mode}.json`; summary: `evidence/baseline-summary.csv` / `.json`.

| Route | Mode | Score | LCP (ms) | CLS | FCP (ms) | TBT (ms) | Transfer (KB) | Requests |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Home | mobile | 81 | 2998 | 0.122 | 1117 | 387 | 378 | 27 |
| Home | desktop | 91 | 869 | 0.132 | 801 | 20 | 512 | 40 |
| Post | mobile | 62 | 3974 | 0.122 | 1452 | 839 | 388 | 28 |
| Post | desktop | 92 | 810 | 0.131 | 420 | 38 | 559 | 42 |
| Category | mobile | 68 | 4826 | 0.088 | 1471 | 441 | 304 | 28 |
| Category | desktop | 98 | 1089 | 0.045 | 291 | 44 | 494 | 50 |
| Search | mobile | 57 | 2187 | **0.676** | 870 | 737 | 475 | 51 |
| Search | desktop | 75 | 743 | **0.947** | 383 | 15 | 511 | 60 |
| Tool | mobile | 80 | 3112 | 0.122 | 871 | 385 | 264 | 25 |
| Tool | desktop | 100 | 544 | 0 | 275 | 24 | 371 | 34 |
| Posts listing | mobile | 86 | 3068 | 0.122 | 956 | 211 | 715 | 32 |
| Posts listing | desktop | 95 | 1035 | 0.104 | 426 | 38 | 1020 | 58 |

### Observed baseline bottlenecks

- **CLS:** 0.122 on five of six mobile routes and 0.947 on desktop search. The shared footer is the reported shifted element; search results cause additional shifts.
- **LCP:** mobile 2.19–4.83 s; worst on category (4.83 s) and post (3.97 s).
- **TBT:** mobile 211–839 ms; post and search are the heaviest.
- **Payload:** `/posts` and database-style listings are 715–1020 KB; shared First Load JS baseline is ~103 KB.
- **Assets:** the largest image transfer is ~57–78 KB; the Inter font is ~48.7 KB. `public/logo-3d.png` is 1.14 MB at source, but Next Image serves it at ~1.2–1.8 KB in the measured pages; it is not a client CWV bottleneck.

---

## 3. Diagnostic evidence

- Lighthouse `layout-shifts` audit identifies the footer (`body > footer`) as the shifted element on home/post/tool/search.
- A CDP `Page.addScriptToEvaluateOnNewDocument` layout-shift observer (fresh Chrome profile) captured:
  - Footer previous rect at `y≈407`, then moved out of the viewport as streamed content grew.
  - The same footer shift occurred with and without stored cookie consent, so the cookie banner was **not** the cause of the CLS.
  - Search results loaded after mount and pushed the footer further; that produced the large search CLS.
- The baseline search mobile LCP element was the cookie-consent paragraph, not the search content; this is a separate residual issue.

---

## 4. Limitations

- No field CrUX/INP data; INP is not claimed.
- Lighthouse mobile/desktop are simulated lab conditions on this machine, not a user network distribution.
- Baseline was one run per route; after-state repeats show meaningful run-to-run variance.
- The search page performs a client-side fetch after mount; a Lighthouse run may finish before results arrive, changing bytes/requests and CLS. This is called out in `BEFORE_AFTER.md`.
