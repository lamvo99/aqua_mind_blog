# AQUAMIND — Phase 2 Commit & Push to `main`

## Authorization
The user explicitly approved:
- Commit all approved Phase 2 implementation changes currently present in `tmp/core-impl-worktree`.
- Push that commit to `origin/main`.

This authorization does **not** include deployment, Sanity writes, schema/content changes, or Phase 3 implementation.

## Known starting state (must re-verify; do not assume)
- Worktree: `tmp/core-impl-worktree`
- HEAD: `b4a467b2a97df0e857ae4014bfe510bef96b1b63` (`b4a467b`)
- HEAD is detached.
- Phase 2 implementation report says 13 modified tracked files + 5 new files.
- Root checkout is separate and has pre-existing changes; it must remain untouched.
- Phase 2 validation: TypeScript, lint, build pass; 585 tests / 580 pass, with the same 5 known baseline failures and `search.test.ts` suite-level error.

## Mandatory safety preflight
1. Operate only in `tmp/core-impl-worktree`. Resolve its absolute path and verify it is the intended worktree.
2. Run and record:
   - `git status --short`
   - `git rev-parse HEAD`
   - `git branch --show-current`
   - `git worktree list`
   - `git remote -v`
3. Confirm the worktree contains only the Phase 2 changes described in `report/AQUAMIND_DATABASE_PHASE_2_IMPLEMENTATION.md` and its related Phase 2 checkpoint/current-state updates.
4. Confirm no user changes unrelated to Phase 2 are present. Do not discard, reset, stash, clean, or overwrite anything.
5. Confirm the root checkout remains untouched.
6. Fetch `origin` and record `git rev-parse origin/main`.
7. Confirm the current detached HEAD is an ancestor of `origin/main` OR exactly equals `origin/main`. If remote main has diverged in a way that makes a normal fast-forward push unsafe, STOP and report. Do not rebase, merge, cherry-pick, force-push, or rewrite history without further approval.
8. If any preflight check fails or unexpected files/changes are found, STOP before staging or committing.

## Commit procedure
1. Re-run the relevant Phase 2 verification before commit if practical:
   - `npm run typecheck` (or the repository's documented equivalent)
   - `npm run lint`
   - `npm run build`
   - full test command
   Use the actual package scripts; do not guess. Report the known baseline failures accurately. Do not claim the full suite is green.
2. Review the full diff, including untracked files (`git diff`, `git diff --cached`, and inspect each new file).
3. Stage only the verified Phase 2 files. Do not use a blanket `git add -A` unless the full status has been verified to contain exclusively those Phase 2 files.
4. Commit with message:
   `feat(database): complete phase 2 discovery and listing integrity`
5. Record the new commit SHA and `git status --short`. Confirm the worktree is clean.

## Push procedure
1. Push normally, without force:
   `git push origin HEAD:refs/heads/main`
2. If rejected because `origin/main` advanced, STOP. Do not force-push, rebase, merge, or retry with history rewriting. Report the rejection and the relevant SHAs for a new decision.
3. After a successful push, fetch `origin` and verify:
   - `git rev-parse origin/main` equals the new Phase 2 commit SHA.
   - `git ls-remote origin refs/heads/main` reports that same SHA, if network access permits.
4. Do not deploy. Do not run production mutations.

## Required final report
Provide:
- Worktree path and branch state.
- Exact files committed (13 modified + 5 new expected; list actual).
- Commit SHA and commit subject.
- Push result and verified `origin/main` SHA.
- Verification results, including the 5 known failing tests and `search.test.ts` suite error if still present.
- Confirmation that root checkout was untouched.
- Explicit statement: no deploy, no Sanity writes, no schema/content changes.

If the commit or push cannot be completed safely, leave the repository state intact and explain precisely where it stopped. Never claim success without command output confirming it.
