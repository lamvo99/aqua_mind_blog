# Git workflow

## Branch model

| Branch | Purpose | Deploy target |
| --- | --- | --- |
| `main` | Production-ready history only | Production |
| `develop` | Integration of completed features not yet released | Preview / QA |
| `feat/<name>` | One feature or fix | Preview |

`main` is not a development branch. Do not commit feature work directly to `main`.

## Start a feature

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feat/<short-name>
```

If the working tree is dirty, stop. Review, commit or preserve the changes before switching. Never use `git reset --hard`, `git clean -fd`, or `git checkout -- .` to make a branch switch possible.

## Commit and merge

```bash
git status --short --branch
git add <intended-files>
git diff --cached
git commit -m "feat: <description>"
git switch develop
git merge --no-ff feat/<short-name>
```

Run the relevant tests, typecheck, lint and build after the merge. Push `develop` for Preview QA.

## Resolve conflicts

1. Merge `develop` into the feature branch, not the other way around.
2. Resolve one file at a time; keep both sides only when both changes are intended.
3. Re-run the focused tests, then the full suite.
4. Never discard a conflict side blindly.

```bash
git switch feat/<short-name>
git merge develop
# resolve conflicts
git add <resolved-files>
git commit
```

## Release

```bash
git switch develop
git pull --ff-only origin develop
git switch main
git pull --ff-only origin main
git merge --no-ff develop
# run release verification
git push origin main
```

Production deployment is triggered by `main`. Do not push `main` for documentation-only or experimental work.

## Worktrees

Do **not** create a worktree for every feature. Use the primary working directory and Git branches.

A temporary worktree is allowed only when genuinely needed, for example:
- two independent tasks must run at the same time;
- a clean checkout is required while the primary tree contains protected uncommitted work;
- a one-time migration needs a clean tree.

Rules for an exceptional worktree:

```bash
git worktree add <path-outside-repo-tmp> <branch>
# do the work, commit and push
git worktree remove <path-outside-repo-tmp>
git worktree prune
```

- Place it outside the repository, or in a controlled directory that is not a long-lived `tmp` dump.
- Do not duplicate `node_modules` or `.next` when a junction/symlink or install-on-demand is enough.
- Remove it immediately after the task is complete.
- Never leave stale worktrees registered.

Check for stale worktrees:

```bash
git worktree list --porcelain
git worktree prune
```

## Before switching branches

```bash
git status --short --branch
git worktree list
git branch -vv
```

Stop if there are uncommitted files you do not understand.

## Protect uncommitted work

- Commit intended changes on a feature branch.
- Export a patch for work that must not be committed yet:

```bash
git diff > <backup-path>/work-in-progress.patch
git diff --cached > <backup-path>/staged.patch
```

- Back up untracked files separately; they are not included in `git diff`.
- Never delete a worktree or directory until its commits are pushed or its patches/untracked files are archived.

## Destructive commands

Do not run these without explicit verification and a backup:

- `git reset --hard`
- `git clean -fd` / `git clean -fdx`
- `git checkout -- .`
- `git restore --source=... --worktree`
- `git push --force` / `--force-with-lease`
- branch deletion with `-D`
- `Remove-Item -Recurse` on a repository or worktree path

Prefer `git switch`, `git merge --no-ff`, `git worktree remove`, and targeted file operations.

## Repository hygiene

- Generated output (`.next`, `node_modules`, test artifacts, screenshots, browser profiles) stays out of Git.
- Reports/evidence belongs in the repository's report/docs structure or an external archive, not in a permanent `tmp` folder.
- A temporary directory must have an owner, a purpose and a removal date.
