# Performance, security and accessibility

## Performance

Measured:

- Production build succeeds (`npm run build`).
- Shared First Load JS: 103 kB.
- Representative tool pages: 110–117 kB First Load JS.
- `/wiki`: 155 kB; `/posts`: 158 kB; `/species` listing: 158 kB.
- No new dependency was added.
- Lighthouse (desktop): **100 accessibility / 100 best practices / 100 SEO** on `/`, `/posts`, `/wiki`, `/finder`, compatibility, water interpreter and stocking review — local, Preview and production.
- Full sitemap crawl: 597/597 local, Preview and production.

Not measured:

- PageSpeed Insights field data, CrUX, real-device INP/LCP. No PSI API key is available.
- Mobile physical-device runs; widths 320/390/768/1440 were checked via same-origin iframe emulation.
- Slow-network throttling.

Existing protections:

- `next/font` with `display: optional`.
- Sanity CDN images and image loader.
- ISR/revalidate on listings/detail pages.
- Lazy loading below the fold.
- Server pagination for posts/database.
- `htmlLimitedBots: /.*/` forces metadata into `<head>`.

Remaining work:

- Compatibility/Finder still receive a full species projection; a compact cached index is the next payload optimisation.
- Verify the 218-card listing page size on Preview.
- Run mobile Lighthouse/PSI before claiming field performance.

## Security

Added/verified:

- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` disabling camera, microphone, geolocation, payment, USB.
- HSTS with two-year max-age, includeSubDomains, preload.
- Comment endpoint: control-character sanitisation, per-IP+post fixed-window rate limit, `429` + `Retry-After`; honeypot and moderation retained.
- Sanity write token remains server-only; no `NEXT_PUBLIC_` write token.
- The local Sanity token is invalid for mutation/export (HTTP 401); it is not printed or committed.

Not added:

- Strict CSP; the app uses inline styles, Next runtime scripts and Sanity Studio. A nonce/hash policy needs a dedicated validated pass.
- Turnstile/Upstash/Zod dependency; no provider/credential was configured.

Secret handling:

- `.env.local` is ignored (`.gitignore` line `.env*`).
- No secret appears in reports, logs, commits or screenshots.
- If a previously exposed token exists in shell history, rotate it; this report does not reproduce the value.

## Accessibility

Fixed/verified:

- Decorative water-type and problem-category emoji are `aria-hidden`.
- Database dropdown exposes `aria-expanded`/`aria-haspopup`; Escape closes.
- “All database” is a real link.
- Footer newsletter is a named link; one form per page.
- Difficulty context hides unreviewed draft wording.
- Compatibility unit selector has an explicit label; labels state the active unit.
- Stocking review uses native inputs, explicit units, text+icon statuses and an assumptions list.
- Reading time is text, not icon-only.
- Contrast failures found by Lighthouse were fixed (aqua-700 links/chips/tabs; removed low-contrast footer text).
- Heading order on `/posts` fixed.
- Offline warning is `role="status"` and `aria-live="polite"`.

Still needed:

- Screen-reader spot check on cards, filters, modal/tool results.
- 200% zoom and reduced-motion pass.
- Touch-target measurement on a physical device.

## Privacy

- No advertising consent is offered while no ad scripts exist.
- Analytics/ads remain consent-gated.
- Comment rate limiting keeps only an in-memory IP+post key; no body is logged.
- No water readings, budgets or species selections are sent to analytics by the new code.
- Likes/saves are explicitly disclosed as local browser storage.
