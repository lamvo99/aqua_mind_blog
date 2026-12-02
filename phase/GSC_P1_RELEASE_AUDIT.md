# GSC P1 Release Audit — Read-Only Gate

**Project:** AquaMind Blog  
**Priority:** P1  
**Mode:** READ-ONLY AUDIT — NO RELEASE ACTIONS  
**Purpose:** Determine whether the latest GSC P1 cleanup can be isolated and safely released without including unrelated work.

---

## 1. Authorization boundary

This task authorizes inspection, verification, and report creation only.

**Do NOT:**
- stage, commit, amend, cherry-pick, merge, rebase, reset, stash, clean, or checkout files/branches;
- push, deploy, or modify Vercel settings;
- write to Sanity, alter content, or change schemas;
- modify source code, tests, configuration, dependencies, lockfiles, or Git metadata;
- delete, move, overwrite, or “tidy up” any existing files or changes.

No previous authorization for the earlier 31-file GSC remediation commit/deploy applies to this separate P1 cleanup batch. A later explicit approval will be required for any release action.

## 2. Mandatory canonical artifact paths

These rules are mandatory and must not be changed:

- Task/instruction files: `F:\AquaMind\aqua_mind_blog\phase\`
- Reports, CSV/JSON, audit outputs, evidence, verification results, checkpoints: `F:\AquaMind\aqua_mind_blog\report\`
- Source code, if a future separately authorized task requires edits: active authorized Git worktree, currently expected at `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

