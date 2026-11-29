# UI/UX QA

## Scope

Verified in this pass:

- Server-rendered HTML on the local production build at `http://localhost:3001`.
- Canonical, metadata, H1 and loading-placeholder checks on 17 representative routes.
- Component-level tests for labels, footer newsletter CTA, difficulty context, comments and units.
- Unit and full-suite regression.

Not verified in this environment:

- Real-device touch targets, screen-reader output and field CrUX data. Mobile widths were checked via same-origin iframe emulation, not a physical device.
- Interactive result states of every calculator were not individually Lighthouse-audited.

Verified on the Vercel Preview:

- Preview `8148071356` accessed with the automation bypass; 17 routes return 200 without SSO.
- No console errors and no horizontal overflow on the checked routes.

Verified in the in-app browser:

- Lighthouse desktop: 100 accessibility / 100 best practices / 100 SEO on local home, `/posts`, `/wiki`, `/finder` and the compatibility checker.
- Preview Lighthouse: 100/100/100 on home and finder.
- Preview routes `/`, `/posts`, `/wiki`, `/finder`, `/tools/compatibility-checker`: no console errors.
- Horizontal overflow: none at 320/390/768/1440 on five key routes, and none at 320 on 18 additional routes.
- Finder interaction advanced from step 1 to step 2, with no console errors.

## Changes and expected effect

| Area | Before | After |
| --- | --- | --- |
| Home hero | H1 concatenated brand + tagline | Separate descriptive H1 and tagline line |
| Home cadence | “knowledge every day” | “guides from the AquaMind library” |
| Newsletter | Footer form + home/article form | One form per page; footer is a CTA to `/#newsletter` |
| Database menu | JS-only dropdown | `aria-expanded`, keyboard/Escape close, “All database” link |
| Finder | “Find Your Perfect Match” | “Aquarium Stocking Finder” with server-rendered criteria and ranking copy |
| Finder/wiki/tool pages | “Loading…” fallbacks | Data awaited server-side; no loading copy in HTML |
| Database cards | Fish icon for every entity; raw enums | Type-specific icons; human water/difficulty/category labels |
| Filters | Alphabetical difficulty | Rank order (Beginner → Expert) |
| Difficulty context | “Draft context — not approved”, “stored difficulty” | Hidden until reviewed; reader-facing wording only |
| Reading time | Always “1 min read” | Real body-text estimate; hidden when unknown |
| Cookie banner | Advertising category with no ads | Advertising category hidden; consent cannot grant it |
| Compatibility | °C/cm only | Metric/Imperial switch for volume, length, width and temperature |
| Comments | Honeypot + moderation only | Plus control-character sanitisation and per-IP+post rate limit |
| Problem cards | Emoji announced by screen readers | Decorative emoji `aria-hidden` |

## Keyboard and accessibility checks (code-level)

- Database dropdown: button with `aria-expanded`/`aria-haspopup`; Escape closes; outside click closes.
- Compare and save buttons: existing `aria-pressed`/`aria-label` retained.
- Share buttons: “Share on Facebook/X/Pinterest” labels retained.
- Breadcrumb: real Home link with `aria-label="Home"`.
- Footer newsletter CTA: link name “Subscribe”, target `/#newsletter`.
- Decorative emoji: water-type badge and problem-category icons are `aria-hidden`.
- Reading time: text label, not icon-only.
- Skip link retained in root layout.

## Responsive risk

The touched components keep existing responsive classes. The new pagination uses `flex-wrap`; the unit selector may widen on small screens, so the compatibility form should be checked at 320 px before release. The new footer CTA is a single inline-flex link and does not introduce a form width constraint.

## Manual QA still required before production

1. Vercel Preview accessible without SSO (or an approved authenticated bypass).
2. Widths 320/360/390/768/1024/1440: no horizontal overflow.
3. Keyboard-only pass through the database menu, filters, compare tray, compatibility form and comments.
4. Screen-reader spot check of cards, badges and the compatibility result.
5. Verify `/#newsletter` anchor scrolls and focuses correctly on home and article pages.
