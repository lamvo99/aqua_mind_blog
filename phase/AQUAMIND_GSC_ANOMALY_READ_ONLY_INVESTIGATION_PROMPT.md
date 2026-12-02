# OpenCode Task — GSC Query Anomaly Investigation (READ-ONLY)

**Project:** AquaMind Blog  
**Production URL:** `https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons`  
**Date:** 2026-11-16  
**Mode:** READ-ONLY INVESTIGATION — NO FIXES

## 1. Context / verified Search Console evidence

Google Search Console property: `sc-domain:aquamind.life`  
Source: Windsor.ai Search Console connector  
Window: last 28 days (latest GSC data may be delayed by approximately 2–3 days).

Verified metrics:
- Site: 11 clicks, 5,906 impressions.
- Queries containing literal ` vs `: 397 query rows, 4,565 impressions, 0 clicks.
- These `vs` queries pair “aquarium filter” with unrelated products such as furniture, appliances, sporting goods and musical instruments.
- A page-filtered pull for the exact Production URL above returned 4,565 impressions from `vs` queries.
- The URL had 4,639 page-dimension impressions overall.
- Non-`vs` query rows for this URL included relevant searches such as `how to choose a aquarium filter`, `fish tank filter types`, `aquarium filter pros and cons`, and `types of aquarium filters`.

This is a serious anomaly signal, **not proof of hacking, spam injection, penalty, or a specific root cause**. Confirm independently before drawing conclusions.

Reference report:
- `AQUAMIND_GSC_QUERY_ANOMALY_AUDIT_2026-11-16.md`
- `AQUAMIND_GSC_QUERY_ANOMALY_AUDIT_2026-11-16.xlsx`

## 2. Mandatory operating constraints

1. READ-ONLY. Do not edit source files, Sanity documents, environment variables, Vercel settings, DNS, redirects, or Search Console.
2. Do not run content migrations or schema/data mutations.
3. Do not delete, rewrite, unpublish, redirect, or noindex the affected article.
4. Do not commit, push, deploy, or create a preview.
5. Do not expose secrets, tokens, private environment values, or personal data in reports.
6. Preserve current production baseline commit and working tree state.
7. If an access path is unavailable, record the limitation; do not guess.
8. Follow the project's SPEC/checkpoint conventions. If any mandatory gate is FAIL/BLOCKED, stop and report it.

## 3. Investigation scope

### A. Establish exact repository and production baseline
- Confirm repository root, current branch, HEAD, `origin/main`, and working-tree status.
- Confirm production deployment commit if verifiable from available Git/Vercel metadata.
- Do not switch branches or alter the worktree.

### B. Inspect the affected article in the actual code path
Trace the exact route and data flow for:
`/posts/different-types-of-aquarium-filters-pros-and-cons`

Inspect:
- Route/page component and data-fetching function.
- Sanity query/projection for article body, SEO fields, categories, tags, related posts and images.
- Portable Text renderers and custom blocks.
- Metadata generation: title, description, canonical, robots, OG, Twitter.
- JSON-LD / structured data generation.
- Internal links and outbound links rendered from the article.
- Any conditional or hidden content, repeated lists, comparison tables, product widgets or dynamically injected content.
- Any code that could accidentally interpret a query, slug, category, or CMS field as page content.

Report exact file paths and line numbers.

### C. Compare Production response with source expectations
Using read-only HTTP/browser inspection if available:
- Fetch the public URL and record status, final URL, canonical, title, description, robots, OG/Twitter metadata.
- Inspect rendered HTML and visible article text.
- Search HTML for unexpected terms, product names, comparison phrases, hidden text, off-topic links, injected scripts, suspicious iframe/embed content, and duplicate/hidden blocks.
- Inspect JSON-LD separately from visible text.
- Compare page HTML against expected source/template behavior.
- Do not assume that the GSC query terms must literally exist in HTML; record whether they do or do not.

### D. Inspect Sanity document without mutation
- Identify the exact document by slug.
- Read title, slug, body blocks, SEO fields, tags, categories, related-post references, and image metadata.
- Review revision/history if read access permits.
- Look for unexpected additions, off-topic phrases, links, embeds, HTML, or unusual Portable Text blocks.
- Do not save, patch, publish, or alter any document.

### E. Review source and deployment history
Inspect recent commits/deployments around the period when the query anomaly appears, if data is available:
- Changes to the affected post route or Portable Text renderers.
- Metadata, JSON-LD, sitemap, internal linking, search, category/tag, and product-comparison logic.
- Changes to Sanity schemas or query projections.
- Dependency or script changes that could affect rendered content.
- Unexpected generated files or suspicious modifications.
Do not revert or amend anything.

### F. Determine anomaly scope
- Check whether other URLs show the same unrelated `vs` query pattern.
- If Search Console query-page export is available, identify all affected URLs and quantify impressions/clicks.
- Distinguish exact query rows from anonymized/omitted query data.
- Do not interpret a missing query row as proof of no impressions.

## 4. Required report

Create:
`report/GSC_QUERY_ANOMALY_READ_ONLY_INVESTIGATION.md`

Include:

1. Executive verdict: CONFIRMED CONTENT INJECTION / POSSIBLE CONTENT INJECTION / NO SOURCE-LEVEL EVIDENCE / INCONCLUSIVE.
2. Evidence table: observation, source, exact path/line or URL, confidence.
3. Affected production URL response and metadata.
4. Visible content vs rendered HTML vs Sanity document comparison.
5. JSON-LD and hidden-content findings.
6. Git/deployment timeline findings.
7. Scope: isolated URL or multiple URLs.
8. Root-cause hypotheses ranked by evidence, not speculation.
9. Risks and user impact.
10. Recommended remediation options, each with impact, risk, rollback plan, and verification criteria.
11. Explicit statement that no changes were made.

## 5. Stop conditions

Stop and report immediately if:
- Production or Sanity read access is unavailable.
- The repository does not match the expected project/baseline.
- The worktree is unexpectedly dirty or contains unreviewed user work.
- Any requested inspection would require a write/mutation.
- A mandatory SPEC gate fails.

Do not convert a read-only investigation into an implementation task. Wait for separate approval before applying any fix.

## 6. Definition of Done

The investigation is complete only when the report distinguishes:
- what is directly observed;
- what is supported by source code;
- what is supported by Sanity data;
- what is inferred;
- what remains unknown.

No remediation is authorized by this task.