Do not create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`. Do not silently fall back to worktree paths. Do not move/copy source code between root and worktree to satisfy the artifact-path rule. If the canonical root `phase` or `report` directory is unavailable, stop and report the blocker.

Verify every output exists at its exact canonical root path and report its absolute path. Git status does not change these path rules. Do not stage or commit artifacts.

## 3. Known context to verify, not assume

The prior local P1 cleanup report stated:

- Intended source/test files:
  1. `app/posts/page.tsx`
  2. `next.config.js`
  3. `tests/seo-routes.test.ts`
  4. `tests/gsc-p1-redirects.test.ts` (new)
- Local behavior verified:
  - clean `/posts`: 200, index/follow, self-canonical;
  - five affected query URL variants: 200, noindex/follow, canonical to `/posts`, excluded from sitemap;
  - `/plants/java-moss` redirects permanently to `/plants/taxiphyllum-barbieri`;
  - `/corals/acan-lords` redirects permanently to `/corals/acan-lord`;
  - exact query-string inbound links: 0; clean `/posts` pathname inbound sources: 588;
  - sitemap: 589 URLs, no query URLs and no redirect sources.
- Local verification reported TypeScript, lint, build, and focused tests passing; full suite had existing baseline failures.
- Worktree HEAD was previously `01e867929dbdc15c1a0a1271b6bf9cba608bf883`; worktree status was previously 72 entries.
- Root checkout HEAD was previously `48148acf499714b04dcdb6af9fcee5649dd2b462`; root status was previously 545 entries.
- Existing Phase 3 and Problem Editorial changes were present and must be preserved.
- Production had not yet received this P1 cleanup; its pre-deploy checks still showed the old behavior.

All of these are historical context only. Re-inspect current state and evidence; do not rely on the counts, branch names, HEADs, or status remaining unchanged.

## 4. Required inspection

### A. Establish current Git topology and state

Inspect and record:

- `git worktree list`;
- current branch and HEAD in the root checkout;
- current branch and HEAD in `tmp\core-impl-worktree`;
- `git status --short --branch` in both;
- upstream/tracking branch information where available;
- whether either tree has staged, unstaged, or untracked changes.

Do not switch branches or change either worktree.

### B. Identify the exact P1 diff

Inspect the full diff for the four intended paths, including:
- unstaged diff;
- staged diff, if any;
- untracked file contents for the new test;
- rename/copy detection where relevant;
- file-level and hunk-level provenance where it can be established.

Do not assume every change in these four files belongs to P1. In particular, `next.config.js` and `app/posts/page.tsx` may contain unrelated or pre-existing edits.

For each changed hunk, classify it as:
- `P1 cleanup — supported by the P1 task/report`;
- `pre-existing/unrelated`;
- `uncertain — provenance cannot be established`.

Use the prior P1 report and current checkpoint as evidence if present, but inspect the actual contents. Do not infer provenance from filenames alone.

### C. Check release isolation feasibility

Determine whether the exact P1 changes can be isolated without disturbing any existing work.

- If all P1 changes are cleanly separable, describe the safest future isolation method, but do not perform it.
- If P1 and unrelated changes are mixed within a file/hunk and cannot be confidently separated, mark `BLOCKED`.
- Do not use reset/stash/clean or overwrite files to manufacture a clean state.
- Do not stage anything as a test of isolation.
- Do not include reports, evidence, checkpoints, generated files, or unrelated Phase 3 / Problem Editorial changes in the proposed source commit.

### D. Reconfirm the technical evidence without changing code

Where feasible, perform read-only checks against the current local implementation:
- inspect the five query URL handling rules;
- inspect both permanent redirect rules and their exact destinations;
- inspect sitemap exclusions and canonical behavior;
- inspect tests that cover the P1 behavior;
- inspect the latest local verification evidence and identify its timestamp/commit context.

Do not run commands that modify source, generated artifacts, lockfiles, caches tracked by Git, or project configuration. If a build/test command would write generated files, explain that risk and rely on existing evidence instead of running it.

### E. Identify outstanding risks

Explicitly check:
- whether the intended four files contain unrelated changes;
- whether there are conflicts between root checkout and worktree;
- whether any P1 source change exists outside the four intended files;
- whether test evidence corresponds to the current exact diff;
- whether the current branch and upstream make a later release path clear;
- whether any pre-existing uncommitted work could be overwritten by a future release procedure.

Do not resolve any issue in this audit.

## 5. Required outputs

Save all outputs only under:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release-audit\`

Create:

1. `P1_RELEASE_AUDIT_REPORT.md`
   - executive result: `PASS`, `PASS WITH RISKS`, or `BLOCKED`;
   - current root/worktree topology, branches, HEADs, status;
   - exact four-file diff summary;
   - per-hunk provenance classification;
   - release isolation feasibility;
   - technical evidence and its freshness;
   - risks/blockers;
   - recommended next action;
   - explicit statement that no Git/source/deploy/Sanity mutations were performed.

2. `file-and-hunk-inventory.csv`
   - path, status (staged/unstaged/untracked), change summary, hunk identifier, provenance classification, evidence, release-inclusion recommendation.

3. `release-scope.json`
   - current root/worktree branches and HEADs;
   - exact intended source paths;
   - any additional P1 paths discovered;
   - paths/hunks confidently attributable to P1;
   - unrelated/uncertain paths/hunks;
   - `isolation_feasible` boolean;
   - `release_gate` value (`PASS`, `PASS_WITH_RISKS`, or `BLOCKED`).

4. `CHECKPOINT.md`
   - audit date/time and machine/worktree inspected;
   - output inventory;
   - what remains unchanged;
   - next approval needed.

Update `F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md` with a concise dated entry only if that update can be made without overwriting or conflicting with existing work. If uncertain, do not modify it; record the proposed update in the audit report instead.

## 6. Acceptance criteria

The audit is complete only when:

- both Git worktrees and their current states are recorded;
- the four intended files have been inspected at diff/hunk level;
- all additional or unrelated changes are identified;
- release isolation feasibility is evidence-based;
- no existing work was modified, staged, hidden, or discarded;
- all report artifacts exist at the canonical root `report` path;
- the report clearly says whether a later P1-only release can proceed safely.

If any key provenance cannot be established, do not guess. Mark the gate `BLOCKED` and explain exactly what evidence or manual decision is missing.

## 7. Final response format

Return:
1. audit result (`PASS`, `PASS WITH RISKS`, or `BLOCKED`);
2. exact report directory and absolute paths of all outputs;
3. current worktree/root Git state summary;
4. whether P1-only isolation is safe;
5. what approval/action is needed next.

Do not commit, push, merge, or deploy as part of this task.
