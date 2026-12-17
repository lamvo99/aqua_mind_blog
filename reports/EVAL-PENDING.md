# EVAL — PENDING (2026-12-17)

Per protocol §1/§10 Phase 5, a fair evaluation is due only after the active Google core update completes **+ 7 days**.

Current state (verified 2026-12-17 UTC on status.search.google.com):
- January 2027 core update: **Active**, start 2026-12-16 10:00 PST.
- December 2026 core update: **Active**, start 2026-11-24 07:02 PST.

When the active update is marked complete:
1. Wait 7 days after completion.
2. Pull GSC page × query data (service account or CSV into `data/gsc/`) — currently absent, logged in `NEEDS_HUMAN.md`.
3. Compare [completion + 7 day window] vs pre-update baseline (week before start; also previous 28 days) per page group and query cluster.
4. Separate CHANGELOG changes (dates/commits) from update timing; write `reports/EVAL-<date>.md` with rises/falls, ranked hypotheses, recommended actions.
5. If any cluster loses >30% clicks/impressions: do not mass-edit; hand-review the 3 biggest losers and propose Tier-2/3 fixes.
