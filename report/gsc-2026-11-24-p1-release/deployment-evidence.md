# GSC P1 — Deployment Evidence

**Date:** 2026-11-24  
**Provider:** Vercel Git integration  
**Source commit:** `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

## Production deployment

- Deployment ID: `8023211061`
- Environment: **Production**
- State: **success**
- Description: “Deployment has completed”
- Created: 2026-11-24T09:02:26Z
- Deployment URL: `https://aqua-mind-blog-5gjz9v2n8-xing-zhuang-s-projects.vercel.app`
- Direct deployment URL is protected by Vercel SSO.
- Production alias verified: `https://www.aquamind.life`
- Alias behavior proves the new source commit: query pages now `noindex, follow`; legacy Java Moss and Acan Lords paths now redirect to the verified records.

## Preview deployment

- Deployment ID: `8023179380`
- Environment: Preview
- State: success
- Created: 2026-11-24T09:00:56Z
- Not used for production verification.

## GitHub deployment status

- SHA: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- Production state: `success`
- Description: “Deployment has completed”

## Post-deploy checks

See:

- `production-verification.json`
- `production-url-verification.csv`

Results:

- Clean `/posts`: 200, `index, follow`, self-canonical.
- Query variants: 200, `noindex, follow`, canonical `/posts`, not exact sitemap members.
- Apex query: 308 to `www`, final 200 noindex/canonical `/posts`.
- `/plants/java-moss`: 308 -> `/plants/taxiphyllum-barbieri`, final 200 self-canonical.
- `/corals/acan-lords`: 308 -> `/corals/acan-lord`, final 200 self-canonical.
- Unknown slugs: 404.
- Sitemap: 589 URLs, 0 query URLs, 0 redirect-source URLs.
- `robots.txt`: valid, sitemap directive correct.
