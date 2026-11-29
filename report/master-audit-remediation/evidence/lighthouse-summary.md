# Lighthouse summary

Date: 2026-11-29  
Build: local production build (`next start -p 3001`)  
Tool: OpenCode in-app browser Lighthouse audit (desktop viewport, no device emulation)

| Route | Accessibility | Best Practices | SEO | Failures |
| --- | ---: | ---: | ---: | --- |
| `/` | 100 | 100 | 100 | none |
| `/posts` | 100 | 100 | 100 | none |
| `/wiki` | 100 | 100 | 100 | none |
| `/finder` | 100 | 100 | 100 | none |
| `/tools/compatibility-checker` | 100 | 100 | 100 | none |

Raw reports: `lighthouse-home.json`, `lighthouse-posts.json`, `lighthouse-wiki.json`, `lighthouse-finder.json`, `lighthouse-compatibility.json`.

## Fixes found by the audit

1. Home “View All Articles” used `text-aqua-600` on near-white (3.61:1) → `text-aqua-700`.
2. Footer pending-newsletter text used `text-slate-500` on `#0f172a` (3.75:1) → removed with the duplicate footer form.
3. `/posts` active filter chips used white on `#06b6d4` (2.42:1) → `bg-aqua-700`.
4. `/wiki` type tabs used `text-aqua-600` on white (3.68:1) → `text-aqua-700`.
5. `/posts` heading order skipped H2 → added an `sr-only` “Article results” H2.
6. `/posts` and `/species` streamed metadata after `</head>` → `htmlLimitedBots: /.*/` forces blocking metadata into the head.

## Caveats

- Lighthouse here is desktop, lab-only, and not a substitute for CrUX/PSI field data.
- The compatibility result state and other interactive states were not separately audited.
- Mobile device emulation and real-device INP were not measured.
