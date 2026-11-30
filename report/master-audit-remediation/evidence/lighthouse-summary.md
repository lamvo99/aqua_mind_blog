# Lighthouse summary

Date: 2026-11-30
Builds: local production, Vercel Preview `8158389581`, production `8158550346`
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
| `/plants/java-fern-windelov` (production) | 100 | 100 | 100 | none |
| `/problems/coral-bleaching` (Preview) | 100 | 100 | 100 | none |

Raw reports:

- `lighthouse-*.json` — local routes
- `preview-lighthouse-*.json` — Preview home/finder/stocking
- `production-lighthouse-home.json`, `production-lighthouse-plant.json`, `production-lighthouse-stocking.json`

## Fixes found by the audit

1. Home “View All Articles” contrast → `text-aqua-700`.
2. Footer low-contrast pending text removed with duplicate form.
3. `/posts` active chips white-on-aqua-500 → `bg-aqua-700`.
4. `/wiki` type tabs → `text-aqua-700`.
5. `/posts` heading order → `sr-only` H2.
6. Metadata streamed after `</head>` → `htmlLimitedBots: /.*/`.
7. Newsletter overflow at 320 px → stacked form.
8. New stocking review transient heading-order in a reused tab; fresh-tab run and heading audit confirm H1 → H2 → H3.

## Caveats

- Lighthouse is desktop lab-only, not CrUX/PSI field data.
- Mobile widths were checked via same-origin iframe emulation, not physical devices.
- Interactive result states were not separately Lighthouse-audited.
