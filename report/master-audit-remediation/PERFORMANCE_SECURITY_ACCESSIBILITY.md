# Performance, security and accessibility

## Performance

Measured:

- Production build succeeds (`npm run build`).
- Shared First Load JS: 103 kB.
- Representative tool pages: 110–117 kB First Load JS.
- `/wiki`: 155 kB; `/posts`: 158 kB; `/species` listing: 158 kB.
- No new dependency was added.
- Lighthouse (desktop, local production build): **100 accessibility / 100 best practices / 100 SEO** on `/`, `/posts`, `/wiki`, `/finder` and `/tools/compatibility-checker`. See `evidence/lighthouse-summary.md` and the raw JSON files.
- Lighthouse (desktop, Vercel Preview): **100/100/100** on home and finder. See `evidence/preview-lighthouse-*.json`.

Not measured:

- PageSpeed Insights field data, CrUX, and real-device INP/LCP. No PSI API key is available.
- Mobile device emulation on a physical device; same-origin iframe checks covered 320/390/768/1440 widths.

Existing protections retained:

- `next/font` with `display: optional`.
- Sanity CDN images and the existing image loader.
- ISR/revalidate on listings and detail pages.
- Lazy image loading below the fold.
- Server pagination for posts and database listings.
- `htmlLimitedBots: /.*/` forces metadata into `<head>` instead of streaming it after the shell.

Remaining performance work:

- Compatibility/Finder still receive a full species projection. A compact cached index is the next step if the payload grows.
- The 218-card listing risk depends on the configured page size; verify on Preview.
- Run mobile Lighthouse and PSI before release.

## Security

Added:

- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` disabling camera, microphone, geolocation, payment and USB.
- `Strict-Transport-Security` with a two-year max-age, includeSubDomains and preload.
- Comment endpoint: control-character sanitisation plus per-IP+post fixed-window rate limit (8 requests / 10 minutes), returning `429` with `Retry-After`.
- Honeypot and pending moderation retained.

Deliberately not added:

- A strict Content-Security-Policy. The app uses inline styles, Next.js runtime scripts and Sanity Studio; a correct nonce/hash policy needs a dedicated test pass. Shipping a broken CSP would be worse than the current baseline.
- Turnstile/Upstash/Zod dependency. No provider or credential was added. The existing manual validation covers type, length and post existence.

Verified:

- Sanity write token remains server-only; no `NEXT_PUBLIC_` write token.
- No secret is printed in reports or committed.
- `npm run lint` and `npx tsc --noEmit` pass.

## Accessibility

Fixed in this pass:

- Decorative water-type and problem-category emoji are `aria-hidden`.
- Database dropdown exposes `aria-expanded`/`aria-haspopup` and closes on Escape.
- “All database” is a real link.
- Footer newsletter is a named link, not a duplicate unlabeled form.
- Difficulty context no longer exposes draft/moderation wording.
- Compatibility unit selector has an explicit `aria-label`; labels state the active unit.
- Reading time is text, not icon-only.

Retained from before:

- Skip link.
- Breadcrumb Home link with accessible name.
- Share buttons with “Share on …” names.
- Compare/save buttons with pressed state.
- Focus-visible styles.

Still needed:

- Screen-reader spot check on cards, filters and tool results.
- 200% zoom and reduced-motion pass.
- Contrast check on the amber difficulty badge and dark-mode labels.
- Touch-target check at 320 px.

## Privacy

- Cookie banner no longer offers an advertising category while no advertising scripts exist.
- Analytics/ads remain consent-gated by the existing consent store.
- Comment rate limiting stores only an in-memory key derived from IP + post slug; no comment body is logged.
- No water readings, budgets or species selections are sent to analytics by the new code.
