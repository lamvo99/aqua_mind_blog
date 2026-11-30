# UI/UX QA

## Scope verified

- Local production build at `http://localhost:3001`.
- Vercel Preview `8158389581` with the automation bypass (secret only in ignored `.env.local`).
- Server HTML, canonical/metadata, H1, loading placeholders.
- Full sitemap crawl: 597/597 on local, Preview and production.
- Production deployment 8158550346 at https://www.aquamind.life verified.
- Browser console: 0 errors on home, posts, wiki, finder, compatibility, water interpreter and stocking.
- Lighthouse desktop: 100 accessibility / 100 best practices / 100 SEO on all seven routes, local and Preview.
- Horizontal overflow: 320, 390, 768, 1440 on seven routes.
- Screenshots: desktop home/stocking; 320/390 home, stocking and compatibility in `evidence/screenshots/`.
- Finder step 1 → 2 and stocking 100 L/6 fish/4 cm interaction.

## Changes and expected effect

| Area | Before | After |
| --- | --- | --- |
| Home hero | H1 concatenated brand + tagline | Separate descriptive H1 and tagline line |
| Home cadence | “knowledge every day” | “guides from the AquaMind library” |
| Newsletter | Footer form + home/article form | One form per page; footer CTA to `/#newsletter`, stacks at 320 px |
| Database menu | JS-only dropdown | `aria-expanded`, Escape/click-outside, “All database” link |
| Finder | “Find Your Perfect Match” | “Aquarium Stocking Finder” with server-rendered criteria |
| Finder/wiki/tools | “Loading…” fallbacks | Data awaited server-side; stable skeleton or useful fallback |
| Database cards | Fish icon for every entity; raw enums | Type-specific icons; human water/difficulty/category labels |
| Difficulty filter | Alphabetical | Rank order (Beginner → Expert) |
| Difficulty context | “Draft context — not approved” | Hidden until reviewed; reader-facing wording only |
| Reading time | Always “1 min read” | Real body-text estimate; hidden when unknown |
| Cookie banner | Advertising category with no ads | Advertising category hidden; consent cannot grant it |
| Compatibility | °C/cm only | Metric/Imperial volume, length, width, temperature |
| Stocking | 1 inch/gallon capacity + overstocked verdict | Screening checklist; no capacity, explicit unknowns |
| Legacy diagnostic | Separate tool | 301 to `/problems/diagnose`; removed from nav/sitemap |
| Save/like | Silent local storage | “Browser only — not an account or cloud sync” |
| Offline tools | No stale-data warning | Offline banner warns cached guidance may be stale |
| Comments | Honeypot + moderation | Plus sanitisation and per-IP+post rate limit |
| Problem cards | Emoji announced by AT | Decorative emoji `aria-hidden` |

## Accessibility fixes

- Contrast: aqua-700 instead of aqua-600 on white; active chips no longer white-on-aqua-500.
- Heading order on `/posts` fixed with an `sr-only` H2.
- Decorative emoji hidden from AT.
- Native inputs and explicit units on the stocking review.
- Result status uses text + icons, not color alone.
- Share/save/compare controls keep accessible names.
- Skip link retained.

## Responsive findings fixed

- The newsletter form overflowed at 320 px (`scrollWidth 406`). It now stacks and fills width; verified no overflow at 320/390/768/1440.
- New stocking form uses a one/two-column responsive grid and no overflow at 320.

## Remaining QA gaps

- Real-device touch targets and screen-reader speech output.
- 200% zoom and reduced-motion spot checks.
- Interactive result states of every calculator were not individually Lighthouse-audited.
- Screenshots are same-origin iframe renders for mobile widths, not physical devices; the report labels them as emulation.
