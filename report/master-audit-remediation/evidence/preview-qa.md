# Preview and production QA

Date: 2026-11-30
Branch: `feat/master-audit-remediation-2026-11-29`
Commit: `1eb2961`
Preview deployment: `8158389581`
Preview URL: `https://aqua-mind-blog-gfao96k3h-xing-zhuang-s-projects.vercel.app`
Production deployment: `8160756493`
Production URL: `https://aqua-mind-blog-2ad3aqagj-xing-zhuang-s-projects.vercel.app`
Production alias: `https://www.aquamind.life`

## Access method

Vercel Deployment Protection is enabled. Preview access used the project's
Protection Bypass for Automation secret, stored only in `.env.local` as
`VERCEL_AUTOMATION_BYPASS_SECRET` (gitignored, never committed or printed).

- HTTP checks send `x-vercel-protection-bypass`.
- Browser checks set the bypass cookie once via the documented query parameter, then use the clean preview URL.
- No protection setting was changed and the preview was not made public.
- Production is public and needs no bypass.

## Preview HTTP

- 17 routes returned 200 without SSO.
- Sitemap: 597 unique www URLs.
- `/finder` = Aquarium Stocking Finder; `/tools/stocking` = Aquarium Stocking Review.

## Preview crawl

- 597/597 URLs passed: status 200, matching canonical, title, description, no accidental noindex.

## Browser QA (Preview)

| Check | Result |
| --- | --- |
| Home, posts, wiki, finder | pass |
| Compatibility, water interpreter, stocking | pass |
| Console errors | 0 |
| Lighthouse accessibility/best practices/SEO | 100/100/100 |
| Overflow 320/390/768/1440 | none |
| Finder interaction | pass |
| Stocking interaction | pass |

## Production verification

| Check | Result |
| --- | --- |
| 17-route access smoke | pass |
| Sitemap | 597 unique www URLs |
| Full crawl | 597/597 |
| Old slug redirects | 301 single-hop |
| New slug pages | 200 with expected content |
| Data routes | pass |
| Lighthouse home/plant/stocking/compatibility | 100/100/100 |
| Console errors | 0 |

## Data remediation verification

- Scanner: 0 blockers, 0 warnings.
- Duplicate planner: 0 merges.
- Data verification: pass.
- Redirect verification: 37/37 static + middleware.
- Production data route check: pass.

Raw evidence: `preview-lighthouse-*.json`, `production-lighthouse-*.json`, `preview-access.txt`, `production-access.txt`, `sitemap-crawl.*`, `production-crawl.txt`, `redirect-verification.json`, `data-route-check.json`, `data-verification.json`.

## Remaining QA gaps

- Real-device touch and screen-reader speech checks.
- PSI/CrUX field data.
- 200% zoom and reduced-motion spot checks.
- Interactive result states of every calculator were not individually Lighthouse-audited.
