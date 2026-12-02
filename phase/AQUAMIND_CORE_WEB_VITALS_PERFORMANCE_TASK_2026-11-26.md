# AquaMind — Core Web Vitals & Performance Optimization

**Date:** 2026-11-26  
**Project:** `F:\AquaMind\aqua_mind_blog\`  
**Task type:** Evidence-based performance implementation  
**Owner:** OpenCode  
**Status:** Ready to execute

## Objective

Measure current website performance, identify verified bottlenecks affecting Core Web Vitals, and implement a focused set of safe improvements.

Technical SEO and performance only. Content planning, article writing, topic clusters, and internal-link strategy are out of scope.

## Safety and repository rules

1. Inspect repository/worktree status before making changes.
2. Preserve all pre-existing changes and worktrees. Do not reset, clean, stash, or overwrite unrelated work.
3. Do not modify the SEO regression monitoring files unless a concrete compatibility issue is found and documented:
   - `package.json`
   - `.github/workflows/seo-regression.yml`
   - `scripts/seo/check-internal-links.mjs`
   - `scripts/seo/production-smoke.mjs`
   - `tests/seo-regression.test.ts`
4. Do not commit, push, merge, deploy, or run destructive Git commands.
5. Do not write to Sanity or modify production data.
6. Do not add dependencies without explaining why and obtaining approval.
7. Do not claim a Core Web Vital improved unless it is measured under comparable conditions.
8. Avoid broad refactors. Make focused, reversible changes supported by evidence.

## Phase 0 — Safe working state

- Inspect branch, worktree, and `git status --short` in relevant worktrees.
- Identify the implementation worktree and confirm it is not the release worktree.
- Record current commit and existing modifications.
- If the worktree is ambiguous or unrelated changes could be affected, stop and report before editing.

## Phase 1 — Performance baseline

Measure representative routes, where tooling permits:

- Homepage
- One article page
- One category/listing page
- Search page
- One tool page, including the reef dosing tool if applicable

Record mobile and desktop separately:

- LCP, CLS, FCP, Speed Index, total transfer size, request count, largest assets
- INP only when field data is available; otherwise label TBT as a lab proxy, not INP
- Build output and route-level bundle information available from existing tooling
- Image dimensions/formats, font loading, client-side JavaScript, and third-party scripts

Use existing tooling first. If Lighthouse/CrUX data is unavailable, state the limitation and use repeatable lab tests. Do not install tools globally or add project dependencies without approval.

Save evidence under:

`F:\AquaMind\aqua_mind_blog\report\core-web-vitals-performance-2026-11-26\`

Record commands, environment, routes, test mode, and results.

## Phase 2 — Diagnose and prioritize

Create a prioritized issue list containing:

- Observed symptom and evidence
- Affected routes
- Root cause, or clearly labeled hypothesis
- Proposed fix
- Expected metric/UX impact
- Risk and verification method

Prioritize verified LCP bottlenecks, CLS causes, interaction responsiveness, and unnecessary payload/requests. Do not optimize based on generic assumptions.

## Phase 3 — Implement focused fixes

Implement only high-confidence, low-risk improvements supported by evidence. Potential fixes, only when verified:

- Correct framework image optimization, dimensions, aspect ratios, and responsive sizing
- Prioritize the actual LCP image without eagerly loading every image
- Lazy-load below-the-fold images and noncritical media
- Reduce unnecessary client components or JavaScript safely
- Fix font loading only when measurement supports it
- Reserve space for images, embeds, and dynamic UI to prevent CLS
- Defer/remove nonessential third-party scripts only after understanding their purpose
- Adjust caching only when consistent with the current framework/Vercel setup

Keep accessibility, SEO metadata, canonical URLs, sitemap behavior, and route behavior intact.

Do not change article text, publishing cadence, content taxonomy, internal-link strategy, or Sanity schemas/content.

## Phase 4 — Regression verification

Run applicable repository checks:

- TypeScript
- Lint
- Build
- Relevant tests
- `npm run seo:check`
- Existing production smoke check only if read-only and bounded
- Repeat the same performance tests from Phase 1 under comparable conditions

Compare before/after results. Record improvements and regressions. If a change regresses or results are inconclusive, safely revert only this task's own change or report the blocker; never disturb unrelated work.

## Deliverables

Create:

`F:\AquaMind\aqua_mind_blog\report\core-web-vitals-performance-2026-11-26\`

Include:

1. `BASELINE.md` — before-state and test conditions
2. `FINDINGS.md` — evidence-based bottlenecks and priority
3. `IMPLEMENTATION_REPORT.md` — exact files changed, rationale, and risk
4. `BEFORE_AFTER.md` — comparable results and interpretation
5. `CHECKPOINT.md` — worktree, modified files, checks, and next safe action

Update `report/AQUA_BLOG_CURRENT_STATE.md` concisely if that is the established project convention. Preserve existing content.

## Completion criteria

- Repeatable baseline exists.
- Each fix maps to a measured or code-verified issue.
- Relevant checks pass, or failures are explicitly categorized with evidence.
- Before/after results are recorded without overstating lab metrics.
- No unrelated files/worktrees were altered.
- No commit, push, merge, deploy, or Sanity write occurred.

## Final response

Report baseline findings, implemented fixes/files, before/after metrics (or why unavailable), test counts, remaining risks, and exact next review action.

If prior SEO monitoring changes are not reviewed or the worktree state is ambiguous, stop and report the blocker rather than editing the wrong branch.
