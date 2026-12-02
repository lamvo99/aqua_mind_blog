# AquaMind — Commit/push CWV fix and validate Preview

**Approved scope:** Commit and push the reviewed one-line CLS fix, then validate Preview. Production deployment is NOT approved.

## Target
- Worktree: `tmp/core-web-vitals-worktree`
- Branch: `feat/core-web-vitals-2026-11-26`
- Expected base: `origin/main` at `2af845c`
- Source change: only `app/layout.tsx`

## Before acting
1. Confirm worktree, branch, base commit, `git status --short`, and full diff.
2. Confirm `app/layout.tsx` contains only the reviewed `main` min-height change: `min-h-[calc(100vh-4rem)]`.
3. Preserve unrelated files, untracked files, and all other worktrees. If state is unexpected, stop; do not reset, clean, stash, or overwrite.
4. Reconcile full-suite failure count before finalizing docs. Summary says 5 failures but lists `search`, `compare`, `compatibility`, `phase9-ux` twice, and `spec10n-integration` (possibly 6 cases). Use actual test output and correct report if needed; do not modify unrelated baseline tests.

## Commit and push — authorized
- Stage **only** `app/layout.tsx`.
- Do not stage reports/evidence or other changes.
- Commit message: `fix: prevent footer layout shift` (or similarly concise).
- Push the existing branch `feat/core-web-vitals-2026-11-26` to its matching remote branch.
- No force-push. Report exact commit hash and push result.

## Preview validation — authorized
After push:
1. Wait for the existing Vercel Preview for this branch/commit. Do not change deployment configuration.
2. Confirm Preview URL and deployed commit match the pushed commit.
3. Run existing build/SEO smoke checks on Preview as supported.
4. Repeat Lighthouse mobile and desktop for Home, Post, Category, Search, Tool, and Posts.
5. Record LCP, CLS, score, and TBT (TBT is a lab proxy, not INP).
6. Verify CLS stays around 0–0.001; search results have fully loaded before measurements; footer scroll behavior is acceptable; cookie consent remains unchanged.
7. Compare to local baseline, noting environment/run noise. Do not claim field CWV improvement without field data.

Save Preview evidence in `report/core-web-vitals-performance-2026-11-26/` and update `BEFORE_AFTER.md` and `CHECKPOINT.md` with commit, Preview URL, actual test counts, and metrics. Preserve existing evidence.

## Strict limits
- **Do not deploy production or merge.**
- Do not change cookie-consent behavior; it requires separate product/legal approval.
- Do not touch `tmp/core-impl-worktree`, `tmp/seo-monitoring-worktree`, or `tmp/wave1-release-worktree`.
- No Sanity writes.
- No other files in the commit.
- Never claim success unless push and Preview validation actually succeed.

## Final report
Return exact commit and push confirmation, Preview URL/deployed commit, corrected test counts, Preview Lighthouse results, remaining risks, and confirmation that production was not deployed.
