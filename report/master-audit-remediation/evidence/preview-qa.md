# Preview QA — protected deployment access

Date: 2026-11-29  
Branch: `feat/master-audit-remediation-2026-11-29`  
Preview commit: `89a0ac4` (`fix(ui): stack newsletter form on narrow screens`)  
Preview deployment: `8148071356`  
Preview URL: `https://aqua-mind-blog-dci7mh9sm-xing-zhuang-s-projects.vercel.app`

## Access method

Vercel Deployment Protection is enabled. Access was verified with the project's
**Protection Bypass for Automation** secret, stored only in `.env.local` as
`VERCEL_AUTOMATION_BYPASS_SECRET` (gitignored, never committed or printed).

- HTTP checks send `x-vercel-protection-bypass: <secret>`.
- Browser checks set the bypass cookie once via the documented query parameter, then use the clean preview URL.
- No Vercel protection setting was changed and the preview was not made public.

## HTTP access result

`node scripts/audit/preview-access.mjs` → **PREVIEW ACCESS PASS**

- 17 routes returned `200` with no SSO redirect.
- Canonicals resolve to `https://www.aquamind.life`.
- Sitemap: 607 URLs, all on the www host.
- `robots.txt` reachable.
- `/finder` title is `Aquarium Stocking Finder` (confirms the new branch build, not the old deployment).

Evidence: `preview-access.txt`.

## Browser QA

| Check | Result |
| --- | --- |
| Preview loaded in browser with bypass cookie | pass |
| `/`, `/posts`, `/wiki`, `/finder`, `/tools/compatibility-checker` | pass |
| Console errors | 0 on all checked routes |
| Lighthouse accessibility | 100 |
| Lighthouse best practices | 100 |
| Lighthouse SEO | 100 |
| Failures reported by Lighthouse | none |
| Horizontal overflow, 5 key routes at 320/390/768/1440 | none |
| Horizontal overflow, 18 additional routes at 320 | none |

Raw preview Lighthouse: `preview-lighthouse-home.json`, `preview-lighthouse-finder.json`.

## Remaining QA gaps

- Real-device / screen-reader spot checks.
- PageSpeed Insights field data (no PSI credential).
- The interactive result states of the compatibility checker and water interpreter were not separately Lighthouse-audited.
- Data P0 fixes (CJK text, malformed post slug, duplicate merges) are still not applied, so the content itself is unchanged.
