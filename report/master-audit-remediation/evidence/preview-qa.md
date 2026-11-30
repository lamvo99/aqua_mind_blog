# Preview QA — protected deployment access

Date: 2026-11-30
Branch: `feat/master-audit-remediation-2026-11-29`
Preview commit: `45f544a`
Preview deployment: `8156715589`
Preview URL: `https://aqua-mind-blog-py489vqqm-xing-zhuang-s-projects.vercel.app`

## Access method

Vercel Deployment Protection is enabled. Access was verified with the project's
**Protection Bypass for Automation** secret, stored only in `.env.local` as
`VERCEL_AUTOMATION_BYPASS_SECRET` (gitignored, never committed or printed).

- HTTP checks send `x-vercel-protection-bypass: <secret>`.
- Browser checks set the bypass cookie once via the documented query parameter, then use the clean preview URL.
- No Vercel protection setting was changed and the preview was not made public.

## HTTP access

`node scripts/audit/preview-access.mjs` → **PREVIEW ACCESS PASS**

- 17 routes returned `200` with no SSO redirect.
- Canonicals resolve to `https://www.aquamind.life`.
- Sitemap: **606** unique www URLs.
- `/finder` title is `Aquarium Stocking Finder`.
- `/tools/stocking` is `Aquarium Stocking Review`.

## Full crawl

`node scripts/audit/crawl-sitemap.mjs` against Preview:

- **606/606 URLs passed**
- status 200
- canonical matches the sitemap URL
- title + description present
- no accidental `noindex`

## Browser QA

| Check | Result |
| --- | --- |
| `/`, `/posts`, `/wiki`, `/finder` | pass |
| `/tools/compatibility-checker` | pass |
| `/tools/aquarium-water-test-interpreter` | pass |
| `/tools/stocking` | pass |
| Console errors | 0 on all seven routes |
| Lighthouse accessibility | 100 |
| Lighthouse best practices | 100 |
| Lighthouse SEO | 100 |
| Failures reported by Lighthouse | none |
| Overflow at 320/390/768/1440 | none on seven routes |
| Finder interaction | step 1 → 2, no errors |
| Stocking interaction | 24 cm total, 0 review/0 unknown, no errors |

Raw preview Lighthouse: `preview-lighthouse-home.json`, `preview-lighthouse-finder.json`, `preview-lighthouse-stocking.json`.

Screenshots: `evidence/screenshots/` (desktop home/stocking; 320/390 home, stocking, compatibility).

## Remaining QA gaps

- Real-device / screen-reader spot checks.
- PSI field data (no credential).
- 200% zoom and reduced-motion checks.
- Interactive result states of every calculator were not individually Lighthouse-audited.
- Data remediation is not executed, so the three content blockers and duplicate records remain live.
