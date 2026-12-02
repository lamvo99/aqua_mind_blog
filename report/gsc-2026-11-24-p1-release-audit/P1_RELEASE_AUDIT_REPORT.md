# GSC P1 Release Audit — Read-Only Gate

**Audit date:** 2026-11-24  
**Gate result:** **PASS WITH RISKS**  
**Release isolation feasible:** **YES**, for the four P1 source/test paths only  
**Release performed:** **NO**

---

## 1. Executive result

The P1 cleanup is cleanly separable from the unrelated Phase 3 / Problem Editorial work in the active worktree. A future release can stage only these four paths:

1. `app/posts/page.tsx`
2. `next.config.js`
3. `tests/seo-routes.test.ts`
4. `tests/gsc-p1-redirects.test.ts`

No staging, commit, push, merge, deploy, Sanity write, or source modification was performed during this audit.

The gate is **PASS WITH RISKS** because:

- isolation is technically clean, but the worktree contains unrelated uncommitted work that must be excluded;
- the root checkout is on an older dirty branch and is not the release source;
- local evidence is strong, but production still runs the prior deployment;
- apex host normalization adds a platform-level redirect hop for apex legacy URLs.

---

## 2. Git topology and current state

| Item | Root checkout | Active worktree |
|---|---|---|
| Path | `F:\AquaMind\aqua_mind_blog` | `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree` |
| Branch | `main` | detached HEAD |
| HEAD | `48148acf499714b04dcdb6af9fcee5649dd2b462` | `01e867929dbdc15c1a0a1271b6bf9cba608bf883` |
| Upstream | `origin/main` | none |
| Ahead/behind | **behind 10** | **0/0 vs `origin/main`** |
| Staged files | 0 | 0 |
| Status entries | 545 before audit outputs | 72 |
| Release suitability | Not suitable; older dirty checkout | Suitable source, but contains unrelated dirty work |

`git worktree list`:

- `F:/AquaMind/aqua_mind_blog` — `48148ac [main]`
- `tmp/core-impl-worktree` — `01e8679 (detached HEAD)`
- baseline/release worktrees — `b6ca8c8` (unrelated)

The worktree HEAD exactly equals `origin/main`; a later P1-only commit would have a clean fast-forward parent.

---

## 3. Exact four-file diff and hunk provenance

### 3.1 `app/posts/page.tsx` — unstaged, P1

| Hunk | Change | Classification |
|---|---|---|
| `@@ -17 +17 @@` | Adds `search` to metadata `searchParams` type | P1 cleanup |
| `@@ -20,0 +21,3 @@` | Adds `hasQueryFilter` for category/group/search | P1 cleanup |
| `@@ -45 +48 @@` | Applies `noindex, follow` when paginated or query-filtered | P1 cleanup |

No unrelated hunk. Clean `/posts` still has no robots override and remains indexable/self-canonical.

### 3.2 `next.config.js` — unstaged, P1

| Hunk | Change | Classification |
|---|---|---|
| `@@ -20,0 +21,10 @@` | Adds `/plants/java-moss` → `/plants/taxiphyllum-barbieri` and `/corals/acan-lords` → `/corals/acan-lord` permanent redirects | P1 cleanup |

The existing `/tools/setup-planner` redirect and `distDir` setting are pre-existing context and are not changed by P1.

### 3.3 `tests/seo-routes.test.ts` — unstaged, P1

| Hunk | Change | Classification |
|---|---|---|
| `@@ -117,0 +118,19 @@` | Adds query noindex/canonical tests, encoded/decoded category cases, search placeholder case, and filtered-render regression | P1 cleanup |

No existing test was removed or rewritten.

### 3.4 `tests/gsc-p1-redirects.test.ts` — new file, P1

Whole-file new test covering:

- Java Moss redirect destination and permanence;
- Acan Lords redirect destination and permanence;
- no redirect loops/self-redirects;
- preservation of the existing setup-planner redirect.

Classification: **P1 cleanup**.

### 3.5 Additional P1 paths

**None.** No additional source/test/config file contains a P1 change.

### 3.6 Unrelated / pre-existing paths

