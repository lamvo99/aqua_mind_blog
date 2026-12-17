# DAILY — AquaMind (2026-12-17)

- Google status dashboard: January 2027 core update **Active** (started 2026-12-16 10:00 PST) + December 2026 core update **Active** (started 2026-11-24 07:02 PST). Content rewrite freeze in effect; technical/safety/truthfulness fixes only.
- Live baseline crawl 2026-12-17T04:48Z: 616/616 sitemap URLs HTTP 200; 0 canonical mismatches; 0 sitemap noindex; 0 invalid JSON-LD; 1 H1 issue (live-rock); 1 markdown-artifact post (magnesium); 2 broken internal link targets; 2 links to 301s; 63 FAQPage markup pages; 0 visible references blocks on posts.
- Sanity backup created outside repo (sha256 `6c54a191…2278`); 6 CMS mutations logged (magnesium heading, live-rock duplicate H1, 4 docs broken biofilm link).
- Local build passed; local crawl 611 sitemap URLs (build-time Sanity CDN snapshot omitted 5 newest posts; 5/5 verified individually 200 on local server = 616 effective). Local gates: 0 FAQPage, 0 H1 issues, 0 real markdown artifacts, 0 encoding errors, 0 placeholder text, 0 invalid JSON-LD, 0 canonical mismatches.
- Full unit tests 937/937 pass; `tsc --noEmit` pass.
- Pushed commit `feae25e` to `main`; Vercel deploy live ~06:02Z. Post-fix live crawl 2026-12-17T06:04Z: **616/616 HTTP 200**, 0 H1 issues, 0 FAQPage, 0 canonical mismatch, 0 invalid JSON-LD, 0 real markdown artifacts, 0 broken internal links, 0 links through 301s; post-deploy smoke 11/11 pages pass (see `AUDIT-2026-12-17.md` post-deploy section).
- Post-change Lighthouse runs (`reports/lighthouse-postfix-*`) were noisy under heavy local CPU load: unchanged pages also dropped (problems-diagnose 93→68, species 86→56, TBT 2–3× higher). Treat as invalid regression evidence; re-run Lighthouse in clean environment next daily check.
- Next daily check: uptime/status codes of key URLs + Google status dashboard; weekly: tool test suite, reference-link rot check, template re-audit sample, confidence/source consistency (after content freeze lifts).

## Follow-up batch (issues 1–7, 2026-12-17)

- References: 55/55 public posts now have references (56 incl. lps draft); 25-source pool all HTTP 200 (`reports/reference-verification.json`).
- Database: 462/462 docs now have `sources[]` (GBIF taxonomy 356/359 names matched + scoped background sources); UI Sources block on all 6 detail templates; 9 equipment pros/cons filled.
- Alt text: 90/90 body image blocks patched (35 docs); 0 body images missing alt in published perspective.
- Trust: author bio softened; about/methodology AI+review wording aligned; LastUpdated overclaim removed; author `sameAs` added to BlogPosting.
- Status: 2 draft-status live posts set to published (publishedAt preserved); live non-published status count = 0.
- Duplicates: nitrogen and low-tech pairs re-differentiated with cross-links; pH/GH-KH/TDS/water-change cross-links added.
- Hubs: `/hubs/saltwater-reef` and `/hubs/shrimp` added; tests pass.
- Remaining constraints logged in `reports/NEEDS_HUMAN.md` (GSC, owner confirmations, claim-by-claim numeric review, residual DB numeric gaps, 2-hop redirect, Lighthouse clean re-run).
