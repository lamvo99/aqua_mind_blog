# Requirements Gap Matrix — AquaMind Content Production Pipeline (Phase 0)

**Legend:** `Existing` = reusable as-is; `Partial` = some code/convention exists but needs extension; `Missing` = must be built; `Blocked` = needs an external decision/credential.

---

## 1. Functional requirements

| Requirement | Current state | Gap / planned work | Phase | External dependency |
|---|---|---|---|---|
| FR-01 Topic plan management | `Missing` | `.xlsx` importer, preview, duplicate report, source-row preservation, unknown-column preservation, topic search/filter, manual topic entry | 2 | XLSX parser dependency |
| FR-02 Production run | `Missing` | Run lifecycle, pause/resume/cancel/retry, active-run rule, idempotency keys, stage versioning | 3 | PostgreSQL |
| FR-03 Strategy generation | `Missing` | OpenAI adapter, versioned prompt, JSON schema validation, strategy artifact, Claude brief | 5 | `OPENAI_API_KEY` |
| FR-04 Claude Body drafting | `Missing` | Anthropic adapter, research-needed state, image-brief schema, manual draft fallback | 5 | `ANTHROPIC_API_KEY` |
| FR-05 Editorial review/rewrite | `Missing` | OpenAI editorial audit + rewrite, fact classifications, freshness, AI-generic cleanup, SEO/trust/monetization audits | 5 | `OPENAI_API_KEY` |
| FR-06 First-hand evidence | `Missing` | Evidence CRUD, source/date/context/usable-in-article flags, `[EDITORIAL OPPORTUNITY]` display | 3 | PostgreSQL |
| FR-07 Visual management | `Missing` | Image brief review, AI/real/no-image decisions, provenance/rights, manual upload, Main/OG selection | 6 | Image provider optional |
| FR-08 Metadata/internal linking | `Missing` | Metadata artifact, real Sanity category/tag/related-post queries, slug collision check, SEO fields | 5/7 | Sanity read token |
| FR-09 Sanity integration | `Partial` | Existing Sanity client/schema; need mapping layer, Portable Text conversion, draft create/update, read-back, revision conflict detection | 7 | Sanity staging dataset |
| FR-10 Approval and audit | `Missing` | G0–G6 gates, immutable artifacts, approval binding to hash, invalidation, audit events | 3 | PostgreSQL |
| FR-11 Dashboard/observability | `Missing` | Private dashboard, topic/run/artifact views, usage/errors/audit, JSON/Markdown export | 1/3/8 | Auth + DB |

---

## 2. Non-functional requirements

| Requirement | Current state | Gap / planned work |
|---|---|---|
| Server-side API keys | `Partial` (Sanity token server-only) | Add server-only provider config; never `NEXT_PUBLIC_`; redact logs |
| Durable state | `Missing` | PostgreSQL + migrations + repositories + outbox |
| Recoverable workflows | `Missing` | Stage state machine, retries, manual resume, idempotency |
| Structured logs | `Partial` (console logs) | Correlation IDs, redaction, safe error codes |
| Rate limiting | `Partial` (`lib/rate-limit.ts`) | Reuse for admin; document serverless limitation |
| Timeouts/payload limits | `Missing` | Provider timeouts, upload size limits, request size limits |
| Accessibility/responsive | `Partial` (public UI is accessible) | Admin dashboard must be accessible and desktop-first |
| No hard-coded model names | `Missing` | Provider/model env + adapter interfaces |
| TypeScript strictness | `Existing` | Keep `strict: true` |
| Automated tests | `Existing` for public site; `Missing` for pipeline | Add unit/integration/component/E2E/security tests |

---

## 3. Architecture components