| Path | Classification | Evidence |
|---|---|---|
| `package.json` | pre-existing/unrelated | Only adds Phase 3 `audit:phase3` script |
| `report/AQUA_BLOG_CURRENT_STATE.md` | pre-existing/unrelated | Phase 3 / Editorial / earlier GSC sections |
| `lib/phase3-data-quality.ts` | pre-existing/unrelated | Untracked Phase 3 helper |
| `report/phase-3/` | pre-existing/unrelated | Phase 3 artifacts |
| `report/problem-editorial-triage/` | pre-existing/unrelated | Editorial artifacts |
| `scripts/phase3/` | pre-existing/unrelated | Phase 3 scripts |
| `scripts/problem-triage/` | pre-existing/unrelated | Editorial scripts |
| `tests/phase3-data-quality.test.ts` | pre-existing/unrelated | Phase 3 test |
| `report/AQUAMIND_DATABASE_PHASE_3_IMPLEMENTATION.md` | pre-existing/unrelated | Phase 3 report |
| `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md` | pre-existing/unrelated | Phase 3 checkpoint |

These must **not** be included in a P1 source commit.

---

## 4. Release isolation feasibility

**Feasible: YES.**

Safest future method, not performed here:

1. From the active worktree at `01e8679`, stage exactly the four P1 paths.
2. Do not stage `package.json`, `report/AQUA_BLOG_CURRENT_STATE.md`, Phase 3 files, Editorial files, or report artifacts.
3. Review `git diff --cached --stat` and `git diff --cached` against this audit.
4. Commit and push only after explicit release approval.
5. Do not use the root checkout; it is 10 commits behind and dirty.

No file/hunk is mixed in a way that requires reset, stash, clean, or overwrite. No staging was performed as a test.

---

## 5. Technical evidence and freshness

### Query handling

- `app/posts/page.tsx` detects non-empty `category`, `group`, or `search` values from Next.js decoded `searchParams`.
- Query variants get `robots: { index: false, follow: true }` and canonical `/posts`.
- Clean `/posts` keeps no robots override.
- Query URLs are not added to sitemap.
- Tests cover encoded and decoded category values, search placeholder, ordinary search, and filtered rendering.

### Redirects

- Sanity read-only evidence:
  - Java Moss record `J1Tx0fWCuGNPno99A7KvLg`, name “Java Moss”, slug `taxiphyllum-barbieri`.
  - Acan Lord record `1z8rQFHeojDMTUo2hXSXLR`, name “Acan Lord”, slug `acan-lord`.
- Local verification: both legacy paths show `308 -> 200` and final self-canonical 200.
- No redirect loops or self-redirects.

### Sitemap and local verification

- Local sitemap: **589 URLs**, **0 query URLs**, no redirect source URLs.
- Latest local verification file: `report\gsc-2026-11-23-p1-cleanup\local-verification.json`, generated 2026-11-24 from the current P1 build.
- Full suite: **622 tests / 617 pass**; same five baseline failures plus `search.test.ts` suite error; no new failure.
- Focused P1 tests: 37 pass.
- TypeScript, lint, and build passed.

### Production

Read-only production checks still show the prior deployment:

- `/posts?category=...`: 200, `index, follow`.
- `/plants/java-moss`: 404.
- `/corals/acan-lords`: 404.

P1 is **not live**; no deployment was performed.

---

## 6. Risks / blockers

1. **Unrelated dirty work in the worktree:** a future release must stage only the four P1 paths. A blanket `git add -A` would include Phase 3 / Editorial work.
2. **Root checkout is unusable for release:** it is on `main` at `48148ac`, dirty and behind `origin/main` by 10 commits.
3. **Production is pre-P1:** live URL behavior is still old until a separate authorised deploy.
4. **Apex host hop:** apex legacy URLs may produce `apex -> www -> final path`; `www` legacy URLs produce one path redirect. This is Vercel host normalization, not a loop.
5. **Evidence is local:** no post-deploy live verification exists yet.

No blocker prevents a P1-only release. The gate is **PASS WITH RISKS**, not BLOCKED.

---

## 7. Recommended next action

Obtain explicit approval to:

1. stage exactly the four P1 paths;
2. run the focused/full checks once more if desired;
3. commit and push a P1-only commit;
4. deploy production separately;
5. verify the six affected URL behaviors live.

Do not include reports, checkpoints, generated evidence, `package.json`, Phase 3, or Problem Editorial work in the source commit.

---

## 8. Safety statement

- No source, test, config, dependency, lockfile, or Git metadata was modified.
- No staging, commit, amend, cherry-pick, merge, rebase, reset, stash, clean, or checkout.
- No push, deploy, Vercel setting, Sanity, content, or schema change.
- No existing work was hidden, deleted, moved, or overwritten.
