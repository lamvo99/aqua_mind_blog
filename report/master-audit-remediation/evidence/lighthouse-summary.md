# Lighthouse summary

Date: 2026-11-30
Build: local production build and Vercel Preview (`8156715589`)
Tool: OpenCode in-app browser Lighthouse (desktop viewport, no device emulation)

| Route | Accessibility | Best Practices | SEO | Failures |
| --- | ---: | ---: | ---: | --- |
| `/` | 100 | 100 | 100 | none |
| `/posts` | 100 | 100 | 100 | none |
| `/wiki` | 100 | 100 | 100 | none |
| `/finder` | 100 | 100 | 100 | none |
| `/tools/compatibility-checker` | 100 | 100 | 100 | none |
| `/tools/aquarium-water-test-interpreter` | 100 | 100 | 100 | none |
| `/tools/stocking` | 100 | 100 | 100 | none |

Preview home, finder and stocking were re-run separately and also scored 100/100/100.

Raw reports:

- Local: `lighthouse-home.json`, `lighthouse-posts.json`, `lighthouse-wiki.json`, `lighthouse-finder.json`, `lighthouse-compatibility.json`
- Preview: `preview-lighthouse-home.json`, `preview-lighthouse-finder.json`, `preview-lighthouse-stocking.json`

## Fixes found by the audit

1. Home “View All Articles” used `text-aqua-600` on near-white (3.61:1) → `text-aqua-700`.
2. Footer pending-newsletter text used `text-slate-500` on `#0f172a` (3.75:1) → removed with the duplicate footer form.
3. `/posts` active chips used white on `#06b6d4` (2.42:1) → `bg-aqua-700`.
4. `/wiki` type tabs used `text-aqua-600` on white (3.68:1) → `text-aqua-700`.
5. `/posts` heading order skipped H2 → added an `sr-only` “Article results” H2.
6. `/posts` and `/species` streamed metadata after `</head>` → `htmlLimitedBots: /.*/` forces blocking metadata into the head.
7. Newsletter form overflowed at 320 px → stacks vertically.
8. New stocking review initially showed a transient heading-order warning in a reused tab; a fresh tab scored 100 and the heading list is H1 → H2 → H3.

## Caveats

- Lighthouse here is desktop, lab-only, and not a substitute for CrUX/PSI field data.
- Mobile widths were checked via same-origin iframe emulation, not a physical device.
- Interactive result states were not separately Lighthouse-audited.
