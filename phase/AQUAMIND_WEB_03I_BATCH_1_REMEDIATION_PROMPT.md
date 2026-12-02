# AQUAMIND — WEB-03I BATCH 1 REMEDIATION PROMPT
## P1: Nitrate body links + breadcrumb accessible name

**Mode:** controlled remediation in `tmp/core-impl-worktree`  
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`  
**Source QA:** `report/AQUAMIND_WEB_03I_FINAL_QA.md`  
**Checkpoint:** `report/AQUAMIND_WEB_03_CHECKPOINT.md`

## 0. Authorization boundary

The user authorized starting Batch 1 work. This authorizes implementation work and preparation of the exact Sanity mutation proposal. It does **not** authorize:
- Any Sanity write before a separate explicit approval of the exact three rows/patch payload.
- Commit, push, merge, rebase, reset, clean, stash, deploy, production release, or publishing.
- Any changes outside the two findings in this prompt.
- Fixing global search, cookie banner, contrast, heading order, duplicate links, sitemap, `/styles`, editorial relationships, malformed post slug, or test debt.

Do not infer additional approval from this prompt.

## 1. Mandatory preflight — STOP on any failure

1. Read the current `report/AQUA_BLOG_CURRENT_STATE.md`, WEB-03I final QA report, WEB-03 checkpoint, and applicable project SPEC/gate documents.
2. Verify:
   - Worktree is `tmp/core-impl-worktree`.
   - HEAD is exactly `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
   - `origin/main` matches the baseline.
   - The known WEB-03C/D/E/F/G carry-over changes are present and preserved.
   - Root checkout's pre-existing dirty state remains untouched.
   - No unapproved changes have appeared since WEB-03I.
3. Record the complete worktree status before editing.
4. If baseline, branch, worktree, credentials, Sanity document identity, or scope differs, stop and report BLOCKED. Do not repair or reset anything.

## 2. Finding QA-I-05 — breadcrumb accessible name (code)

**Authorized implementation scope:** add an accessible name to the breadcrumb home link only.

QA evidence: the first anchor in `<nav aria-label="Breadcrumb">` links to `/` and contains only an SVG, so it has no accessible name. The fix should use either:
- `aria-label="Home"` on that anchor, or
- visually-hidden text `Home` inside the anchor.

Choose the smallest approach consistent with the existing component conventions. Do not alter the icon's visual appearance, layout, destination, breadcrumb labels, structured data, or other navigation.

### Required checks
- Add/update a focused test proving the home breadcrumb link has accessible name `Home`.
- Run the focused breadcrumb/component tests.
- Run TypeScript, lint, and production build.
- Run an accessibility check on representative routes and verify the breadcrumb `link-name` violation is cleared.
- Verify keyboard focus remains visible and mobile layout is unchanged.
- Inspect the diff to confirm only the breadcrumb component and its directly relevant test(s) changed for this finding.

If the focused test infrastructure or implementation requires unrelated changes, stop and report rather than expanding scope.

## 3. Finding QA-I-01 — three malformed Sanity markDefs (read-only preflight only)

**Do not write to Sanity in this run.** First perform a fresh read-only preflight and prepare an exact mutation proposal for user review.

Target post:
- `_id`: `eb448f6d-5721-47bc-ad91-ae72eb0f2785`
- Route: `/posts/why-is-my-aquarium-nitrate-always-high`

The WEB-03I report identified these exact block/markDef pairs and stored hrefs:

| Block key | markDef key | Current href | Proposed href |
|---|---|---|---|
| `e8a716e87c53` | `ba0ec710e0df` | `www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter` | `https://www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter` |
| `ae1362f30201` | `8418662dc151` | `www.aquamind.life/posts/cloudy-aquarium-water` | `https://www.aquamind.life/posts/cloudy-aquarium-water` |
| `12d70026ccbb` | `3b3b20d22d50` | `www.aquamind.life/posts/new-tank-syndrome` | `https://www.aquamind.life/posts/new-tank-syndrome` |

Fresh preflight requirements:
1. Fetch the published document by exact `_id`, using read-only access and `useCdn:false`.
2. Confirm the document is still the intended post and all three exact block keys, markDef keys, and current href values match the table.
3. Confirm each proposed destination resolves to the intended published post and returns HTTP 200 in the current production build/environment.
4. Confirm no duplicate markDef key ambiguity and no other malformed links in scope.
5. Produce the exact minimal patch payload, showing only the three `href` replacements. Preserve all other document fields, block content, annotations, ordering, and publication state.
6. Record the document `_rev` observed during preflight.

**STOP after the read-only preflight.** Do not call any Sanity mutation/patch/transaction API. Report the three exact rows and proposed patch, and request explicit approval of this exact payload. If any value differs from the table, do not guess or adapt; stop and report BLOCKED.

## 4. Regression and safety checks

After the breadcrumb code change and before finishing:
- Confirm the Sanity document was not modified.
- Confirm no schema, Portable Text renderer, URL, redirect, canonical, sitemap, metadata, content, or publication changes.
- Run focused tests, `tsc`, lint, production build, and the relevant accessibility checks.
- Run full tests with `--maxWorkers=2` if practical. Compare against WEB-03I baseline: 564 tests / 559 pass, five known failures and the known `search.test.ts` suite error. Do not “fix” these in this batch.
- Check `git diff --check`, inspect full diff, and verify worktree changes are limited to the breadcrumb component/test plus report/checkpoint updates.
- Preserve all WEB-03C through WEB-03G carry-over changes.

## 5. Reporting and checkpoint

Update:
- `report/AQUAMIND_WEB_03I_BATCH_1_REMEDIATION.md` (create)
- `report/AQUAMIND_WEB_03_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`

The report must separate:
1. QA-I-05 implementation and verification.
2. QA-I-01 read-only preflight and exact proposed Sanity patch.
3. Tests and any baseline failures.
4. Exact changed files and diff summary.
5. Worktree/HEAD status.
6. Explicitly state: no Sanity write, no commit/push/deploy.

Set Batch 1 status to **PARTIAL — CODE FIX COMPLETE; SANITY PATCH AWAITING ROW-LEVEL APPROVAL** if the breadcrumb fix passes and the Sanity preflight is successful. If any gate fails, stop and mark BLOCKED with evidence.

## 6. Absolute stop conditions

Stop immediately on:
- Any failed mandatory SPEC/preflight gate.
- Baseline drift or unexpected dirty-state change.
- Target document/keys/hrefs mismatch.
- Destination post not published or not HTTP 200.
- Need for schema, renderer, URL, metadata, or unrelated component changes.
- Any request to perform an unapproved Sanity write or production action.

No commit, push, merge, deploy, publish, or production mutation.
