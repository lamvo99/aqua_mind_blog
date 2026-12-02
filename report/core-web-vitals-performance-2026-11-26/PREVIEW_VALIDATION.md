# PREVIEW VALIDATION — Core Web Vitals

**Task:** `AQUAMIND_CWV_COMMIT_PUSH_PREVIEW_TASK_2026-11-26`
**Date:** 2026-11-26
**Commit:** `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b`
**Branch:** `feat/core-web-vitals-2026-11-26`
**Status:** **PUSH OK — PREVIEW DEPLOYED — LIGHTHOUSE BLOCKED BY VERCEL SSO**

---

## 1. Commit and push

| Item | Value |
|---|---|
| Base commit | `2af845c98b610daa340cd02fbb86e0c61db1ed25` (`origin/main`) |
| Staged file | `app/layout.tsx` only |
| Commit | `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` |
| Message | `fix: prevent footer layout shift` |
| Parent | `2af845c` |
| Diff | 1 file changed, 1 insertion(+), 1 deletion(-) |
| Push | `git push -u origin feat/core-web-vitals-2026-11-26` |
| Remote head | `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b refs/heads/feat/core-web-vitals-2026-11-26` |
| Force push | none |
| Local vs remote | `0 0` (in sync) |
| Worktree after commit | clean (no remaining changes) |

Note: the branch's upstream originally pointed at `origin/main` because the worktree was created with `git worktree add -b ... origin/main`. The push was run with an explicit branch refspec so nothing was pushed to `main`; upstream is now `origin/feat/core-web-vitals-2026-11-26`.

---

## 2. Vercel Preview deployment

Evidence: `evidence/preview-github-deployment.json`, `evidence/preview-github-deployment-status.json`, `evidence/preview-github-combined-status.json`.

| Item | Value |
|---|---|
| Provider | Vercel (`vercel[bot]`) |
| GitHub deployment id | `8090420633` |
| Environment | `Preview` |
| Deployed SHA | `5d7ea8fad5bc0aaef80a5b578a6265a62cfdb04b` (matches pushed commit) |
| State | `success` — "Deployment has completed" |
| Created | `2026-11-26T16:13:28Z` |
| Ready | `2026-11-26T16:13:29Z` |
| Preview URL | `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app` |
| Production environment flag | `false` |

The GitHub combined status for the commit is `success` with context `Vercel`.

---

## 3. Preview checks — PARTIALLY BLOCKED

### 3.1 Deployment-content verification — PASSED

After the user signed in to Vercel in the OpenCode in-app browser, the Preview page loads and the rendered DOM confirms the fix is live:

| Check | Preview (5d7ea8f) | Production (2af845c) |
|---|---|---|
| `<main id="main-content">` class | `flex-1 min-h-[calc(100vh-4rem)]` | `flex-1` |
| Page title / H1 | correct | correct |
| Canonical | `https://www.aquamind.life` | `https://www.aquamind.life` |

This is direct evidence that the Preview deployment is serving the pushed commit.

### 3.2 CWV measurement — BLOCKED twice

**a) Lighthouse CLI cannot authenticate.** Anonymous requests (curl and Lighthouse) still get:

```text
302  /
302  /posts/20-30l-nano-aquarium-the-perfect-choice-for-beginner
302  /category/aquarium-care
302  /search?q=shrimp
302  /tools/reef-dosing
302  /posts
```

`Location: https://vercel.com/sso-api?...` — Vercel Deployment Protection (Vercel Authentication). The signed-in session lives in the OpenCode in-app browser's cookie jar; it is not available to the local Lighthouse process. No `VERCEL_TOKEN`, CLI auth file, `VERCEL_AUTOMATION_BYPASS_SECRET`, or `.vercel` project link exists in this environment.

**b) The in-app browser cannot paint.** The desktop window is not visible/occluded on the server, so the Preview page never produces frames:

- `performance.getEntriesByType('paint').length === 0`
- no `largest-contentful-paint` entries
- `browser.screenshot` fails with “Screenshot needs a visible tab … keep its desktop window open”
- the streamed page body stays in the pre-hydration skeleton (`main` inner text `Loading...`)

Therefore LCP/CLS/TBT cannot be measured from that browser either.

The following remain **not executed**: Preview Lighthouse mobile and desktop for the six routes, preview SEO smoke, and the visual checks (search results fully loaded before measurement, footer scroll behaviour, cookie-consent presentation).

---

## 4. What is confirmed vs not confirmed

| Claim | Status |
|---|---|
| One-line fix committed and pushed | **Confirmed** |
| Preview deployment built for the exact commit | **Confirmed** (GitHub deployment id 8090420633) |
| Preview reports `success` / ready | **Confirmed** |
| Preview serves the new markup | **Confirmed** — `min-h-[calc(100vh-4rem)]` present in Preview DOM |
| Preview CLS ≈ 0 | **Not measured** |
| Preview LCP/TBT/score | **Not measured** |
| Production deployed | **No** — production is still `2af845c`, `<main class="flex-1">` |
| Field CWV / INP improvement | **Not claimed** — no field data |

---

## 5. Required unblock (for a follow-up run)

Any one of the following, provided by an authorized person, unblocks Preview Lighthouse:

1. **Shareable link (easiest).** In Vercel → the deployment → **Share**, create a link for "Anyone with the link" and send the full URL. Lighthouse can load that URL directly.
2. **Protection Bypass for Automation.** Vercel → Project → Settings → Deployment Protection → *Protection Bypass for Automation* → generate, then provide the secret. Lighthouse will send `x-vercel-protection-bypass: <secret>` via `--extra-headers`.
3. **Temporary host allowance / disable protection** for this preview only, then restore it afterwards.
4. **Session cookie** `_vercel_jwt` copied from DevTools → Application → Cookies for the preview host (least preferred; treat as a credential).

After unblocking, re-run Lighthouse mobile + desktop for the six routes against the Preview URL, confirm search results have loaded before measuring, and append results here. Until then, the local production-build lab comparison in `BEFORE_AFTER.md` remains the only measured CWV evidence for this change.