| Component | Current state | Gap |
|---|---|---|
| Next.js dashboard | `Missing` | Add `/admin` shell + pages; conditional chrome; noindex |
| Next.js domain layer | `Missing` | `lib/acpp/**` services |
| PostgreSQL | `Missing` | `pg` + migrations + typed repositories |
| n8n | `Missing` | Signed webhook contract + inline fallback; Phase 4 |
| OpenAI adapter | `Missing` | Phase 5 |
| Anthropic adapter | `Missing` | Phase 5 |
| Image provider adapter | `Missing` | Phase 6; manual fallback |
| Sanity mapping | `Partial` | Phase 7 |
| Object storage | `Missing` (not required MVP) | Use DB/Sanity assets for MVP; document later |
| Audit log | `Missing` | Phase 3 |
| Outbox/event dispatch | `Missing` | Phase 3 |

---

## 4. Security requirements

| Requirement | Current state | Gap |
|---|---|---|
| Dashboard auth | `Missing` | Basic Auth in active `middleware.ts`; server-side mutation guards |
| Studio auth | **Broken** (`proxy.ts` inactive) | Fix active middleware after owner confirmation |
| Secret isolation | `Partial` | Add server config module; no secrets in client/logs |
| CSRF | `Missing` | Same-origin checks for admin mutations |
| Rate limits | `Partial` | Reuse in-memory limiter; add provider/edge limits later |
| Sanity safety | `Partial` | Draft-only mapping, no publish, read-back, revision conflict |
| Image rights | `Missing` | Rights/provenance gate; block unapproved uploads |
| Upload validation | `Missing` | MIME/size limits, safe filenames, no executable content |
| XSS | `Partial` (React escaping) | Never render raw model HTML; sanitize if rich text is previewed |

---

## 5. Test requirements

| Test layer | Current state | Gap |
|---|---|---|
| Workbook parsing | `Missing` | Fixture test against reference workbook counts |
| State machine | `Missing` | Gate enforcement, invalidation, stale approvals, idempotency |
| AI adapters | `Missing` | Golden fixtures, invalid JSON repair, no invented claims/links |
| Images | `Missing` | One decision per brief, rights blocking, alt text |
| Sanity mapping | `Missing` | Portable Text conversion, refs, slug collision, no publish, revision conflict |
| Security | `Missing` | Auth boundary, secret exposure, HMAC replay, upload/XSS |
| E2E | `Missing` | Staging Sanity + PostgreSQL |

---

## 6. Phase readiness

| Phase | Ready to implement? | Reason |
|---|---|---|
| 0 Audit | **Done** | Reports written |
| 1 Dashboard foundation | `Partial` | Can implement with Basic Auth + DB schema; real DB blocked |
| 2 Excel import | `Partial` | Can implement with `exceljs`; no external credential |
| 3 State machine/approvals | `Blocked` for real integration | Needs PostgreSQL |
| 4 n8n | `Blocked` | Needs n8n URL/secret; inline fallback can be built |
| 5 AI stages | `Blocked` for live calls | Needs provider keys; adapters/fixtures can be built |
| 6 Visuals | `Partial` | Manual/no-image paths can be built; AI provider optional |
| 7 Sanity Draft | `Blocked` for E2E | Needs staging Sanity dataset; mapping can be built/tested with mocks |
| 8 E2E/release | `Blocked` | Needs DB + staging Sanity + provider/n8n decisions |

---

## 7. Safe implementation order once decisions are made

1. **Phase 1:** auth, admin shell, DB schema/repositories, audit service, config flags.
2. **Phase 2:** workbook import and topic library.
3. **Phase 3:** run state machine, approvals, invalidation, outbox.
4. **Phase 4:** n8n signed contract + inline fallback.
5. **Phase 5:** OpenAI/Anthropic adapters and stage prompts.
6. **Phase 6:** visuals and rights gate.
7. **Phase 7:** Sanity mapping and draft write (staging only).
8. **Phase 8:** E2E, monitoring, runbook.

Do not attempt Phases 3–8 against `production` Sanity. Use `staging` and a real PostgreSQL database.
