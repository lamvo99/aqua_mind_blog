# AquaMind — SEO Technical Monitoring & Regression Tests
**Task ID:** AQUAMIND_SEO_REGRESSION_MONITORING_2026-11-26  
**Priority:** P1  
**Type:** Implementation (not another general SEO audit)  
**Target:** AquaMind blog — Next.js / Sanity / Vercel  
**Website:** https://www.aquamind.life

## Objective

Implement a maintainable automated SEO regression and site-integrity check that protects the technical SEO fixes already released, especially sitemap, canonical, robots/noindex, redirects, 404 behavior, and broken internal links.

This task is limited to SEO engineering, technical fixes, and monitoring. Do **not** do content planning, article writing, topic clusters, or an internal-linking strategy; those are handled in a separate workflow/chat.

## Current production baseline

Latest Wave 1 release reported by the user:
- Commit: `2af845c98b610daa340cd02fbb86e0c61db1ed25`
- Branch: `release/wave1-2026-11-26`
- Production deployment reported successful; alias `https://www.aquamind.life`
- Sitemap: 588 URLs
- Wave 1 primary URLs and redirects passed production QA.
- Prior known full-suite baseline: 650 passed / 5 known failures (search, compare, compatibility, phase9-ux x2, spec10n). Confirm current repository state before testing; do not assume these counts remain current.

Important known redirects:
- `/equipment/aquasoil-substrate` → 301 → `/equipment/aquarium-soil-substrate`
- `/invertebrates/neocaridina-davidi-cherry` → 301 → `/invertebrates/neocaridina-davidi`
- Existing P1 redirects must remain valid.
- Unknown routes must return true 404.
- `/tools/reef-dosing` must remain in sitemap if still valid in current production.

## Required execution

### 1. Inspect existing project and test conventions
- Confirm the current branch, HEAD, working tree, and existing uncommitted changes.
- Inspect existing test scripts, CI workflows, sitemap implementation, redirect map, metadata/canonical generation, robots behavior, and current route patterns.
- Reuse existing libraries and project conventions; do not add dependencies unless clearly necessary and approved in the task report.
- Do not repeat a broad technical SEO audit. Inspection is only to implement the checks below.

### 2. Implement automated SEO regression checks

Add or extend tests/checks for:

**Sitemap**
- Sitemap endpoint returns 200 and valid XML.
- Every listed URL is absolute, uses the production canonical host, and has no query string or fragment.
- No duplicate URLs.
- No redirect-source URLs in the sitemap.
- No known noindex URLs or non-indexable URLs in the sitemap.
- Sitemap URLs resolve to 200 and are indexable/self-canonical, using an efficient test strategy that does not overload production.
- Validate expected required URLs, including the Wave 1 canonical destinations and any currently valid key route such as `/tools/reef-dosing`.
- Do not hardcode a brittle exact sitemap count; report the observed count and enforce invariants.

**Canonical / robots / metadata**
- For representative route types (homepage, post, species, equipment, category/listing, tools), verify 200 pages have a canonical URL that matches the resolved canonical route.
- Verify canonical URL host and protocol are correct.
- Detect accidental `noindex` on intended indexable pages and accidental indexability of explicitly non-indexable pages.
- Ensure canonical metadata is not duplicated or malformed.
- Reuse actual route fixtures/data where possible; avoid tests that depend on arbitrary article content.

**Redirects**
- Verify known legacy redirects use the expected permanent status (301 or existing approved 308 where applicable) and land on the intended canonical destination.
- Detect redirect chains and loops for configured redirect entries.
- Ensure redirect destinations return 200 and self-canonical.
- Ensure redirect-source URLs are excluded from sitemap and are not used in first-party internal links where detectable.
- Preserve existing redirect behavior; do not change statuses or mappings without evidence and report.

**404 / route handling**
- Unknown test URL returns 404, not a 200 soft-404.
- 404 response should not be indexable.
- Do not break legitimate dynamic routes or existing not-found behavior.

**Broken internal links**
- Add a link checker suitable for local build/CI or a controlled production smoke run.
- Check first-party links from representative rendered pages or generated route inventory.
- Report source URL, target URL, and failure/status.
- Normalize harmless URL forms correctly; ignore mailto/tel/external links and explicitly documented exclusions.
- Avoid unbounded crawling, duplicate fetches, and excessive production requests.
- If a full-site crawl is too expensive or fragile, implement a deterministic local route/content inventory check plus a bounded production smoke test, and document coverage.

### 3. CI / developer workflow
- Integrate the checks into an existing test or CI workflow where appropriate.
- Keep runtime reasonable and deterministic.
- Separate fast local regression tests from any network-dependent production smoke check.
- Network-dependent checks must be opt-in or scheduled unless the current CI safely supports them.
- Provide a clear command developers can run before release.
- Fail CI for genuine regressions; do not fail due to transient network errors without retries/diagnostics.

### 4. Reporting
Create one consolidated implementation report and checkpoint under the canonical project report directory:
`F:\AquaMind\aqua_mind_blog\report\seo-regression-monitoring-2026-11-26\`

Include:
- Files changed and purpose.
- Commands and test results.
- Coverage and limitations.
- Any baseline failures reproduced, clearly separated from new failures.
- Example output of the checker.
- How to run locally and how CI invokes it.
- Follow-up items only if genuinely blocked.

Task instruction belongs in the canonical `phase` directory:
`F:\AquaMind\aqua_mind_blog\phase\AQUAMIND_SEO_REGRESSION_MONITORING_TASK_2026-11-26.md`

Do not create duplicate `phase` or `report` directories inside a worktree.

## Safety / Git / deployment constraints

- Preserve all pre-existing uncommitted changes. Record before/after status and counts.
- Use the authorized worktree for edits; do not edit unrelated active worktrees.
- Do not use destructive commands such as `git reset --hard`, `git clean`, or overwrite user changes.
- Do not stage unrelated files.
- Do not commit, push, merge, or deploy. Stop after implementation, tests, and report; return a concise release recommendation for human approval.
- Do not write to Sanity or production data.
- Do not alter content, publish articles, or perform the separate content/internal-linking workflow.
- Do not claim production validation unless it was actually executed and evidence captured.

## Definition of Done

- [ ] Automated sitemap invariants implemented and passing.
- [ ] Canonical/robots/noindex regression checks implemented and passing.
- [ ] Redirect destinations, chains, and loops covered.
- [ ] True 404 and non-indexability covered.
- [ ] Broken internal-link checker implemented with bounded scope and useful diagnostics.
- [ ] Fast local command documented.
- [ ] Appropriate CI integration completed, or a specific reason documented if blocked.
- [ ] Existing baseline failures separated from new failures.
- [ ] Report and checkpoint saved in the canonical report directory.
- [ ] Working tree safety verified; no commit/push/deploy performed.

## Final response from OpenCode

Return:
1. Implementation summary.
2. Exact files changed.
3. Test commands and results.
4. New issues versus known baseline failures.
5. How to run the checks.
6. Git status and confirmation no commit/push/deploy occurred.
7. Whether the task is complete or blocked, with evidence.
