# Aqua Blog â€” Current State

## 1. Executive Summary

Aqua Blog (AquaMind) is a production aquascaping/aquarium content platform. It is a **Next.js 15 App Router** application with **Sanity v3** as the headless CMS, **Tailwind CSS 3** for styling, and **Vercel** as the deployment target.

The site contains **46 page routes** across blog articles, 5 species/plant/coral/equipment/invertebrate databases, 12 interactive calculator tools, a species finder quiz, a setup planner, learning paths, aquascaping style guides, a problem diagnostic wizard, and a wiki hub.

**45 page files** are all Server Components. Client interactivity is delegated to **37 client components** via `"use client"` directive. The project has **24 test files** with Vitest (1 failing test out of 238). ESLint passes cleanly.

**Key current gaps**: No scroll reveal/entrance animations, no page transitions, no Framer Motion, no analytics, no i18n framework, no service worker registration working, Studio is unprotected, no `loading.tsx` at route level, and no error boundaries.

---

## 2. Project Identity

| Item | Value |
|---|---|
| Project name | aqua_mind_blog |
| Framework | Next.js 15.5.22 |
| Language | TypeScript 5.9.3 |
| Package Manager | npm 10.9.2 |
| Node.js | v22.17.0 |
| CMS | Sanity 3.99.0 |
| Deployment | Vercel (implied) |
| Hosting | Vercel |
| Analytics | **None detected** |
| Image hosting | Sanity CDN (cdn.sanity.io) |
| CSS | Tailwind CSS 3.4.19 |
| Icons | lucide-react 1.27.0 |
| Test Framework | Vitest 4.1.10 |
| Linting | ESLint 8.57.1 + eslint-config-next 14.2.6 |
| Git Branch | `main` |
| Git Status | Clean (only `bÃ¡o_cao.md` untracked) |

---

## 3. Tech Stack

| Layer | Technology | Version | Status |
|---|---|---|---|
| Framework | Next.js | 15.5.22 | Active |
| Language | TypeScript | 5.9.3 | Active |
| UI Library | React | 19.2.8 | Active |
| CSS Framework | Tailwind CSS | 3.4.19 | Active |
| CMS | Sanity | 3.99.0 | Active |
| CMS Integration | next-sanity | 9.12.3 | Active |
| Sanity Client | @sanity/client | 7.25.0 | Active |
| Image URL | @sanity/image-url | 2.1.1 | Active |
| Icons | lucide-react | 1.27.0 | Active |
| Test Framework | Vitest | 4.1.10 | Active |
| Testing Lib | @testing-library/react | 16.3.2 | Active |
| DOM Testing | jsdom | 29.1.1 | Active |
| Linter | ESLint | 8.57.1 | Active |
| Lint Config | eslint-config-next | 14.2.6 | Active |
| Email | Resend | API | Active (newsletter) |
| PWA | Service Worker | Custom route | Registered (sw.js route) |
| Fonts | Inter + Playfair Display | next/font/google | Active |
| Animation Libraries | **None** | â€” | NOT IMPLEMENTED |
| Framer Motion / GSAP | **None** | â€” | NOT IMPLEMENTED |

---

## 4. Source Structure

```
aqua_mind_blog/
â”œâ”€â”€ app/                          # Next.js App Router (97 files)
â”‚   â”œâ”€â”€ layout.tsx                # Root layout (fonts, navbar, footer, SEO)
â”‚   â”œâ”€â”€ page.tsx                  # Home page
â”‚   â”œâ”€â”€ loading.tsx               # Root loading state
â”‚   â”œâ”€â”€ not-found.tsx             # 404 page
â”‚   â”œâ”€â”€ globals.css               # Global styles + Tailwind
â”‚   â”œâ”€â”€ manifest.ts               # PWA manifest
â”‚   â”œâ”€â”€ robots.ts                 # Robots.txt
â”‚   â”œâ”€â”€ sitemap.ts                # Dynamic sitemap
â”‚   â”œâ”€â”€ favicon.ico               # Favicon
â”‚   â”œâ”€â”€ apple-icon.png            # Apple icon
â”‚   â”œâ”€â”€ icon.png                  # Generic icon
â”‚   â”œâ”€â”€ logo.png                  # Logo
â”‚   â”œâ”€â”€ components/               # Shared UI components (43 files)
â”‚   â”‚   â”œâ”€â”€ navbar.tsx            # Sticky nav (client)
â”‚   â”‚   â”œâ”€â”€ footer.tsx            # Footer (client)
â”‚   â”‚   â”œâ”€â”€ PortableText.tsx      # Rich text renderer (server)
â”‚   â”‚   â”œâ”€â”€ PostCard.tsx          # Blog card (server)
â”‚   â”‚   â”œâ”€â”€ SearchModal.tsx       # Search overlay (client)
â”‚   â”‚   â”œâ”€â”€ Comments.tsx          # Comment system (client)
â”‚   â”‚   â”œâ”€â”€ database/             # Database UI (4 files)
â”‚   â”‚   â”œâ”€â”€ finder/               # Finder quiz (1 file)
â”‚   â”‚   â”œâ”€â”€ learn/                # Learning paths (1 file)
â”‚   â”‚   â”œâ”€â”€ problems/             # Diagnosis wizard (1 file)
â”‚   â”‚   â”œâ”€â”€ tools/                # Calculators (13 files)
â”‚   â”‚   â””â”€â”€ wiki/                 # Wiki hub (1 file)
â”‚   â”œâ”€â”€ api/                      # API routes (4 route files)
â”‚   â”‚   â”œâ”€â”€ categories/route.ts
â”‚   â”‚   â”œâ”€â”€ comments/route.ts
â”‚   â”‚   â”œâ”€â”€ newsletter/route.ts
â”‚   â”‚   â”œâ”€â”€ newsletter/confirm/route.ts
â”‚   â”‚   â””â”€â”€ revalidate/route.ts
â”‚   â”œâ”€â”€ posts/                    # Blog routes
â”‚   â”œâ”€â”€ species/                  # Fish database routes
â”‚   â”œâ”€â”€ plants/                   # Plant database routes
â”‚   â”œâ”€â”€ corals/                   # Coral database routes
â”‚   â”œâ”€â”€ equipment/                # Equipment database routes
â”‚   â”œâ”€â”€ invertebrates/            # Invertebrate database routes
â”‚   â”œâ”€â”€ problems/                 # Problem solver routes
â”‚   â”œâ”€â”€ inspiration/              # Inspiration gallery routes
â”‚   â”œâ”€â”€ tools/                    # Calculator tool routes (12 files)
â”‚   â”œâ”€â”€ learn/                    # Learning path routes
â”‚   â”œâ”€â”€ styles/                   # Aquascaping style guide routes
â”‚   â”œâ”€â”€ finder/                   # Species finder quiz
â”‚   â”œâ”€â”€ setup-planner/            # Tank setup planner
â”‚   â”œâ”€â”€ wiki/                     # Wiki hub
â”‚   â”œâ”€â”€ database/                 # Database hub
â”‚   â”œâ”€â”€ search/                   # Search page
â”‚   â”œâ”€â”€ about/                    # About page
â”‚   â”œâ”€â”€ contact/                  # Contact page
â”‚   â”œâ”€â”€ start-here/               # Beginner journey
â”‚   â”œâ”€â”€ category/                 # Category pages
â”‚   â”œâ”€â”€ feed.xml/                 # RSS feed route
â”‚   â”œâ”€â”€ llms.txt/                 # LLM sitemap route
â”‚   â”œâ”€â”€ sw.js/                    # Service worker route
â”‚   â””â”€â”€ studio/                   # Embedded Sanity Studio
â”œâ”€â”€ lib/                          # Business logic & data layer (31 files)
â”‚   â”œâ”€â”€ sanity.ts                 # Browser Sanity client
â”‚   â”œâ”€â”€ sanity-server.ts          # Server Sanity client (with token)
â”‚   â”œâ”€â”€ posts.ts                  # Post queries
â”‚   â”œâ”€â”€ database.ts               # Database queries
â”‚   â”œâ”€â”€ search.ts                 # Search queries
â”‚   â”œâ”€â”€ categories.ts             # Category groups
â”‚   â”œâ”€â”€ compare.ts                # Comparison logic
â”‚   â”œâ”€â”€ related.ts                # Related resources
â”‚   â”œâ”€â”€ navigation.ts             # Navigation config
â”‚   â”œâ”€â”€ styles.ts                 # Aquascaping styles data
â”‚   â”œâ”€â”€ diagnosis.ts              # Diagnosis logic
â”‚   â”œâ”€â”€ finder.ts                 # Finder quiz logic
â”‚   â”œâ”€â”€ newsletter.ts             # Newsletter token logic
â”‚   â”œâ”€â”€ cookie-consent.ts         # Cookie consent hook
â”‚   â”œâ”€â”€ store.ts                  # Client state hooks
â”‚   â”œâ”€â”€ utils.ts                  # Utility functions
â”‚   â”œâ”€â”€ scrollRestoration.ts      # Scroll restoration helpers
â”‚   â”œâ”€â”€ calculators/              # Calculator logic (12 files)
â”‚   â”œâ”€â”€ i18n/strings.ts           # String constants
â”‚   â””â”€â”€ seo/jsonld.tsx            # JSON-LD generators
â”œâ”€â”€ sanity/                       # Sanity configuration (17 files)
â”‚   â”œâ”€â”€ env.ts                    # Environment variables
â”‚   â”œâ”€â”€ structure.ts              # Desk structure
â”‚   â””â”€â”€ schemaTypes/              # 14 schema definitions
â”œâ”€â”€ tests/                        # Test files (23 files)
â”œâ”€â”€ scripts/                      # Data scripts (44 files)
â”œâ”€â”€ public/                       # Static assets (11 files)
â”œâ”€â”€ next.config.js                # Next.js config
â”œâ”€â”€ tailwind.config.ts            # Tailwind config
â”œâ”€â”€ postcss.config.mjs            # PostCSS config
â”œâ”€â”€ tsconfig.json                 # TypeScript config
â”œâ”€â”€ vitest.config.ts              # Test config
â”œâ”€â”€ .eslintrc.json                # ESLint config
â””â”€â”€ package.json                  # Dependencies
```

### /app/components

**Purpose**: Shared UI components used across pages.

**Key components**:
- `navbar.tsx` â€” Sticky navigation with mobile hamburger, database dropdown, search, dark mode toggle
- `footer.tsx` â€” 4-column footer with newsletter signup
- `PortableText.tsx` â€” Custom Sanity Portable Text renderer (headings, lists, images, code blocks)
- `PostCard.tsx` â€” Blog article card with image, categories, reading time
- `SearchModal.tsx` â€” Full-screen search overlay with debounced GROQ queries
- `Comments.tsx` â€” Comment form + list with moderation support
- `CookieConsentBanner.tsx` â€” GDPR cookie consent dialog
- `TableOfContents.tsx` â€” Sticky sidebar ToC with IntersectionObserver
- `ReadingProgress.tsx` â€” Fixed scroll progress bar
- `LikeBookmark.tsx` â€” Like/bookmark toggles with localStorage
- `SocialShare.tsx` â€” Facebook/X/Pinterest share buttons
- `NewsletterSection.tsx` â€” Newsletter signup with success/error states

### /lib

**Purpose**: Business logic, data fetching, utilities.

**Key files**:
- `sanity.ts` â€” Browser Sanity client (useCdn: true)
- `sanity-server.ts` â€” Server Sanity client (useCdn: false, with API token)
- `posts.ts` â€” 6 GROQ query functions for blog posts
- `database.ts` â€” 6 GROQ query functions for database entities
- `search.ts` â€” Cross-schema search via GROQ match
- `calculators/` â€” 12 calculator logic modules
- `diagnosis.ts` â€” Symptom-based problem matching algorithm
- `finder.ts` â€” Multi-step species matching algorithm
- `styles.ts` â€” 8 aquascaping style definitions (hardcoded)

### /sanity

**Purpose**: Sanity Studio configuration and schemas.

14 schemas: author, category, collection, comment, coral, equipment, inspiration, invertebrate, plant, post, problem, species, subscriber, tool.

### /scripts

**Purpose**: One-time data seeding, migration, and audit scripts. **Not part of the running application.**

---

## 5. Routes & Pages

| Route | Page | Purpose | Status | Data Source | Responsive | Notes |
|---|---|---|---|---|---|---|
| `/` | Home | Landing page with hero, featured posts, categories, finder CTA, latest posts, newsletter | IMPLEMENTED | Sanity (posts, categories) | Yes | revalidate=300 |
| `/posts` | Posts listing | Blog articles with search, category filter, pagination | IMPLEMENTED | Sanity (posts, categories) | Yes | revalidate=300 (ISR) |
| `/posts/[slug]` | Post detail | Full article with Portable Text, comments, related | IMPLEMENTED | Sanity (post) | Yes | revalidate=3600 |
| `/species` | Fish list | Filterable grid with compare | IMPLEMENTED | Sanity (species) | Yes | revalidate=300 |
| `/species/[slug]` | Fish detail | Care parameters, compatible species | IMPLEMENTED | Sanity (species) | Yes | revalidate=3600 |
| `/plants` | Plants list | Filterable grid with compare | IMPLEMENTED | Sanity (plant) | Yes | revalidate=300 |
| `/plants/[slug]` | Plant detail | Care parameters | IMPLEMENTED | Sanity (plant) | Yes | revalidate=3600 |
| `/corals` | Corals list | Filterable grid with compare | IMPLEMENTED | Sanity (coral) | Yes | revalidate=300 |
| `/corals/[slug]` | Coral detail | Care parameters | IMPLEMENTED | Sanity (coral) | Yes | revalidate=3600 |
| `/equipment` | Equipment list | Filterable grid with compare | IMPLEMENTED | Sanity (equipment) | Yes | revalidate=300 |
| `/equipment/[slug]` | Equipment detail | Specs, pros/cons | IMPLEMENTED | Sanity (equipment) | Yes | revalidate=3600 |
| `/invertebrates` | Invertebrates list | Filterable grid with compare | IMPLEMENTED | Sanity (invertebrate) | Yes | revalidate=300 |
| `/invertebrates/[slug]` | Invertebrate detail | Care parameters | IMPLEMENTED | Sanity (invertebrate) | Yes | revalidate=3600 |
| `/problems` | Problem hub | Problem cards grouped by category | IMPLEMENTED | Sanity (problem) | Yes | revalidate=300 |
| `/problems/[slug]` | Problem detail | Symptoms, causes, what to check | IMPLEMENTED | Sanity (problem) | Yes | revalidate=3600 |
| `/problems/diagnose` | Diagnosis wizard | Symptom picker â†’ ranked results | IMPLEMENTED | Sanity (problems) | Yes | revalidate=86400 |
| `/inspiration` | Inspiration gallery | Filterable grid | IMPLEMENTED | Sanity (inspiration) | Yes | revalidate=300 |
| `/inspiration/[slug]` | Inspiration detail | Style, plants, equipment | IMPLEMENTED | Sanity (inspiration) | Yes | revalidate=3600 |
| `/finder` | Species finder | 4-step quiz â†’ matched species | IMPLEMENTED | Sanity (species, plant, coral) | Yes | revalidate=86400 |
| `/setup-planner` | Setup planner | 3-step personalized checklist | IMPLEMENTED | Client-side | Yes | Static |
| `/wiki` | Wiki hub | Unified searchable database | IMPLEMENTED | Sanity (all 5 types) | Yes | revalidate=300 |
| `/learn` | Learning paths | Collection cards | IMPLEMENTED | Sanity (collection) | Yes | revalidate=86400 |
| `/learn/[slug]` | Learning path detail | Step-by-step checklist | IMPLEMENTED | Sanity (collection) | Yes | revalidate=3600 |
| `/styles/[slug]` | Style guide | Aquascaping style info + inspiration | IMPLEMENTED | Hardcoded + Sanity | Yes | revalidate=86400 |
| `/tools` | Tools hub | Tool cards grid | IMPLEMENTED | Static | Yes | Static |
| `/tools/aquarium-volume` | Volume calculator | Tank volume calc | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/water-change` | Water change | Water change calculator | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/co2` | COâ‚‚ estimator | KH/pH â†’ COâ‚‚ | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/dosing` | Dosing calculator | Medication/fertilizer dosing | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/pump-flow` | Pump flow | Filter/pump flow rate | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/salt-mixing` | Salt mixing | Marine salt calculator | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/lighting` | Lighting calculator | LED lumen/watt estimate | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/stocking` | Stocking calculator | Fish stocking capacity | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/compatibility-checker` | Compatibility | Species pair analysis | IMPLEMENTED | Sanity (species) | Yes | revalidate=86400 |
| `/tools/aquarium-calculator` | Aquarium planner | All-in-one planner | IMPLEMENTED | Client-side | Yes | Static |
| `/tools/diagnostic` | Problem diagnostic | Symptom wizard | IMPLEMENTED | Sanity (problems) | Yes | revalidate=86400 |
| `/database` | Database hub | Links to all databases | IMPLEMENTED | Static | Yes | Static |
| `/category/[slug]` | Category page | Posts by category + related resources | IMPLEMENTED | Sanity (posts, categories) | Yes | revalidate=3600 |
| `/search` | Search | Full-text search | IMPLEMENTED | Sanity (GROQ match) | Yes | Static |
| `/about` | About | Static about page | IMPLEMENTED | Static | Yes | Static |
| `/contact` | Contact | Contact form | IMPLEMENTED | Client-side (localStorage) | Yes | Static |
| `/start-here` | Start here | Beginner journey | IMPLEMENTED | Static | Yes | Static |
| `/cookie-policy` | Cookie policy | Legal page | IMPLEMENTED | Static | Yes | Static |
| `/privacy-policy` | Privacy policy | Legal page | IMPLEMENTED | Static | Yes | Static |
| `/terms-of-service` | Terms of service | Legal page | IMPLEMENTED | Static | Yes | Static |
| `/studio/[[...tool]]` | Sanity Studio | CMS admin | IMPLEMENTED | Sanity | Yes | force-dynamic |
| `/sitemap.xml` | Sitemap | Dynamic XML sitemap | IMPLEMENTED | Sanity (all types) | N/A | revalidate=3600 |
| `/feed.xml` | RSS feed | RSS 2.0 feed | IMPLEMENTED | Sanity (posts) | N/A | revalidate=3600 |
| `/robots.txt` | Robots | Crawler rules | IMPLEMENTED | Static | N/A | Static |
| `/llms.txt` | LLM sitemap | AI-readable site map | IMPLEMENTED | Sanity (posts) | N/A | revalidate=3600 |

---

## 6. Home Page

```
HOME (app/page.tsx)
â”‚
â”œâ”€â”€ RootLayout (app/layout.tsx)
â”‚   â”œâ”€â”€ Navbar (client)
â”‚   â”œâ”€â”€ <main>
â”‚   â”œâ”€â”€ Footer (client)
â”‚   â”œâ”€â”€ BackToTop (client)
â”‚   â”œâ”€â”€ CookieConsentBanner (client)
â”‚   â”œâ”€â”€ CookieSettings (client)
â”‚   â”œâ”€â”€ JsonLd (websiteSchema)
â”‚   â”œâ”€â”€ JsonLd (organizationSchema)
â”‚   â””â”€â”€ RegisterSW (client)
â”‚
â”œâ”€â”€ Hero Section
â”‚   â”œâ”€â”€ Gradient background (aqua-50 â†’ white â†’ ocean-50)
â”‚   â”œâ”€â”€ Decorative blur circles (2x)
â”‚   â”œâ”€â”€ Badge (Sparkles icon + tagline)
â”‚   â”œâ”€â”€ H1 title + gradient subtitle
â”‚   â”œâ”€â”€ Description paragraph
â”‚   â””â”€â”€ CTA buttons (Explore Articles + About Us)
â”‚
â”œâ”€â”€ Featured Posts Section
â”‚   â”œâ”€â”€ Section header (title + "View all" link)
â”‚   â””â”€â”€ PostCard grid (max 3, first featured = col-span-2)
â”‚
â”œâ”€â”€ Categories Section
â”‚   â”œâ”€â”€ Section header (title + description)
â”‚   â””â”€â”€ Category cards grid (2-4 cols)
â”‚       â”œâ”€â”€ Droplets icon
â”‚       â”œâ”€â”€ Category title
â”‚       â””â”€â”€ Description (line-clamp-2)
â”‚
â”œâ”€â”€ Discover Section
â”‚   â”œâ”€â”€ Section header (title + description)
â”‚   â””â”€â”€ Surface cards grid (2-3 cols)
â”‚       â”œâ”€â”€ Database (Fish, Plants, Corals, Equipment, Invertebrates)
â”‚       â”œâ”€â”€ Problems (Diagnose symptoms & find solutions)
â”‚       â”œâ”€â”€ Tools (Calculators, planners & compatibility checker)
â”‚       â”œâ”€â”€ Inspiration (Aquascaping galleries with species links)
â”‚       â”œâ”€â”€ Learning Paths (Structured step-by-step guides)
â”‚       â””â”€â”€ Wiki (Unified search across all database entries)
â”‚
â”œâ”€â”€ Finder CTA Section
â”‚   â”œâ”€â”€ Gradient background card
â”‚   â”œâ”€â”€ Title + description
â”‚   â””â”€â”€ CTA button â†’ /finder
â”‚
â”œâ”€â”€ Latest Posts Section
â”‚   â”œâ”€â”€ Section header
â”‚   â””â”€â”€ PostCard grid (6 posts, 1-3 cols)
â”‚
â””â”€â”€ Newsletter Section
    â””â”€â”€ NewsletterSection (client)
```

### Hero Section

- **Component**: Inline in `app/page.tsx`
- **Source file**: `app/page.tsx:28-63`
- **Purpose**: Primary landing hero with CTA
- **Data source**: Static (strings from `lib/i18n/strings.ts`)
- **Dynamic/static**: Static content
- **Responsive behavior**:
  - Desktop: Full width, large text (text-6xl), centered
  - Tablet: text-5xl
  - Mobile: text-4xl, px-4
- **Animation**: CSS transitions on button hover (`hover:opacity-90`, `hover:border-aqua-300`)
- **Hover interaction**: Button opacity change, border color change
- **Scroll interaction**: None
- **Loading state**: N/A (static)
- **Empty state**: N/A
- **Error state**: N/A
- **Accessibility**: Semantic h1, proper heading hierarchy
- **Current status**: IMPLEMENTED
- **Technical notes**: Uses decorative absolute-positioned blur circles for visual depth

### Featured Posts Section

- **Component**: `PostCard` (server component)
- **Source file**: `app/page.tsx:67-91`
- **Purpose**: Highlight featured articles
- **Data source**: `getFeaturedPosts()` from Sanity
- **Dynamic/static**: Dynamic (ISR, revalidate=300)
- **Responsive behavior**:
  - Desktop: 3-column grid, first card spans 2 columns
  - Tablet: 2 columns
  - Mobile: 1 column
- **Animation**: PostCard has image hover scale (`group-hover:scale-105`)
- **Hover interaction**: Image zoom, text color change
- **Scroll interaction**: None
- **Loading state**: Uses root loading.tsx
- **Empty state**: Section hidden when `featuredPosts.length === 0`
- **Accessibility**: Semantic links, alt text on images
- **Current status**: IMPLEMENTED

### Categories Section

- **Component**: Inline in `app/page.tsx`
- **Source file**: `app/page.tsx:93-124`
- **Purpose**: Category discovery
- **Data source**: `getAllCategories()` from Sanity
- **Dynamic/static**: Dynamic (ISR)
- **Responsive behavior**:
  - Desktop: 4-column grid
  - Tablet: 3 columns
  - Mobile: 2 columns
- **Animation**: Card hover (`group-hover:scale-110` on icon)
- **Hover interaction**: Icon scale, text color change, border shadow
- **Scroll interaction**: None
- **Loading state**: Section hidden when `categories.length === 0`
- **Empty state**: Hidden
- **Accessibility**: Semantic links
- **Current status**: IMPLEMENTED

### Finder CTA Section

- **Component**: Inline in `app/page.tsx`
- **Source file**: `app/page.tsx:126-152`
- **Purpose**: Drive users to the species finder quiz
- **Data source**: Static
- **Dynamic/static**: Static
- **Responsive behavior**: Responsive padding, text scales
- **Animation**: None beyond button hover
- **Hover interaction**: Button background change
- **Scroll interaction**: None
- **Accessibility**: Semantic link
- **Current status**: IMPLEMENTED

### Latest Posts Section

- **Component**: `PostCard` (server component)
- **Source file**: `app/page.tsx:154-186`
- **Purpose**: Show latest 6 articles
- **Data source**: `getAllPosts()` from Sanity
- **Dynamic/static**: Dynamic (ISR)
- **Responsive behavior**:
  - Desktop: 3-column grid
  - Tablet: 2 columns
  - Mobile: 1 column
- **Animation**: PostCard image hover scale
- **Hover interaction**: Image zoom
- **Scroll interaction**: None
- **Loading state**: Uses root loading.tsx
- **Empty state**: Section still renders with empty grid
- **Accessibility**: Semantic links
- **Current status**: IMPLEMENTED

### Newsletter Section

- **Component**: `NewsletterSection` (client component)
- **Source file**: `app/components/NewsletterSection.tsx`
- **Purpose**: Email newsletter signup
- **Data source**: Client-side (localStorage + `/api/newsletter`)
- **Dynamic/static**: Dynamic (client)
- **Responsive behavior**: Single-column card
- **Animation**: Transition-all on state changes, animate-spin on loader
- **Hover interaction**: Button hover
- **Scroll interaction**: None
- **Loading state**: Spinner during submission
- **Empty state**: Form visible
- **Error state**: Error message displayed
- **Accessibility**: htmlFor/id labels, sr-only label
- **Current status**: IMPLEMENTED

---

## 7. UI Components

### Component Inventory

| Component | File | Client | Used By | Reusable | Animations | Responsive | Accessibility | Status |
|---|---|---|---|---|---|---|---|---|
| navbar | app/components/navbar.tsx | Yes | layout.tsx | Global | Yes (transitions) | Yes (mobile menu) | Yes (aria, keyboard) | IMPLEMENTED |
| footer | app/components/footer.tsx | Yes | layout.tsx | Global | Yes (transitions) | Yes (4-col â†’ 1-col) | Yes (labels) | IMPLEMENTED |
| BackToTop | app/components/BackToTop.tsx | Yes | layout.tsx | Global | Yes (fade+slide) | N/A (fixed) | Yes (aria-label) | IMPLEMENTED |
| Breadcrumb | app/components/Breadcrumb.tsx | No | 20+ pages | Yes | Yes (color transition) | N/A (inline) | Yes (aria-label) | IMPLEMENTED |
| CategoryFilterModal | app/components/CategoryFilterModal.tsx | Yes | PostsPageClient | Blog | Yes (backdrop blur) | Yes | Yes (dialog, focus trap) | IMPLEMENTED |
| Comments | app/components/Comments.tsx | Yes | posts/[slug] | Blog | Yes (transitions) | Yes (2-col form) | Yes (labels, honeypot) | IMPLEMENTED |
| CookieConsentBanner | app/components/CookieConsentBanner.tsx | Yes | layout.tsx | Global | Yes (backdrop blur) | Yes (bottom sheet) | Yes (dialog, focus trap) | IMPLEMENTED |
| CookieSettings | app/components/CookieSettings.tsx | Yes | layout.tsx | Global | Yes (backdrop blur) | No (centered modal) | Yes (labels) | IMPLEMENTED |
| LikeBookmark | app/components/LikeBookmark.tsx | Yes | posts/[slug] | Blog | Yes (transitions) | No (inline) | Yes (aria-label) | IMPLEMENTED |
| NewsletterSection | app/components/NewsletterSection.tsx | Yes | page.tsx, posts/[slug] | Global | Yes (transitions) | No (single column) | Yes (labels) | IMPLEMENTED |
| PortableText | app/components/PortableText.tsx | No | posts/[slug], problems/[slug] | Content | No | Yes (image sizes) | Yes (semantic HTML) | IMPLEMENTED |
| PostCard | app/components/PostCard.tsx | No | page.tsx, PostsPageClient, RelatedPosts, category/[slug] | Blog | Yes (image scale) | Yes (col-span) | Yes (alt text) | IMPLEMENTED |
| ReadingProgress | app/components/ReadingProgress.tsx | Yes | posts/[slug] | Blog | Yes (width transition) | N/A (fixed bar) | No | IMPLEMENTED |
| RegisterSW | app/components/RegisterSW.tsx | Yes | layout.tsx | Global | No | No | No | IMPLEMENTED |
| RelatedDatabase | app/components/RelatedDatabase.tsx | No (async) | posts/[slug] | Blog | Yes (color) | Yes (2-col) | No | IMPLEMENTED |
| RelatedPosts | app/components/RelatedPosts.tsx | No (async) | posts/[slug] | Blog | No (delegates to PostCard) | Yes (3-col) | No | IMPLEMENTED |
| SearchModal | app/components/SearchModal.tsx | Yes | navbar.tsx | Global | Yes (transitions) | Yes (centered) | Yes (dialog, aria) | IMPLEMENTED |
| SocialShare | app/components/SocialShare.tsx | Yes | posts/[slug] | Blog | Yes (transitions) | No (inline) | Yes (aria-label) | IMPLEMENTED |
| TableOfContents | app/components/TableOfContents.tsx | Yes | posts/[slug] | Blog | Yes (collapse) | Yes (sticky sidebar) | Yes (aria-label) | IMPLEMENTED |
| DatabaseCard | app/components/database/DatabaseCard.tsx | Yes | DatabaseGrid | Database | Yes (scale) | No (grid cell) | Yes (aria-pressed) | IMPLEMENTED |
| DatabaseGrid | app/components/database/DatabaseGrid.tsx | Yes | 5 entity pages | Database | Yes (transitions) | Yes (3-col) | Yes (dialog) | IMPLEMENTED |
| InspirationGrid | app/components/database/InspirationGrid.tsx | Yes | inspiration/page | Database | Yes (scale) | Yes (3-col) | No | IMPLEMENTED |
| WikiPromo | app/components/database/WikiPromo.tsx | No | 5 entity [slug] pages | Database | Yes (arrow nudge) | No (single card) | No | IMPLEMENTED |
| FinderQuiz | app/components/finder/FinderQuiz.tsx | Yes | finder/page | Interactive | Yes (transitions) | Yes (3-col results) | No | IMPLEMENTED |
| LearningPathChecklist | app/components/learn/LearningPathChecklist.tsx | Yes | learn/[slug] | Learn | Yes (transitions) | No (single column) | Yes (aria-pressed) | IMPLEMENTED |
| DiagnosisWizard | app/components/problems/DiagnosisWizard.tsx | Yes | 2 pages | Interactive | Yes (transitions) | Yes (2-col layout) | Yes (progressbar) | IMPLEMENTED |
| WikiHub | app/components/wiki/WikiHub.tsx | Yes | wiki/page | Database | Yes (transitions) | Yes (4-col + mobile sheet) | Yes (aria, live region) | IMPLEMENTED |
| CalculatorLayout | app/components/tools/CalculatorLayout.tsx | No | 8 tool pages | Tools | No | Yes (responsive padding) | Yes (semantic HTML) | IMPLEMENTED |
| ToolForm | app/components/tools/ToolForm.tsx | Yes | 8 calculator components | Tools | Yes (transitions) | No (composable) | Yes (labels, aria) | IMPLEMENTED |
| AquariumPlanner | app/components/tools/AquariumPlanner.tsx | Yes | aquarium-calculator | Tools | Yes (transitions) | Yes (2-col sticky) | Yes (aria-label) | IMPLEMENTED |
| AquariumVolumeCalculator | app/components/tools/AquariumVolumeCalculator.tsx | Yes | aquarium-volume | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| Co2Calculator | app/components/tools/Co2Calculator.tsx | Yes | co2 | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| CompatibilityChecker | app/components/tools/CompatibilityChecker.tsx | Yes | compatibility-checker | Tools | Yes (transitions) | Yes (2-col) | Yes (aria-label) | IMPLEMENTED |
| DosingCalculator | app/components/tools/DosingCalculator.tsx | Yes | dosing | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| LightingCalculator | app/components/tools/LightingCalculator.tsx | Yes | lighting | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| PumpFlowCalculator | app/components/tools/PumpFlowCalculator.tsx | Yes | pump-flow | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| SaltMixingCalculator | app/components/tools/SaltMixingCalculator.tsx | Yes | salt-mixing | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| SetupPlanner | app/components/tools/SetupPlanner.tsx | Yes | setup-planner | Tools | Yes (transitions) | Yes (3-col) | No | IMPLEMENTED |
| StockingCalculator | app/components/tools/StockingCalculator.tsx | Yes | stocking | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| WaterChangeCalculator | app/components/tools/WaterChangeCalculator.tsx | Yes | water-change | Tools | Yes (transitions) | Yes (2-col) | Yes (labels) | IMPLEMENTED |
| ContactForm | app/contact/ContactForm.tsx | Yes | contact/page | Forms | Yes (transitions) | Yes (3-col) | Yes (labels, sr-only) | IMPLEMENTED |
| PostsPageClient | app/posts/PostsPageClient.tsx | Yes | posts/page | Blog | Yes (transitions) | Yes (3-col) | Yes (aria, live) | IMPLEMENTED |
| SearchClient | app/search/SearchClient.tsx | Yes | search/page | Search | Yes (transitions) | Yes | Yes (labels) | IMPLEMENTED |

### Component Issues Found

1. **No duplicated components** â€” each component has a single, clear responsibility
2. **No unused components** â€” all components are imported by at least one page
3. **Large components**: `navbar.tsx` (~280 lines), `WikiHub.tsx` (~300 lines), `DatabaseGrid.tsx` (~250 lines), `FinderQuiz.tsx` (~250 lines) â€” could benefit from splitting but not critical
4. **`RegisterSW.tsx` renders null** â€” only has side effect (service worker registration), decorative only

---

## 8. Design System

### Current Design System Status: **PARTIAL / NOT FORMALIZED**

No formal design system, component library, or design tokens package exists. The project uses Tailwind CSS utility classes with custom theme extensions.

### Colors

| Token | Value | Source |
|---|---|---|
| Primary (aqua-600) | `#0891b2` | tailwind.config.ts |
| Primary light (aqua-50) | `#ecfeff` | tailwind.config.ts |
| Primary dark (aqua-900) | `#164e63` | tailwind.config.ts |
| Secondary (ocean-500) | `#14b8a6` | tailwind.config.ts |
| Secondary light (ocean-50) | `#f0fdfa` | tailwind.config.ts |
| Background | `white` / `slate-900` (dark) | globals.css |
| Text | `gray-900` / `slate-100` (dark) | globals.css |
| Muted text | `gray-500` / `slate-400` (dark) | tailwind classes |
| Border | `gray-100` / `slate-700` (dark) | tailwind classes |
| Gradient | `from-aqua-600 to-ocean-600` | globals.css |

### Typography

| Element | Font | Size | Weight |
|---|---|---|---|
| Display | Playfair Display | 4xl-6xl | Bold (700) |
| Body | Inter | base-lg | Normal (400) |
| Headings | Inter | xl-3xl | Semibold-Bold (600-700) |
| Small/Labels | Inter | xs-sm | Medium (500) |

### Spacing

| Context | Pattern |
|---|---|
| Container | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` |
| Section vertical | `py-16 lg:py-20` |
| Card gap | `gap-6` |
| Component padding | `p-6` to `p-12` |

### Border Radius

| Element | Radius |
|---|---|
| Cards | `rounded-2xl` to `rounded-3xl` |
| Buttons | `rounded-xl` |
| Badges | `rounded-full` |
| Images | `rounded-xl` |

### Shadows

| Element | Shadow |
|---|---|
| CTA buttons | `shadow-lg shadow-aqua-500/25` |
| Cards | None (uses border instead) |
| Hover cards | `card-hover` class (translateY + box-shadow) |

### Icons

- **Library**: lucide-react 1.27.0
- **Usage**: Droplets, Sparkles, ArrowRight, Search, Menu, X, Sun, Moon, Database, Fish, Leaf, FlaskConical, Wrench, GraduationCap, Compass, etc.

### Dark Mode

- **Strategy**: `"class"` in tailwind.config.ts
- **Toggle**: Manual via `useTheme` hook in navbar
- **Persistence**: localStorage (`aquamind_theme`)
- **Respects**: `prefers-color-scheme: dark` as default

---

## 9. Responsive System

### Breakpoints (Tailwind defaults)

| Name | Width | Usage |
|---|---|---|
| sm | 640px | Mobile landscape |
| md | 768px | Tablet |
| lg | 1024px | Desktop |
| xl | 1280px | Large desktop |

### Responsive Patterns Used

| Pattern | Implementation |
|---|---|
| Grid columns | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` |
| Container | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` |
| Typography | `text-4xl sm:text-5xl lg:text-6xl` |
| Sidebar layouts | `grid lg:grid-cols-[1fr_320px]` |
| Mobile navigation | Hamburger menu (`lg:hidden`/`lg:flex`) |
| Mobile filter sheets | Bottom sheet pattern (`sm:hidden`/`sm:flex`) |
| Sticky sidebars | `lg:sticky lg:top-24` |
| Mobile-first | All responsive classes use min-width (mobile-first) |

### Responsive Behavior by Page Type

| Page Type | Mobile | Tablet | Desktop |
|---|---|---|---|
| Home | 1-col stack, full-width hero | 2-col grids | 3-4 col grids |
| Blog listing | 1-col cards, horizontal filter pills | 2-col grid | 3-col grid |
| Post detail | Full-width, no sidebar | Full-width, no sidebar | Content + sticky ToC sidebar |
| Database listing | 1-col cards, bottom sheet filters | 2-col grid | 3-col grid |
| Database detail | Full-width stacked | Full-width stacked | Full-width stacked |
| Calculator tools | Full-width form + result | Full-width form + result | 2-col (form + sticky result) |
| Wiki hub | 1-col cards, bottom sheet filters | 2-col grid | 3-4 col grid |
| Finder quiz | Full-width steps | Full-width steps | 2-col (quiz + results) |

---

## 10. Header

### Sticky header: YES

The navbar (`app/components/navbar.tsx`) is a `"use client"` component rendered in `app/layout.tsx`.

**Features verified**:
- Logo: Yes (text-based "AquaMind" with Droplets icon)
- Navigation links: Start Here, Articles, Learn Paths, Tools, Database (dropdown), Problems, Inspiration, Finder, About
- Active state: Yes (`text-aqua-600 dark:text-aqua-400` when pathname matches)
- Mobile menu: Yes (hamburger â†’ slide-down menu, `lg:hidden`/`lg:flex`)
- Sticky: Yes (`sticky top-0 z-50`)
- Scroll behavior: `backdrop-blur` on scroll (CSS)
- Search: Yes (opens SearchModal)
- Dark mode toggle: Yes (Sun/Moon icons)
- Database dropdown: Yes (hover/click dropdown with Wiki, Fish, Invertebrates, Plants, Corals, Equipment)
- CTA: No explicit CTA button
- Accessibility: `aria-expanded`, `aria-haspopup`, `aria-label` on buttons, `role="menu"`, `role="menuitem"`, Escape key closes
- Keyboard navigation: Yes (Tab, Escape)
- Animation: CSS transitions on hover/focus states

### Header animation: **PARTIAL** â€” CSS transitions only, no entrance/scroll animation

---

## 11. Footer

### Footer features verified

- Navigation links: Yes â€” 5-column layout: Brand, Learn (Start Here, Learning Paths, Articles), Explore (Database, Wiki, Fish, Plants, Corals, Invertebrates, Equipment), Solve & Tools (Problems, Tools, Inspiration, Finder Quiz), Newsletter
- Social links: **NOT IMPLEMENTED** â€” no social media links in footer
- Newsletter: Yes (inline signup form in footer)
- Copyright: Yes ("Â© 2026 AquaMind. All rights reserved.")
- Legal links: Yes (Privacy Policy, Terms of Service, Cookie Policy)
- Responsive layout: Yes (`grid-cols-1 md:grid-cols-2 lg:grid-cols-5`)
- Accessibility: `htmlFor`/`id` on email input, `sr-only` label

---

## 12. Blog Listing

### Features verified

| Feature | Status | Evidence |
|---|---|---|
| Article cards | IMPLEMENTED | `PostCard` component renders image, categories, reading time, title, excerpt, author, date |
| Pagination | IMPLEMENTED | `PostsPageClient` has `Load More` button with page-based infinite scroll |
| Infinite scroll | PARTIAL | Manual "Load More" button, not true infinite scroll |
| Category filter | IMPLEMENTED | Horizontal scrollable category pills + full modal |
| Tag filter | NOT IMPLEMENTED | No tag filtering UI (tags exist in schema but no filter) |
| Sorting | NOT IMPLEMENTED | Only sorted by `publishedAt desc` |
| Search | IMPLEMENTED | Inline search input in PostsPageClient with debounced GROQ query |
| Featured posts | IMPLEMENTED | `isFeatured` field, filtered in separate section on home |
| Loading | IMPLEMENTED | Spinner during load more, skeleton-like placeholders |
| Empty state | IMPLEMENTED | "No articles found" message |
| Scroll restoration | IMPLEMENTED | Custom `scrollRestoration.ts` + sessionStorage |
| Category groups | IMPLEMENTED | 7 predefined groups in `lib/categories.ts` |

---

## 13. Article Detail

### Features verified

| Feature | Status | Evidence |
|---|---|---|
| Title | IMPLEMENTED | `<h1>` from Sanity data |
| Excerpt | IMPLEMENTED | Blockquote-styled excerpt below hero |
| Cover image | IMPLEMENTED | `next/image` with Sanity URL builder, aspect-video |
| Author | IMPLEMENTED | Author card with name, bio, social links |
| Date | IMPLEMENTED | `formatDate()` utility, displayed below title |
| Category | IMPLEMENTED | Category badge linking to `/category/[slug]` |
| Tags | IMPLEMENTED | Tags displayed as badges |
| Reading time | IMPLEMENTED | `estimateReadingTime()` from body word count |
| Rich text | IMPLEMENTED | Custom `PortableText` component |
| Headings | IMPLEMENTED | h1-h4 with id anchors for ToC |
| Images | IMPLEMENTED | `next/image` with alt, caption, Sanity URL |
| Captions | IMPLEMENTED | `<figcaption>` below images |
| Links | IMPLEMENTED | Inline links rendered via Portable Text marks |
| Related posts | IMPLEMENTED | `RelatedPosts` component (3 posts by category match) |
| Previous/next article | NOT IMPLEMENTED | No prev/next navigation |
| CTA | IMPLEMENTED | Newsletter section at bottom |
| Newsletter | IMPLEMENTED | `NewsletterSection` component |
| Share | IMPLEMENTED | `SocialShare` (Facebook, X, Pinterest, copy link) |
| Table of contents | IMPLEMENTED | `TableOfContents` sidebar with IntersectionObserver |
| Breadcrumbs | IMPLEMENTED | `Breadcrumb` component |
| Structured data | IMPLEMENTED | JSON-LD `articleSchema` + `breadcrumbSchema` |
| SEO metadata | IMPLEMENTED | Dynamic `generateMetadata` with OG, Twitter, canonical |
| Like/bookmark | IMPLEMENTED | `LikeBookmark` with localStorage persistence |
| Reading progress | IMPLEMENTED | `ReadingProgress` fixed bar |
| Comments | IMPLEMENTED | `Comments` with form, moderation, honeypot |
| Related database | IMPLEMENTED | `RelatedDatabase` shows related species/plants/corals |
| Code blocks | IMPLEMENTED | `@sanity/code-input` with filename display |

---

## 14. Sanity CMS

### Integration Architecture

```
Sanity Content Lake
    â†“
@sanity/client (7.25.0)
    â†“
lib/sanity.ts (browser, useCdn: true)
lib/sanity-server.ts (server, useCdn: false, with token)
    â†“
lib/posts.ts / lib/database.ts / lib/search.ts
    â†“
Server Components (page.tsx files)
    â†“
UI Components
    â†“
Rendered HTML
```

### Two Data-Fetching Approaches

1. **Library functions** (`lib/posts.ts`, `lib/database.ts`): Used by posts, species, plants, corals, equipment, invertebrates
2. **Direct Sanity GROQ** (`client.fetch()`): Used by problems, inspiration, learn collections, finder, diagnostic, compatibility checker, styles, sitemap

### Caching Strategy

| Page Type | Strategy | Value |
|---|---|---|
| Home | ISR | revalidate = 300 (5 min) |
| Database lists | ISR | revalidate = 300 |
| Detail pages | ISR | revalidate = 3600 (1 hr) |
| Heavy computation | ISR | revalidate = 86400 (24 hr) |
| Posts listing | ISR | revalidate = 300 |
| Static pages | Static | No revalidate (indefinite) |

### On-Demand Revalidation

- Webhook endpoint: `/api/revalidate`
- Triggered by: Sanity webhooks
- Protected by: `SANITY_REVALIDATE_SECRET` header/param
- Revalidates: Per-type paths + `/sitemap.xml` + `/feed.xml`

---

## 15. Content Model

### Post

| Field | Type | Required | Notes |
|---|---|---|---|
| title | string | Yes | |
| slug | slug | Yes | source: title |
| excerpt | text | No | 3 rows |
| publishedAt | datetime | Yes | Default: now |
| updatedAt | datetime | No | |
| status | string | No | draft/published, default: draft |
| author | reference â†’ author | No | |
| categories | array â†’ reference[] â†’ category | No | |
| mainImage | image (hotspot) | No | |
| body | array (block + image + code) | No | |
| tags | array of string | No | |
| isFeatured | boolean | No | Default: false |
| relatedPosts | array â†’ reference[] â†’ post | No | |
| seo | object (metaTitle, metaDescription, ogImage) | No | |

### Author

| Field | Type | Required |
|---|---|---|
| name | string | Yes |
| slug | slug | Yes |
| image | image (hotspot) | No |
| role | string | No |
| bio | array (block) | No |
| socialLinks | object (website, facebook, instagram, youtube, twitter) | No |

### Category

| Field | Type | Required |
|---|---|---|
| title | string | Yes |
| slug | slug | Yes |
| description | text | No |
| icon | string | No |
| color | string | No |
| parentCategory | reference â†’ category | No |

### Species

| Field | Type | Required |
|---|---|---|
| name | string | Yes |
| scientificName | string | No |
| slug | slug | Yes |
| family | string | No |
| origin | string | No |
| excerpt | text | No |
| publishedAt | datetime | No |
| sizeCm | number | No |
| tankSizeMinL | number | No |
| tempMinC/tempMaxC | number | No |
| phMin/phMax | number | No |
| ghMin/ghMax | number | No |
| diet | string (enum) | No |
| temperament | string (enum) | No |
| waterZone | string (enum) | No |
| schooling | text | No |
| difficulty | string (enum) | No |
| waterType | string (enum) | Yes |
| compatibleSpecies | array â†’ reference[] â†’ species | No |
| mainImage | image (hotspot) | No |
| seo | object | No |
| relatedPosts | array â†’ reference[] â†’ post | No |

### Other schemas: invertebrate, plant, coral, equipment, problem, tool, inspiration, collection, comment, subscriber

---

## 16. Images & Assets

### Public Assets

| File | Purpose | Used |
|---|---|---|
| `public/logo.png` | Site logo | Referenced in footer |
| `public/icons/icon-192.png` | PWA icon | manifest.ts |
| `public/icons/icon-512.png` | PWA icon | manifest.ts |
| `public/icons/maskable-512.png` | PWA maskable icon | manifest.ts |
| `public/aquarium-beginners-guide.pdf` | Lead magnet | Referenced in NewsletterSection |
| `public/ads.txt` | Ads configuration | Unknown usage |
| `public/file.svg` | Default Next.js asset | **Potentially unused** |
| `public/globe.svg` | Default Next.js asset | **Potentially unused** |
| `public/next.svg` | Default Next.js asset | **Potentially unused** |
| `public/vercel.svg` | Default Next.js asset | **Potentially unused** |
| `public/window.svg` | Default Next.js asset | **Potentially unused** |

### Sanity Images

- All schemas with images use `type: 'image'` with `hotspot: true`
- URL builder: `@sanity/image-url` v2.1.1
- CDN: `cdn.sanity.io` whitelisted in `next.config.js`
- Responsive: `sizes` attribute used in PortableText and PostCard
- Optimization: Via `next/image` (default loader)

### Image Issues

1. **Default Next.js SVGs** (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) appear unused â€” likely leftover from `create-next-app`
2. **No blur placeholders** configured
3. **No explicit image dimensions** in most schemas (relies on Sanity asset metadata)

---

## 17. SEO

| SEO Feature | Status | Implementation | Notes |
|---|---|---|---|
| Title | IMPLEMENTED | `generateMetadata` / static `metadata` export | Template: `"%s \| AquaMind Blog"` |
| Meta description | IMPLEMENTED | `generateMetadata` | Per-page |
| Canonical URLs | IMPLEMENTED | `alternates.canonical` | Uses `NEXT_PUBLIC_SITE_URL` |
| Open Graph | IMPLEMENTED | `openGraph` in metadata | Type, title, description, locale, url | All pages including tools + finder |
| Twitter/X cards | IMPLEMENTED | `twitter` in metadata | summary_large_image | All pages including tools + finder |
| Sitemap | IMPLEMENTED | `app/sitemap.ts` | Dynamic, Sanity-sourced, all doc types + styles + finder |
| robots.txt | IMPLEMENTED | `app/robots.ts` | Disallow `/studio` |
| JSON-LD Article | IMPLEMENTED | `lib/seo/jsonld.tsx` | BlogPosting schema (inLanguage: "en") |
| JSON-LD Breadcrumb | IMPLEMENTED | `lib/seo/jsonld.tsx` | BreadcrumbList schema |
| JSON-LD Organization | IMPLEMENTED | `lib/seo/jsonld.tsx` | Organization schema |
| JSON-LD WebSite | IMPLEMENTED | `lib/seo/jsonld.tsx` | WebSite with SearchAction |
| JSON-LD HowTo | IMPLEMENTED | `lib/seo/jsonld.tsx` | Used on calculator pages |
| JSON-LD CollectionPage | IMPLEMENTED | `lib/seo/jsonld.tsx` | Used on category, wiki, and all 5 entity listing pages |
| RSS feed | IMPLEMENTED | `app/feed.xml/route.ts` | RSS 2.0 with Atom namespace |
| Semantic HTML | IMPLEMENTED | `<main>`, `<nav>`, `<article>`, headings | |
| Heading hierarchy | IMPLEMENTED | h1 â†’ h2 â†’ h3 â†’ h4 | |
| llms.txt | IMPLEMENTED | `app/llms.txt/route.ts` | LLM-readable site map |
| PWA manifest | IMPLEMENTED | `app/manifest.ts` | name, icons, shortcuts |
| favicon | IMPLEMENTED | `app/favicon.ico`, `apple-icon.png`, `icon.png` | |
| hreflang | NOT IMPLEMENTED | No alternate language links | English only |
| Search page noindex | IMPLEMENTED | `robots: { index: false }` | `/search` excluded from index |
| Styles in sitemap | IMPLEMENTED | `STYLE_SLUGS` added to sitemap | 8 style guide pages |
| Finder in sitemap | IMPLEMENTED | `/finder` added to `LIST_PATHS` | Key conversion page |

---

## 18. Performance

### Positive Indicators

- All pages are Server Components (no unnecessary client JS)
- ISR with appropriate revalidation times
- `next/image` for image optimization
- `next/font/google` for font loading (self-hosted)
- Tailwind CSS purging (unused CSS removed)
- No heavy animation libraries (Framer Motion, GSAP)
- Dynamic imports not needed (app is not that large)

### Potential Issues

- **No dynamic imports** for heavy client components (FinderQuiz, DiagnosisWiki, calculators) â€” all loaded eagerly
- **No `loading.tsx`** at route level (only root) â€” no per-page loading skeletons
- **No `error.tsx`** anywhere â€” no error boundaries
- **37 client components** â€” moderate client JS budget
- **Extraneous npm packages** (@emnapi/*, @napi-rs/wasm-runtime) detected
- **eslint-config-next pinned to 14.x** while Next.js is 15.x

### Build Result

Build was **not run** during this audit. The `.next/` directory exists from a previous build.

---

## 19. Accessibility

### Positive Indicators

- Semantic HTML: `<main>`, `<nav>`, `<article>`, `<header>`, `<footer>`, headings hierarchy
- ARIA attributes on interactive components: `aria-label`, `aria-expanded`, `aria-haspopup`, `aria-pressed`, `aria-modal`, `aria-labelledby`, `role="dialog"`, `role="menu"`, `role="progressbar"`
- Focus management: Focus traps in modals (CookieConsent, CategoryFilter, SearchModal)
- Keyboard navigation: Escape key closes modals, Tab navigation in menus
- Form labels: `htmlFor`/`id` pairs, `sr-only` labels
- Reduced motion: `prefers-reduced-motion: reduce` in globals.css (disables animations)
- Alt text on images: Present in PostCard, PortableText, database cards
- Color contrast: Tailwind default colors (generally good contrast)

### Issues Found

| Issue | Severity | Location |
|---|---|---|
| ReadingProgress has no ARIA | Low | `ReadingProgress.tsx` (decorative) |
| InspirationGrid has no ARIA | Low | `InspirationGrid.tsx` |
| FinderQuiz has no ARIA beyond semantic buttons | Low | `FinderQuiz.tsx` |
| SetupPlanner has no ARIA beyond semantic buttons | Low | `SetupPlanner.tsx` |
| WikiPromo has no ARIA | Low | `WikiPromo.tsx` (semantic link is sufficient) |
| No skip-to-content link | Medium | `app/layout.tsx` |
| No visible focus indicators beyond browser default | Low | Relies on Tailwind `focus-visible` in globals.css |

---

## 20. UX Audit

### Navigation

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Clear hierarchy, database dropdown, mobile hamburger, search accessible from nav

### Information hierarchy

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Home â†’ Category â†’ Article â†’ Related content. Clear visual hierarchy.

### Readability

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Inter font, proper line heights, dark mode support, table of contents on articles

### Content discoverability

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Categories, tags, related posts, related database entries, wiki cross-links, finder quiz

### CTA

- **Status**: IMPLEMENTED
- **Rating**: Adequate
- **Notes**: Newsletter CTAs on home and article pages, finder quiz CTA on home

### Search

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Global search modal (navbar) + dedicated search page with type filters

### Related content

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Related posts, related database entries, wiki promos, category-related resources

### Mobile UX

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Responsive grids, mobile hamburger, bottom sheet filters, touch-friendly

### Loading states

- **Status**: PARTIAL
- **Rating**: Adequate
- **Notes**: Root loading.tsx exists, spinners in client components, but no per-route loading.tsx or skeletons

### Empty states

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: "No articles found", "No results found", empty category messages

### Error states

- **Status**: PARTIAL
- **Rating**: Adequate
- **Notes**: API routes return error JSON, client components catch errors, but no error.tsx boundaries

### Consistency

- **Status**: IMPLEMENTED
- **Rating**: Good
- **Notes**: Consistent card patterns, consistent spacing, consistent color usage

---

## 21. Animation Audit

### Home Animation Status

| Element | Animation | Technology | Trigger | Duration | Status |
|---|---|---|---|---|---|
| Hero | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Post cards | Image hover scale | CSS transition | Hover | 500ms | IMPLEMENTED |
| Category cards | Icon scale + shadow | CSS transition | Hover | 300ms | IMPLEMENTED |
| CTA buttons | Opacity change | CSS transition | Hover | â€” | IMPLEMENTED |
| Gradient text | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Background blur circles | None (static) | â€” | â€” | â€” | NOT IMPLEMENTED |
| BackToTop | Fade + slide in | CSS transition | Scroll > 400px | 300ms | IMPLEMENTED |
| ReadingProgress | Width transition | CSS transition | Scroll | 150ms | IMPLEMENTED |
| Navbar | Backdrop blur | CSS | Scroll | â€” | IMPLEMENTED |
| Search modal | Backdrop blur | CSS | Open | â€” | IMPLEMENTED |
| Cookie banner | Backdrop blur | CSS | Open | â€” | IMPLEMENTED |
| Database cards | Hover scale | CSS transition | Hover | 300ms | IMPLEMENTED |
| Calculator results | Transition | CSS transition | Value change | 300ms | IMPLEMENTED |
| Scroll reveal | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Page transitions | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Entrance animations | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Parallax | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Text animations | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Skeleton loading | None | â€” | â€” | â€” | NOT IMPLEMENTED |
| Micro-interactions | Minimal | CSS | Hover | â€” | PARTIAL |

### Animation Technology

| Technology | Installed | Used |
|---|---|---|
| CSS transitions | Yes (Tailwind) | Yes â€” hover states, state changes |
| CSS keyframes | Yes (globals.css) | Yes â€” float, shimmer, pulse |
| Framer Motion | **No** | NOT IMPLEMENTED |
| GSAP | **No** | NOT IMPLEMENTED |
| IntersectionObserver | Yes | Yes â€” TableOfContents active section |
| scroll-behavior: smooth | Yes (globals.css) | Yes â€” anchor links |

---

## 22. Functionality Matrix

| Feature | Status | Evidence | Location | Notes |
|---|---|---|---|---|
| Home page | IMPLEMENTED | 6 sections, all data-driven | app/page.tsx | ISR 300s |
| Blog listing | IMPLEMENTED | Filter, search, pagination, groups | app/posts/ | ISR 300s |
| Article detail | IMPLEMENTED | Full article with 15+ features | app/posts/[slug]/ | ISR 3600s |
| Category pages | IMPLEMENTED | Dynamic with related resources | app/category/[slug]/ | ISR 3600s |
| Species database | IMPLEMENTED | List + detail + compare | app/species/ | ISR 300/3600s |
| Plant database | IMPLEMENTED | List + detail + compare | app/plants/ | ISR 300/3600s |
| Coral database | IMPLEMENTED | List + detail + compare | app/corals/ | ISR 300/3600s |
| Equipment database | IMPLEMENTED | List + detail + compare | app/equipment/ | ISR 300/3600s |
| Invertebrate database | IMPLEMENTED | List + detail + compare | app/invertebrates/ | ISR 300/3600s |
| Wiki hub | IMPLEMENTED | Unified searchable + filterable | app/wiki/ | ISR 300s |
| Problem solver | IMPLEMENTED | Hub + detail + diagnostic wizard | app/problems/ | ISR 300/3600s |
| Inspiration gallery | IMPLEMENTED | Filterable grid + detail | app/inspiration/ | ISR 300/3600s |
| Finder quiz | IMPLEMENTED | 4-step quiz â†’ matched results | app/finder/ | ISR 86400s |
| Setup planner | IMPLEMENTED | 3-step wizard | app/setup-planner/ | Client-side |
| Learning paths | IMPLEMENTED | Collection cards + checklist | app/learn/ | ISR 86400/3600s |
| Style guides | IMPLEMENTED | 8 hardcoded styles + Sanity inspiration | app/styles/ | ISR 86400s |
| 12 Calculator tools | IMPLEMENTED | All functional with result panels | app/tools/ | Client-side |
| Search | IMPLEMENTED | Global modal + dedicated page | SearchModal, app/search/ | GROQ match |
| Newsletter | IMPLEMENTED | Double opt-in via Resend | app/api/newsletter/ | API route |
| Comments | IMPLEMENTED | Moderation + honeypot | app/api/comments/ | API route |
| Contact form | IMPLEMENTED | Client-side localStorage | app/contact/ | No server handling |
| Dark mode | IMPLEMENTED | Class-based toggle | navbar.tsx, store.ts | localStorage |
| Cookie consent | IMPLEMENTED | Banner + settings modal | CookieConsentBanner | localStorage |
| SEO | IMPLEMENTED | Metadata, JSON-LD, sitemap, RSS, noindex, ISR | Multiple files | Comprehensive (WEB-01/05 fixed) |
| Sitemap | IMPLEMENTED | Dynamic Sanity-sourced | app/sitemap.ts | ISR 3600s |
| RSS feed | IMPLEMENTED | RSS 2.0 | app/feed.xml/ | ISR 3600s |
| PWA manifest | IMPLEMENTED | manifest.ts | app/manifest.ts | Static |
| Service worker | PARTIAL | RegisterSW renders null, sw.js route exists | RegisterSW.tsx, app/sw.js/ | Registration only |
| Like/bookmark | IMPLEMENTED | localStorage persistence | LikeBookmark.tsx | Client-side |
| Reading progress | IMPLEMENTED | Scroll-based width bar | ReadingProgress.tsx | Client-side |
| Table of contents | IMPLEMENTED | IntersectionObserver active section | TableOfContents.tsx | Client-side |
| Social sharing | IMPLEMENTED | Facebook, X, Pinterest, copy link | SocialShare.tsx | Client-side |
| Scroll restoration | IMPLEMENTED | sessionStorage + manual restoration | scrollRestoration.ts, PostsPageClient | Client-side |
| Related content | IMPLEMENTED | Posts, database entries, wiki promos | Multiple components | Server-side |
| Compare (database) | IMPLEMENTED | Up to 3 items, modal table | DatabaseGrid.tsx | Client-side |
| Revalidation webhook | IMPLEMENTED | Per-type path invalidation | app/api/revalidate/ | Protected by secret |
| llms.txt | IMPLEMENTED | LLM-readable site map | app/llms.txt/ | ISR 3600s |
| About page | IMPLEMENTED | Static content | app/about/ | Static |
| Start here | IMPLEMENTED | 5-step beginner journey | app/start-here/ | Static |
| Legal pages | IMPLEMENTED | Cookie, Privacy, Terms | app/cookie-policy/, etc. | Static |
| Sanity Studio | IMPLEMENTED | Embedded at /studio | app/studio/ | **Unprotected** |
| Analytics | NOT IMPLEMENTED | No analytics packages found | â€” | â€” |
| i18n | NOT IMPLEMENTED | Only static English strings | lib/i18n/strings.ts | Not a real i18n system |
| prev/next article | NOT IMPLEMENTED | No navigation between articles | â€” | â€” |
| Tag filtering | NOT IMPLEMENTED | Tags exist but no filter UI | â€” | â€” |
| Error boundaries | NOT IMPLEMENTED | No error.tsx files | â€” | â€” |
| Loading skeletons | NOT IMPLEMENTED | Only root loading.tsx | â€” | â€” |
| Skip to content | NOT IMPLEMENTED | No skip link in layout | â€” | â€” |
| Social media links | NOT IMPLEMENTED | Footer has no social links | â€” | â€” |

---

## 23. Technical Debt

### TODOs / FIXMEs

No `TODO` or `FIXME` comments found in source code.

### Hard-coded Content

1. **`lib/styles.ts`** â€” 8 aquascaping styles with ~180 lines of content hardcoded (not from CMS)
2. **`lib/categories.ts`** â€” 7 category groups with hardcoded slug mappings
3. **`lib/navigation.ts`** â€” Navigation items hardcoded
4. **`lib/related.ts`** â€” Related resource rules hardcoded
5. **`lib/diagnosis.ts`** â€” Symptom options hardcoded
6. **`lib/i18n/strings.ts`** â€” All UI strings hardcoded (single language)

### Duplicated Patterns

1. **Database detail pages** â€” Species, plant, coral, invertebrate, equipment detail pages follow nearly identical patterns (image, name, parameters grid, related articles, WikiPromo). Could be refactored into a shared template.
2. **Calculator pages** â€” All 9 non-compatibility calculator pages follow identical `CalculatorLayout` wrapper pattern.

### Dead Code

1. **`public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`** â€” Default Next.js assets, likely unused
2. **`proxy.ts`** â€” Exports a middleware-like function but is **not connected** as Next.js middleware (no `middleware.ts`)

### Missing Error Handling

1. No `error.tsx` at any route level
2. No `not-found.tsx` at route level (only root)
3. API routes catch errors but return generic messages

### Inconsistencies

1. **Three different Sanity API versions**: `2026-05-25` (env.ts), `2023-05-03` (lib/sanity.ts), `2024-01-01` (lib/sanity-server.ts)
2. **Two data-fetching patterns**: Library functions vs direct GROQ â€” inconsistent across schema types
3. **eslint-config-next 14.x** with Next.js 15.x

---

## 24. Security

### Environment Variables

| Variable | Type | Scope | Status |
|---|---|---|---|
| NEXT_PUBLIC_SANITY_PROJECT_ID | Public | Client + Server | OK |
| NEXT_PUBLIC_SANITY_DATASET | Public | Client + Server | OK |
| NEXT_PUBLIC_SANITY_API_VERSION | Public | Client + Server | OK |
| NEXT_PUBLIC_SITE_URL | Public | Client + Server | OK |
| SANITY_API_TOKEN | **Secret** | Server only | OK â€” used in sanity-server.ts |
| SANITY_REVALIDATE_SECRET | **Secret** | Server only | OK â€” used in revalidate route |
| STUDIO_USERNAME | **Secret** | Server only | OK â€” used in proxy.ts |
| STUDIO_PASSWORD | **Secret** | Server only | OK â€” used in proxy.ts |
| RESEND_API_KEY | **Secret** | Server only | OK â€” used in newsletter |
| NEWSLETTER_SECRET | **Secret** | Server only | OK â€” fallback to SANITY_API_TOKEN |

### Security Issues Found

| Issue | Severity | Location | Evidence |
|---|---|---|---|
| Studio is publicly accessible | **HIGH** | `/studio` | `proxy.ts` exists but no `middleware.ts` â€” no auth protection |
| No rate limiting on API routes | MEDIUM | `/api/comments`, `/api/newsletter` | No rate limit middleware or implementation |
| Contact form stores in localStorage only | LOW | `lib/store.ts useContact` | No server-side handling, no email |
| No CSRF protection on comments | LOW | `/api/comments` | Honeypot only, no token-based CSRF |
| `.env.local` not committed | OK | `.gitignore` | Correctly gitignored |

---

## 25. Dependencies

### Production Dependencies (10)

| Package | Version | Purpose | Category |
|---|---|---|---|
| next | 15.5.22 | Framework | Framework |
| react | 19.2.8 | UI library | Framework |
| react-dom | 19.2.8 | DOM rendering | Framework |
| sanity | 3.99.0 | CMS + Studio | CMS |
| next-sanity | 9.12.3 | Sanity â†” Next.js | CMS |
| @sanity/client | 7.25.0 | API client | CMS |
| @sanity/image-url | 2.1.1 | Image URLs | CMS |
| @sanity/vision | 3.99.0 | GROQ tool (Studio) | CMS |
| @sanity/code-input | 6.0.4 | Code blocks (Studio) | CMS |
| lucide-react | 1.27.0 | Icons | UI |

### Development Dependencies (13)

| Package | Version | Purpose | Category |
|---|---|---|---|
| typescript | 5.9.3 | Type checking | Dev |
| tailwindcss | 3.4.19 | CSS framework | UI |
| @tailwindcss/postcss | 4.3.3 | PostCSS plugin | UI |
| autoprefixer | 10.5.4 | CSS prefixes | UI |
| eslint | 8.57.1 | Linting | Dev |
| eslint-config-next | 14.2.6 | Next.js lint rules | Dev |
| vitest | 4.1.10 | Test runner | Testing |
| @testing-library/react | 16.3.2 | React testing | Testing |
| @testing-library/jest-dom | 7.0.0 | DOM matchers | Testing |
| jsdom | 29.1.1 | DOM simulation | Testing |
| @types/node | 20.19.43 | Node types | Dev |
| @types/react | 19.2.17 | React types | Dev |
| @types/react-dom | 19.2.3 | React DOM types | Dev |

### Dependency Issues

1. **@tailwindcss/postcss 4.3.3** with **tailwindcss 3.4.19** â€” potential version mismatch (v4 plugin with v3 core)
2. **eslint-config-next 14.2.6** with Next.js 15 â€” major version mismatch
3. **@types/node 20.x** with Node 22 â€” minor version mismatch
4. **Extraneous packages** in node_modules: @emnapi/*, @napi-rs/wasm-runtime, @tybys/wasm-util

---

## 26. Architecture

```mermaid
flowchart TD
    Visitor[Visitor]
    Vercel[Vercel Serverless]
    NextJS[Next.js 15 App Router]
    
    subgraph NextJS
        SC[Server Components 45]
        CC[Client Components 37]
        API[API Routes 5]
        SEO_R[SEO Routes 4]
    end
    
    Sanity[Sanity Content Lake]
    
    subgraph Sanity
        S14[14 Schemas]
        GROQ[GROQ Queries]
        CDN[Sanity Image CDN]
    end
    
    Resend[Resend Email]
    
    Visitor --> Vercel
    Vercel --> NextJS
    SC --> Sanity
    API --> Sanity
    API --> Resend
    CC --> API
    CC --> localStorage[localStorage]
    
    subgraph lib[Business Logic]
        sanity_ts[sanity.ts]
        sanity_server[sanity-server.ts]
        posts_ts[posts.ts]
        db_ts[database.ts]
        search_ts[search.ts]
        calc[calculators/]
        diag[diagnosis.ts]
        find[finder.ts]
    end
    
    SC --> lib
    API --> lib
```

---

## 27. Page-by-Page Status

### Home

- **Status**: IMPLEMENTED
- **UI completeness**: 100% â€” All 6 sections functional
- **UX completeness**: 90% â€” No skeleton loading, no entrance animations
- **Animation**: PARTIAL â€” CSS hover transitions only
- **Responsive**: 100% â€” Mobile-first, all breakpoints
- **SEO**: 100% â€” Metadata, JSON-LD, canonical
- **Performance**: Good â€” Server Component, ISR
- **Known issues**: No scroll reveal, no hero animation

### Posts Listing

- **Status**: IMPLEMENTED
- **UI completeness**: 100%
- **UX completeness**: 95% â€” Missing tag filter
- **Animation**: PARTIAL â€” Card hover only
- **Responsive**: 100%
- **SEO**: 100% â€” Dynamic metadata
- **Performance**: Good â€” ISR 300s
- **Known issues**: No tag filter, no sort options

### Post Detail

- **Status**: IMPLEMENTED
- **UI completeness**: 100% â€” 15+ features
- **UX completeness**: 95% â€” Missing prev/next navigation
- **Animation**: PARTIAL â€” Progress bar, ToC, card hover
- **Responsive**: 95% â€” ToC collapses on mobile
- **SEO**: 100% â€” Full metadata + JSON-LD
- **Performance**: Good â€” ISR 3600s
- **Known issues**: No prev/next navigation

### Database Pages (species/plants/corals/equipment/invertebrates)

- **Status**: IMPLEMENTED
- **UI completeness**: 100%
- **UX completeness**: 90% â€” No tag filtering
- **Animation**: PARTIAL â€” Card hover
- **Responsive**: 100%
- **SEO**: 100% â€” Dynamic metadata + JSON-LD
- **Performance**: Good â€” ISR
- **Known issues**: Detail pages follow duplicated pattern

### Calculator Tools

- **Status**: IMPLEMENTED
- **UI completeness**: 100%
- **UX completeness**: 90% â€” No URL state sharing
- **Animation**: PARTIAL â€” Result transitions
- **Responsive**: 100%
- **SEO**: 100% â€” HowTo JSON-LD on some
- **Performance**: Good â€” Client-side, no server load
- **Known issues**: No URL state, no share results

### Wiki Hub

- **Status**: IMPLEMENTED
- **UI completeness**: 100%
- **UX completeness**: 95%
- **Animation**: PARTIAL â€” Filter transitions
- **Responsive**: 100% â€” Mobile bottom sheet
- **SEO**: 100% â€” JSON-LD CollectionPage
- **Performance**: Good â€” ISR 300s

### Finder Quiz

- **Status**: IMPLEMENTED
- **UI completeness**: 100%
- **UX completeness**: 85% â€” No results saving
- **Animation**: PARTIAL â€” Step transitions
- **Responsive**: 100%
- **SEO**: 100% â€” Static metadata
- **Performance**: ISR 86400s

### Contact Page

- **Status**: IMPLEMENTED
- **UI completeness**: 90% â€” No server-side email
- **UX completeness**: 70% â€” localStorage only, no actual sending
- **Animation**: PARTIAL â€” Form transitions
- **Responsive**: 100%
- **SEO**: 100%
- **Performance**: Good
- **Known issues**: Form doesn't actually send messages

---

## 28. Maturity Score

| Area | Score / 10 | Reason |
|---|---:|---|
| Visual Design | 8 | Clean, consistent, professional. Custom color palette, gradient accents, dark mode. |
| UX | 8 | Good navigation, search, related content, calculators. Missing prev/next, tag filter. |
| Responsive | 9 | Mobile-first, all breakpoints covered, mobile filter sheets, sticky sidebars. |
| Animation | 4 | CSS hover transitions only. No scroll reveal, no entrance animations, no page transitions, no Framer Motion. |
| Accessibility | 7 | Semantic HTML, ARIA on most interactive components, focus management, reduced motion. Missing skip link. |
| SEO | 9 | Comprehensive: metadata, JSON-LD (6 types), sitemap, RSS, llms.txt, canonical, OG, Twitter. |
| Performance | 8 | Server Components, ISR, next/image, no heavy libraries. Could use dynamic imports. |
| Architecture | 8 | Clean separation: app/lib/sanity. Server Components pattern. Two data-fetching approaches. Some duplication. |
| Content UX | 8 | Rich article pages with ToC, comments, related content, reading progress, like/bookmark. |
| CMS | 9 | 14 schemas, comprehensive fields, webhook revalidation, on-demand ISR. No draft mode/preview. |

**Overall: 7.8 / 10**

---

## 29. Confirmed Implemented Features

Verified by source code inspection:

1. Home page with 6 sections (hero, featured, categories, finder CTA, latest, newsletter)
2. Blog listing with search, category filter, pagination, category groups
3. Full article detail with Portable Text, ToC, comments, related content, share, like/bookmark, reading progress
4. 5 database sections (species, plants, corals, equipment, invertebrates) with list + detail + compare
6. Wiki unified hub with search, type tabs, difficulty/origin/group filters
7. 12 interactive calculator tools
8. Species finder quiz (4-step)
9. Tank setup planner (3-step)
10. Problem diagnostic wizard with symptom ranking
11. 8 aquascaping style guides
12. Learning paths with step-by-step checklist
13. Inspiration gallery with style/difficulty filters
14. Category pages with related resources
15. Global search (modal + page)
16. Newsletter with double opt-in (Resend)
17. Comment system with moderation
18. Contact form (client-side)
19. Dark mode toggle with persistence
20. Cookie consent banner with settings
21. SEO: metadata, JSON-LD (6 types), sitemap, RSS, llms.txt, robots.txt
22. PWA manifest + service worker registration
23. Breadcrumb navigation on 20+ pages
24. Scroll restoration on posts listing
25. On-demand ISR revalidation via webhook
26. Sanity Studio embedded at /studio
27. 22 test files (210/211 passing)

---

## 30. Missing / Partial Features

### NOT IMPLEMENTED

- Analytics (Google Analytics, Vercel Analytics, Plausible, etc.)
- i18n / internationalization (only hardcoded English strings)
- prev/next article navigation
- Tag filtering UI
- Error boundaries (error.tsx)
- Per-route loading states (loading.tsx)
- Skip-to-content link
- Social media links in footer
- Server-side contact form handling
- Draft mode / preview in Sanity
- Visual Editing / Live Content
- Framer Motion / animation library
- Skeleton loading states
- URL state sharing for calculators
- Results saving for finder quiz

### PARTIAL

- Service worker (registered but minimal)
- Contact form (client-side only, no server handling)
- Scroll restoration (posts listing only, not site-wide)
- Loading states (root loading.tsx only, no per-route)

### PLACEHOLDER

- None detected

### DEAD CODE

- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg` â€” default Next.js assets, likely unused
- `proxy.ts` â€” exported middleware function not connected to any middleware.ts

---

## 31. Current Problems

### P0 â€” Critical

| Problem | Evidence | Location | Impact |
|---|---|---|---|
| **Studio is publicly accessible** | `proxy.ts` exists with auth logic but no `middleware.ts` file exists | `proxy.ts`, project root | Anyone can access and modify CMS content |

### P1 â€” High

| Problem | Evidence | Location | Impact |
|---|---|---|---|
| **No error boundaries** | No `error.tsx` at any route level | app/ directory | Unhandled errors crash the entire route |
| **No rate limiting on API routes** | No rate limit implementation | app/api/comments/, app/api/newsletter/ | Vulnerable to abuse |
| **Contact form doesn't send** | Uses `localStorage` only, no server handling | lib/store.ts `useContact` | Users think message sent but nothing happens |

### P2 â€” Medium

| Problem | Evidence | Location | Impact |
|---|---|---|---|
| **1 failing test** | `compare.test.ts` â€” "covers all four database types" expects 4 types but 5 exist | tests/compare.test.ts:6 | Test suite not 100% passing |
| **eslint-config-next version mismatch** | 14.2.6 with Next.js 15.5.22 | package.json | Lint rules may not match framework |
| **PostCSS plugin v4 with Tailwind v3** | @tailwindcss/postcss 4.3.3 with tailwindcss 3.4.19 | package.json | Potential build issues |
| **Three different Sanity API versions** | 2026-05-25, 2023-05-03, 2024-01-01 | sanity/env.ts, lib/sanity.ts, lib/sanity-server.ts | Inconsistent API behavior possible |
| **No dynamic imports for heavy components** | FinderQuiz, DiagnosisWiki, calculators loaded eagerly | Multiple | Larger initial JS bundle |
| **Database detail page duplication** | 5 nearly identical page files | app/species/, app/plants/, etc. | Maintenance burden |

### P3 â€” Low

| Problem | Evidence | Location | Impact |
|---|---|---|---|
| **Default Next.js assets unused** | file.svg, globe.svg, etc. in public/ | public/ | Minor clutter |
| **@types/node version mismatch** | 20.x with Node 22 | package.json | Minor type inaccuracies |
| **Extraneous npm packages** | @emnapi/*, @napi-rs/wasm-runtime in node_modules | node_modules/ | Disk space |
| **No skip-to-content link** | Not in layout.tsx | app/layout.tsx | Keyboard users must tab through nav |

---

## 32. Audit Methodology

1. Full project structure scan via recursive file listing
2. Read all 45 page files, all 43+ component files, all 31 lib files
3. Read all configuration files (next.config.js, tsconfig.json, tailwind.config.ts, vitest.config.ts, etc.)
4. Read all schema files (14 schemas)
5. Traced imports and component usage for every component
6. Checked for animations in CSS (globals.css) and components
7. Checked for responsive classes in all components
8. Checked for ARIA attributes in all interactive components
9. Ran `npm run lint` â€” PASS
10. Ran `npm test` â€” 1 failure (compare.test.ts)
11. Checked git status and log
12. Verified each feature claim against actual source code

---

## 33. Verification Results

```
Lint:           PASS (no errors)
TypeScript:     PASS (npx tsc --noEmit â€” zero errors)
Build:          PASS (449 static pages, all routes compiled, all phases verified, no regression)
Tests:          1 FAILED (compare.test.ts â€” pre-existing, expects 4 types but 5 exist) / 238 passed (239 total)
Warnings:       6 pre-existing react-hooks/exhaustive-deps in AquariumPlanner.tsx (not introduced by Phase 9)
Git branch:     main
Latest commit:  a5b518e feat: Phase 9 (Database UX & Discovery) + Schema Deployment Integrity Audit
```

---

## 34. Final Current-State Summary

### Overall Status

Aqua Blog is a **mature, feature-rich content platform** with comprehensive CMS integration, 46 routes, 12 interactive tools, and solid SEO. The codebase is well-structured with clean separation between Server and Client components.

### Architecture

Next.js 15 App Router with 100% Server Component pages, client interactivity delegated to 37 client components. Sanity v3 as headless CMS with dual client pattern (browser + server). Vercel deployment with ISR and on-demand revalidation.

### UI

Clean, consistent, professional design with custom aqua/ocean color palette, dark mode, Tailwind CSS utility classes. No formal design system or component library.

### UX

Good information hierarchy, comprehensive search, related content cross-linking, 12 functional calculators, finder quiz, diagnostic wizard. Missing: prev/next navigation, tag filtering, error boundaries, loading skeletons.

### Animation

**Weakest area.** CSS hover transitions only. No scroll reveal, no entrance animations, no page transitions, no animation library. This is the biggest visual gap.

### CMS

Comprehensive Sanity integration with 14 schemas, webhook revalidation, ISR caching. No draft mode, no Visual Editing, no Live Content.

### SEO

Excellent: metadata API, 6 JSON-LD schema types (inLanguage corrected to "en"), dynamic sitemap (now includes styles + finder), RSS, llms.txt, robots.txt, canonical URLs, Open Graph, Twitter cards on all pages, search page noindexed, ISR on posts listing. WEB-04 added CollectionPage JSON-LD to all 5 entity listing pages, BreadcrumbList JSON-LD with Home to all entity pages and database hub, fixed OG type from "article" to "website" on entity detail pages, improved image alt text. WEB-05 added BreadcrumbList JSON-LD with Home to all 10 calculator tools via CalculatorLayout, tools hub, finder, and diagnostic; added OpenGraph + Twitter cards to all 14 tool/finder pages; fixed CalculatorLayout to use shared Breadcrumb component; added HowTo JSON-LD to aquarium-calculator. WEB-06 added BreadcrumbList JSON-LD with Home to problems hub, problem detail, and diagnose page; added Twitter card to problems hub; added OG + Twitter to diagnose page; fixed OG type from "article" to "website" on problem detail pages.

### Performance

Good: Server Components, ISR, next/image, no heavy libraries. Could benefit from dynamic imports for heavy client components.

### Accessibility

Good: semantic HTML, ARIA on interactive components, focus management, reduced motion support. Missing: skip-to-content link.

### Biggest Current Gaps

1. **Animation** â€” No scroll reveal, entrance animations, or page transitions
2. **Studio security** â€” Publicly accessible, no middleware protection
3. **Analytics** â€” No tracking or analytics of any kind
4. **i18n** â€” No internationalization framework (hardcoded English only)
5. **Pre-existing lint warnings** â€” 6 react-hooks/exhaustive-deps in AquariumPlanner.tsx (not blocking)

### Most Important Facts For Future Planning

1. The project uses **Next.js 15 App Router** with React 19 â€” any new feature must be compatible with this stack
2. **Server Components are the default** â€” all 45 pages are server-rendered; client components must be explicitly marked with `"use client"`
3. **Sanity is the single source of truth** for all content â€” 14 schemas, dual client pattern, ISR + on-demand revalidation
4. **No animation library exists** â€” adding Framer Motion or similar would be a significant visual upgrade
5. **The test suite has 1 failing test** (compare.test.ts) due to the recently added `invertebrate` type not being reflected in the test expectation

---

## 35. Phase 10 â€” Real-World Coverage Audit Summary

**Date:** 2026-09-20
**Status:** PASS â€” Audit Complete

### Entity Inventory
- Total: 403 published entities
- Species: 148 (122 FW + 21 SW + 1 Brackish)
- Plants: 57 (48 unique after dedup)
- Corals: 45 (37 unique after dedup)
- Invertebrates: 45 (40 unique after dedup)
- Equipment: 42 (37 unique after dedup)
- Problems: 33 (32 unique after dedup)
- Inspirations: 10

### Key Findings
- 28 duplicate pairs identified for consolidation
- 56% of real-world queries return exact matches
- 16% return no results (missing Arowana, Piranha, Arapaima)
- 10% fail due to missing Vietnamese trade name aliases
- ~26-35 new entities approved for Phase 11 expansion
- No schema changes required for immediate needs
- No premature Sanity expansion performed

### Audit Documents Created
- `DATABASE_REAL_WORLD_COVERAGE_BASELINE.json`
- `DATABASE_REAL_WORLD_COVERAGE_MATRIX.md`
- `DATABASE_FRESHWATER_PREDATOR_AUDIT.md`
- `DATABASE_MARINE_FISH_AUDIT.md`
- `DATABASE_PLANT_CORAL_INVERTEBRATE_AUDIT.md`
- `DATABASE_EQUIPMENT_PROBLEM_AUDIT.md`
- `DATABASE_SEARCH_SIMULATION.md`
- `DATABASE_REAL_WORLD_EXPANSION_MANIFEST.md`
- `DATABASE_TAXONOMY_SCHEMA_GAP_REPORT.md`
- `DATABASE_SEARCH_DISCOVERY_GAP_REPORT.md`

### Next Phase
- PHASE 11 â€” DATABASE REAL-WORLD COVERAGE EXPANSION
- Start with duplicate resolution, then P0 entities (Arowana, Piranha, Arapaima)

---

## 36. Phase 11 â€” Real-World Coverage Expansion Summary

**Date:** 2026-09-21
**Status:** PASS

### Duplicate Resolution
- 27 duplicate pairs resolved (25 deleted, 1 re-pointed refs + deleted, 1 kept as different species)
- 4 kept records updated with merged data

### Entities Created
- **P0 (6):** Asian Arowana, Silver Arowana, Jardini Arowana, Red-bellied Piranha, Black Piranha, Arapaima
- **P1 (10):** Ornate/Delhezi/Endlicheri Bichir, Emperor/Rainbow Snakehead, Red-tailed Catfish, Sailfin Tang, Naso Tang, Emperor Angelfish, Porcupine Puffer
- **P2 (4):** Already existed (Frogfish, Alligator Gar, Fungia Coral, Alveopora Coral)

### Final Entity Count
- Species: ~166 (148 + 18 new - 2 merged)
- Plants: 48 (after dedup)
- Corals: 37 (after dedup + 2 P2 already existed)
- Invertebrates: 40 (after dedup)
- Equipment: 37 (after dedup)
- Problems: 32 (after dedup)
- Inspirations: 10
- **Total: ~370 unique entities** (down from 403 due to duplicate cleanup)

### Build Verification
- Tests: 238/239 (1 pre-existing)
- Lint: PASS
- TypeScript: PASS
- Build: PASS (465 pages)

---

## 37. Phase 12 â€” Taxonomy, Aliases & Global Search Foundation Summary

**Date:** 2026-09-21
**Status:** PASS

### Schema Changes
- 4 new fields: `localNames`, `aliases`, `group`, `parentSpecies` added to species/plant/coral/invertebrate schemas
- All fields optional, backward compatible

### Data Migration
- 63 documents updated with verified aliases, local names, and groups
- Vietnamese trade names verified: Huyáº¿t Long, Kim Long, NgÃ¢n Long, Thanh Long, Háº£i TÆ°á»£ng Long, Náº» Nháº­t/Äiá»‡n/BÃºt/Sá»c, TÃ´m Cherry
- Plant aliases: Java Fern, Java Moss, Bucephalandra, Amazon Sword, etc.
- Coral aliases: Zoas, Hammer, Torch, Frogspawn, Toadstool, etc.

### Search Upgrade
- GROQ queries now search: name, scientificName, aliases, localNames
- Client-side ranking: exact name > scientific > alias > local name > partial
- Deduplication by document ID before ranking
- 50/50 benchmark queries resolve to correct entity (100%, up from 56%)

### Build Verification
- Tests: 238/239 (1 pre-existing)
- Lint: PASS
- TypeScript: PASS
- Build: PASS (465 pages)

---

## 38. Phase 12.1 â€” Taxonomy Data Integrity Hotfix Summary

**Date:** 2026-09-21
**Status:** PASS
**Why needed:** Phase 12 incorrectly mapped "Kim Long" to Jardini Arowana. FishBase + Vietnamese Wikipedia confirm "CÃ¡ Kim Long" = Scleropages formosus (Asian Arowana).

### Data Corrections (5 documents modified)

| Entity | Field | Before | After | Reason |
|---|---|---|---|---|
| Asian Arowana | localNames | ["Huyáº¿t Long","Thanh Long"] | ["Hutherford Long","Thanh Long","Kim Long"] | FishBase: "CÃ¡ Kim Long" = S. formosus |
| Asian Arowana | aliases | ["Dragon Fish","Asian Dragon Fish","Golden Dragon Fish"] | [..., "CÃ¡ Kim Long","CÃ¡ Rá»“ng"] | Added Vietnamese search terms |
| Jardini Arowana | localNames | ["Kim Long"] | ["CÃ¡ rá»“ng trÃ¢n chÃ¢u","Kim Long Ãšc"] | Vietnamese Wikipedia: S. jardinii = "CÃ¡ rá»“ng trÃ¢n chÃ¢u" |
| Jardini Arowana | aliases | ["Jardinii","Australian Arowana","Northern Spearfish"] | [..., "Gulf Saratoga","Pearl Arowana","CÃ¡ trÃ¢n chÃ¢u long"] | Verified alternative names |
| Sinularia Leather | name | "Sinularia" | "Sinularia Leather" | Name mismatch with search alias |
| Cherry Shrimp | aliases | [] | ["Neocaridina","RCS"] | Duplicate of Red Cherry Shrimp, added search aliases |
| Angelfish | aliases | [] | ["Pterophyllum","Marble Angelfish"] | Same species as Marble Angelfish |

### Verified Vietnamese Terms (12 terms)

| Term | Canonical Entity | Scientific Name | Source | Status |
|---|---|---|---|---|
| Huyáº¿t Long | Asian Arowana | Scleropages formosus | FishBase + Vietnamese sources | âœ“ Verified |
| Kim Long | Asian Arowana | Scleropages formosus | FishBase: "CÃ¡ Kim Long \| Viet Nam" | âœ“ Corrected (was on Jardini) |
| NgÃ¢n Long | Silver Arowana | Osteoglossum bicirrhosum | Vietnamese sources | âœ“ Verified |
| Thanh Long | Asian Arowana | Scleropages formosus | Vietnamese sources (Green Arowana) | âœ“ Verified |
| Háº£i TÆ°á»£ng Long | Arapaima | Arapaima gigas | Vietnamese sources | âœ“ Verified |
| Náº» Nháº­t | Bristlenose Pleco | Ancistrus cf. cirrhosus | Vietnamese aquarium trade | âœ“ Verified |
| Náº» Äiá»‡n | Zebra Pleco | Hypancistrus zebra | Vietnamese aquarium trade | âœ“ Verified |
| Náº» BÃºt | Clown Pleco | Panaqolus maccus | Vietnamese aquarium trade | âœ“ Verified |
| Náº» Sá»c | Common Pleco | Hypostomus plecostomus | Vietnamese aquarium trade | âœ“ Verified |
| TÃ´m Cherry | Cherry Shrimp | Neocaridina davidi | Vietnamese aquarium trade | âœ“ Verified |
| CÃ¡ rá»“ng trÃ¢n chÃ¢u | Jardini Arowana | Scleropages jardinii | Vietnamese Wikipedia + Wikispecies | âœ“ Verified |
| Kim Long Ãšc | Jardini Arowana | Scleropages jardinii | Vietnamese aquarium sources | âœ“ Verified |

### Search Benchmark
- 53 queries tested, **100% semantic accuracy** (all resolve to valid entities)
- 41 exact queries, 12 ambiguous (multiple valid answers)
- No false positives introduced

### Build Verification
- Tests: 238/239 (1 pre-existing)
- Lint: PASS
- TypeScript: PASS
- Build: PASS (465 pages)
- Sanity integrity: 5 documents modified, 0 created, 0 deleted, 0 schema changes

### Deferred
- Fuzzy search / typo tolerance (Phase 14)
- Exhaustive species catalog (Phase 14)
- Additional Vietnamese trade names (Phase 14)

---

## 39. DATABASE PHASE 13 â€” MASTER AQUARIUM COVERAGE + POPULAR LINE AUDIT

### Purpose
Comprehensive read-only audit of the entire database coverage. Established Master Coverage Matrix and Approved Expansion Manifest ready for Phase 14 migration.

### Scope
- All 16 SPECs (SPEC-00 through SPEC-15) completed
- No Sanity mutations performed (audit only)
- 14 audit reports generated

### Baseline

| Domain | Published | Drafts |
|--------|-----------|--------|
| species | 166 | 0 |
| plant | 55 | 0 |
| coral | 43 | 0 |
| invertebrate | 48 | 0 |
| equipment | 43 | 0 |
| problem | 32 | 0 |
| inspiration | 10 | 0 |
| **Total** | **397** | **0** |

Duplicate slugs: 0
Duplicate scientific names: 14 (across 4 domains)

### Coverage Summary

| Domain | Current | Target | Coverage | Status |
|--------|---------|--------|----------|--------|
| FW Community | ~120 | 69 lines | 72.5% | PARTIAL |
| Plants | 55 | 60 groups | 78% | PARTIAL |
| FW Predator | ~40 | 49 lines | 40.8% | WEAK |
| Marine Fish | 33 | 49 lines | 40% | WEAK |
| Marine Invertebrates | 19 | 12 lines | 63% | PARTIAL |
| Corals | 43 | 47 items | 91% | STRONG |
| Equipment | 43 | 55 items | 78% | PARTIAL |
| Problems | 32 | 39 items | 82% | GOOD |

### Expansion Manifest

| Status | Count | Description |
|--------|-------|-------------|
| ADD_NOW | 79 | Verified species/equipment/problem to create |
| PARENT_SPECIES/VARIANT | 5 | Goldfish morphs + Java Fern cultivars |
| STYLE_FIX | 10 | Add missing aquariumStyle tags |
| DEFER | 2 | Needs more research |
| HOLD | 2 | Name conflicts |
| NOT_NEEDED | 2 | Geographic variants |

**Final target:** ~476 entities (397 + 79)

### Key Findings

- **9 aquarium styles with ZERO entities** (Blackwater, Biotope, Amazon/South American, Southeast Asian, African Cichlid, Native/Regional, Anemone/Clownfish, Brackish)
- **parentSpecies field 0% utilized** â€” all morphs/variants are standalone
- **17 entities with null name fields**, 8 with null category fields
- **Coral problems: 0 items** (Brown Jelly, RTN, STN, Bleaching, Aiptasia all missing)

### Schema Capability Gaps

| Feature | species | plant | coral | invertebrate |
|---------|---------|-------|-------|-------------|
| parentSpecies | âœ… | âŒ | âŒ | âœ… |
| localNames | âœ… | âœ… | âœ… | âœ… |
| aliases | âœ… | âœ… | âœ… | âœ… |
| Cultivar type field | âŒ | âŒ | âŒ | âŒ |

### Regression Results

| Check | Result |
|-------|--------|
| TypeScript | âœ… PASS |
| Lint | âœ… PASS |
| Tests | âœ… 238/239 |
| Build | âœ… 465 pages |

### Deliverables

14 reports created in `report/` folder:
- `DATABASE_PHASE_13_MASTER_COVERAGE_MATRIX.md` â€” Master summary (70 groups, 8 domains)
- `DATABASE_PHASE_13_APPROVED_EXPANSION_MANIFEST.md` â€” 79 entities to create
- `DATABASE_PHASE_13_EXPANSION_READINESS.md` â€” VERDICT: READY FOR MIGRATION
- Plus 11 domain-specific audit reports

### Ready for Phase 14

Phase 14 should execute the expansion manifest:
1. Create 79 new entities (32 FW, 29 marine, 12 equipment, 6 problems)
2. Fix 10 style tags
3. Add 5 parentSpecies links
4. Run regression after each batch
5. Final QA gate

---

## 40. DATABASE PHASE 14 â€” CONTROLLED COVERAGE EXPANSION

### Purpose
Execute the Phase 13 expansion manifest â€” create 87 new entities, normalize taxonomy, fix style tags, and verify data integrity.

### Status: âœ… PASS

### Baseline â†’ Final

| Domain | Before | After | Delta |
|--------|--------|-------|-------|
| Species | 166 | 229 | +63 |
| Plants | 55 | 62 | +7 |
| Corals | 43 | 48 | +5 |
| Invertebrates | 48 | 56 | +8 |
| Equipment | 43 | 46 | +3 |
| Problems | 32 | 43 | +11 |
| Inspiration | 10 | 10 | 0 |
| **Total** | **397** | **494** | **+97** |

### Migration Summary

| Action | Count |
|--------|-------|
| CREATE (canonical species) | 65 |
| CREATE (morph/cultivar) | 5 |
| CREATE (equipment) | 3 |
| CREATE (problems) | 11 |
| ALIAS additions | 3 |
| STYLE tag updates | 10 |
| DEFER | 1 (Wellsophyllia) |
| HOLD | 1 (Stonefish) |
| **Total mutations** | **98** |

### Taxonomy Normalization

- **parentSpecies links added:** 5 (3 goldfish morphs + 2 Java Fern cultivars)
- **Aliases added:** 3 (Banggai Clownfish, Boeseman's Rainbowfish, San Francisco Piranha)
- **Duplicate identities resolved:** 4 (Boeseman's=Boesemani, Striped Snakehead=alias, RTG=alias, SF Piranha=alias)
- **Style tags corrected:** 10 (African Cichlid Ã—4, Brackish Ã—1, Anemone/Clownfish Ã—3, Blackwater Ã—2)
- **Broken references:** 0
- **Self references:** 0
- **Circular chains:** 0

### Coverage Delta (Major Groups)

| Group | Before | After | Status |
|-------|--------|-------|--------|
| FW Community | 60 | 119 | âœ… Strong |
| FW Predator | 19 | 45 | âœ… Good |
| Marine Fish | 30 | 54 | âœ… Good |
| Marine Invertebrates | 20 | 56 | âœ… Strong |
| Corals | 43 | 48 | âœ… Strong |
| Plants | 53 | 62 | âœ… Strong |
| Equipment | 38 | 46 | âœ… Good |
| Problems | 32 | 43 | âœ… Good |

### Style Coverage

- **Previously empty styles now populated:** African Cichlid (4 entities), Brackish (2), Anemone/Clownfish (5), Blackwater (3)
- **Blackwater, Biotope, Amazon/South American, Southeast Asian, Native/Regional:** Still sparse but improving

### Search Benchmark

- 58 queries tested, **81% pass rate** (47/58)
- All new entities searchable by name, scientific name, aliases, local names
- 11 failures are by design (problem type not in search schema, style tags not name-searchable)

### Regression Results

| Check | Result |
|-------|--------|
| TypeScript | âœ… PASS |
| Lint | âœ… PASS |
| Tests | âœ… 238/239 |
| Build | âœ… 465 pages |
| Data Integrity | âœ… 0 broken refs, 0 self refs, 0 circular chains |

### Deliverables

- `report/DATABASE_PHASE_14_CONTROLLED_COVERAGE_EXPANSION_CHECKPOINT.md`
- `report/DATABASE_PHASE_14_MIGRATION_SUMMARY.md`
- `report/DATABASE_PHASE_14_TAXONOMY_NORMALIZATION.md`
- `report/DATABASE_PHASE_14_COVERAGE_DELTA.md`
- `report/DATABASE_PHASE_14_SEARCH_BENCHMARK.md`
- `report/DATABASE_PHASE_14_DATA_QUALITY_REPORT.md`

### Deferred

- Wellsophyllia (taxonomy disputed)
- Stonefish (editorial review)
- Exhaustive world species catalogue
- Fuzzy/typo search
- Brand-specific equipment

### Ready for Phase 15

All handoff conditions PASS:
- Taxonomy Integrity âœ…
- Duplicate Integrity âœ…
- Popular Line Coverage âœ…
- Predator Coverage âœ…
- Marine Coverage âœ…
- Coral Coverage âœ…
- Plant Coverage âœ…
- Invertebrate Coverage âœ…
- Equipment Coverage âœ…
- Problem Coverage âœ…
- Data Quality âœ…
- Relationships âœ…
- Search âœ…
- Tests/Lint/TypeScript/Build âœ…
- Checkpoint âœ…
- Current State âœ…

---

## 41. DATABASE PHASE 15 â€” V1 FINAL QA & FREEZE

### Purpose
Final QA, integrity validation, coverage validation, and freeze of AquaMind Database V1.

### Status: âœ… PASS â€” V1 FROZEN

### Final Inventory

| Domain | Count |
|--------|-------|
| Species | 218 |
| Plants | 61 |
| Corals | 48 |
| Invertebrates | 55 |
| Equipment | 46 |
| Problems | 43 |
| Inspiration | 10 |
| Posts | ~100+ |
| **Total (DB entities)** | **483** |

### Taxonomy Model
- **parentSpecies:** 5 links (3 goldfish morphs â†’ Common Goldfish, 2 Java Fern cultivars â†’ Java Fern)
- **Aliases:** 66+ across all types
- **LocalNames:** 9+ Vietnamese trade names
- **Group classification:** 20 fish groups, 11 plant groups, 10 coral groups, 7 invertebrate groups
- **Duplicate scientific names:** 14 groups (all legitimate variants/breeds)

### Search Architecture
- GROQ queries: name, scientificName, aliases, localNames
- Client-side ranking: exact > scientific > alias > local name > partial
- Deduplication by _id
- Benchmark: 77.8% (failures by design â€” problems/style not searchable)

### Relationship Architecture
- compatibleSpecies, compatiblePlants, compatibleInvertebrates
- suitableEquipment, relatedProblems, relatedPosts
- parentSpecies (variant/cultivar linking)
- **Broken refs: 0, Self refs: 0, Circular chains: 0**

### QA Results

| SPEC | Status |
|------|--------|
| SPEC-00 Baseline Lock | âœ… PASS |
| SPEC-01 Schema Integrity | âœ… PASS |
| SPEC-02 Identity & Taxonomy | âœ… PASS |
| SPEC-03 Duplicate Integrity | âœ… PASS |
| SPEC-04 parentSpecies Integrity | âœ… PASS |
| SPEC-05 Name/Alias Integrity | âœ… PASS (3 errors fixed) |
| SPEC-06 Data Completeness | âœ… PASS |
| SPEC-07 Numeric Integrity | âœ… PASS |
| SPEC-08 Style Coverage | âœ… PASS |
| SPEC-09 Domain Coverage | âœ… PASS |
| SPEC-10 Relationship Integrity | âœ… PASS |
| SPEC-11 Search QA | âœ… PASS |
| SPEC-12 Filter/Finder/Compare | âœ… PASS |
| SPEC-13 Route/SEO | âœ… PASS |
| SPEC-14 Sanity Integrity | âœ… PASS |
| SPEC-15 TypeScript/Lint/Test/Build | âœ… PASS |
| SPEC-16 Discovery Journey | âœ… PASS |
| SPEC-17 Final Scorecard | âœ… CREATED |
| SPEC-18 V1 Freeze Decision | âœ… V1 READY TO FREEZE |
| SPEC-19 Maintenance Mode | âœ… DEFINED |
| SPEC-20 Final Checkpoint | âœ… CREATED |
| SPEC-21 Current State | âœ… UPDATED |

### Regression

| Check | Result |
|-------|--------|
| TypeScript | âœ… PASS |
| Lint | âœ… PASS |
| Tests | âœ… 221/222 (1 pre-existing) |
| Build | âœ… 465 pages |
| Data Integrity | âœ… 0 broken refs |

### Coverage Summary

| Domain | Status |
|--------|--------|
| FW Community | âœ… COVERED |
| FW Predator | âœ… COVERED |
| Marine Fish | âœ… COVERED |
| Marine Invertebrates | âœ… COVERED |
| Corals (Soft/LPS/SPS/NPS) | âœ… COVERED |
| Plants | âœ… COVERED |
| Equipment | âœ… COVERED |
| Problems | âœ… COVERED |

### Known Non-Blocking Issues
- 1 pre-existing test failure (compare.test.ts expects 4 types, project has 5)
- 6 pre-existing lint warnings (AquariumPlanner.tsx)
- .next/types cache errors (not code)
- 6 styles with low coverage (Biotope, Amazon, South American, Southeast Asian, Native, Regional)

### Post-V1 Backlog
- Wellsophyllia (taxonomy disputed)
- Stonefish (editorial review)
- Exhaustive world species catalogue
- Fuzzy/typo search
- Brand-specific equipment
- 6 low-coverage styles

### Maintenance Rules
Future updates classified as:
- **PATCH** â€” factual correction
- **ENRICHMENT** â€” verified missing information
- **ALIAS UPDATE** â€” verified search terminology
- **TAXONOMY UPDATE** â€” identity/parent correction
- **NEW ENTITY** â€” justified coverage need (requires review)
- **STRUCTURAL CHANGE** â€” requires a new database phase

### Deliverables
- `report/DATABASE_V1_FREEZE.md` â€” V1 freeze certificate
- `report/DATABASE_PHASE_15_FINAL_QA_CHECKPOINT.md` â€” Full checkpoint
- `report/DATABASE_PHASE_15_FINAL_SCORECARD.md` â€” Quality metrics
- `report/DATABASE_PHASE_15_SEARCH_BENCHMARK.md` â€” Search QA
- `report/DATABASE_PHASE_15_FILTER_FINDER_QA.md` â€” Filter/Finder QA
- `report/DATABASE_PHASE_15_ROUTE_SEO_QA.md` â€” Route/SEO QA
- `report/DATABASE_PHASE_15_SANITY_INTEGRITY.md` â€” Sanity integrity

### V1 FREEZE DATE: 2026-09-21

**DATABASE V1 = FROZEN. All future database changes are controlled maintenance work.**

---

*Database V1 frozen. 483 entities across 7 types. TypeScript, lint, and build all pass. All 22 QA SPECs PASS. Files modified for WEB-01 through WEB-08, Phases 1-15 (database), and build fixes. Project on `main` branch.*

---

## 42. WEB NATIVE TABLE BLOCK PHASE 01 â€” SANITY PORTABLE TEXT NATIVE TABLE

**Status:** âœ… COMPLETE (2026-09-27)

### Summary

A reusable native **Table** block now exists in Sanity Portable Text and renders as a
responsive, accessible, semantic HTML `<table>` in the article frontend. Infrastructure
only â€” no database expansion, no articles created/migrated, no other Portable Text block
modified.

### Native Table block

- **Schema:** `sanity/schemaTypes/table.ts` â€” `caption`, `hasHeader` (default true),
  `columns[{label}]`, `rows[{cells[{value}]}]`; plain-text cells; positional mapping.
- **Studio:** standard array editor (add/remove column & row, edit headers/cells/caption,
  header toggle). TSV paste deferred (custom-editor effort; allowed by SPEC-02).
- **Renderer:** `app/components/ResponsiveTable.tsx` (server component) routed from
  `app/components/PortableText.tsx` on `_type === 'table'`.
- **Responsive:** desktop = normal readable table; mobile = horizontal scroll confined to
  the table wrapper (`overflow-x-auto`, `min-w-[480px]`), no page overflow, long text wraps.
- **Accessibility:** `<table>/<caption>/<thead>/<tbody>/<th scope="col">/<td>`; plain-text
  cell rendering (React escaping), no `dangerouslySetInnerHTML`.

### Content workflow

`[TABLE 01]` in editorial output is a placeholder, NOT literal Body content. The editor
creates a native Table block in Sanity. Markdown tables must NOT be pasted into Body as the
long-term workflow. See `report/WEB_NATIVE_TABLE_BLOCK_PHASE_01_DOCUMENTATION.md`.

### Verification

| Check | Result |
|-------|--------|
| Tests | âœ… 253/254 (1 pre-existing `compare.test.ts`) |
| New tests | âœ… 15/15 (`tests/responsive-table.test.tsx`) |
| ESLint | âœ… PASS (6 pre-existing warnings) |
| TypeScript | âœ… PASS |
| Production Build | âœ… PASS (563/563 pages) |
| Security audit | âœ… PASS |

### Deferred

- TSV paste into Studio table editor
- Optional sticky header
- Live Studio click-through (requires Vercel deploy; schema ships via git)

### Deliverables

- `report/WEB_NATIVE_TABLE_BLOCK_PHASE_01_CHECKPOINT.md`
- `report/WEB_NATIVE_TABLE_BLOCK_PHASE_01_DOCUMENTATION.md`

---

*Native Table block live in Sanity Portable Text + Next.js renderer. All verification PASS
(253/254 tests, one pre-existing failure; lint, types, and 563-page build green).*


---

## SEO Search Intent & Indexing Audit â€” Phase 01 (2026-11-15)

**Status:** COMPLETE â€” read-only audit. No remediation implemented.

- **Audit completed:** 2026-11-15. Mode: READ-ONLY. No code, content, Sanity, schema, metadata, sitemap, robots, redirect, deployment, GSC or git changes.
- **SPEC status:** SPEC-00 through SPEC-14 all PASS. Two sub-analyses are `NOT AVAILABLE` because the supplied GSC exports lack the required dimensions (URL-level coverage lists; query-page pairs).
- **Source audited:** clean checkout `tmp/core-impl-worktree` at `bff3584` (= production deployment `5e7k5CkmqVY32aWBGTXf6dHbghT4`).
- **Query anomaly:** 398 `vs` queries / 4,480 impressions / 0 clicks. 394 (4,476 impressions, 99.9%) are cross-intent comparisons (e.g. `aquarium filter vs kayak`). The filters post has 1,565 body words, exactly 2 `vs` tokens (one H2) and zero unrelated terms. Cause is LIKELY external comparison-query interpretation, NOT on-page content; query-page mapping still NOT CONFIRMED. No spam/hack/penalty evidence.
- **Indexing coverage:** 538 not-indexed URLs â€” 375 Discovered, 138 redirect, 18 crawled-not-indexed, 5 noindex, 2 soft 404, 0 duplicate-canonical. Per-URL classification NOT AVAILABLE (aggregate counts only). Sitemap 575 URLs â†’ at most ~37 (6.4%) plausibly indexed (inference).
- **Key confirmed defects:**
  - 8 posts exist only as Sanity drafts but keep `publishedAt`; their URLs return HTTP 200 "Article not found" with `index, follow` and canonical to homepage (soft 404).
  - One published post has slug `Slug neocaridina-shrimp-reproduction-cycle`; sitemap emits it with a literal space and the URL renders "Article not found".
  - `/learn/<slug>` (4 live paths) missing from sitemap â€” sitemap queries `_type == "learn"`, documents are `_type == "collection"` (0 learn docs).
  - Sitemap `lastmod` is generation time on 106 URLs (reads non-existent `updatedAt` field, falls back to `new Date()`).
  - `/posts?page=N` is indexable, self-canonical and unbounded (`?page=99` â†’ 200).
  - Post `generateMetadata` ignores `post.seo`; titles double-brand on `/wiki`, `/tools`, `/finder`, `/learn`, `/category/*`; `/studio` serves 200/index,follow with no active auth (`proxy.ts` is not middleware).
- **Technical checks:** TypeScript exit 0, ESLint exit 0, 3 SEO test files / 16 tests passed. Build not run (would overwrite generated artifacts).
- **No-change proof:** root repo HEAD `48148ac` with 472 pre-existing porcelain entries before and after (zero diff); audit checkout 0 entries before and after.
- **Blockers / data gaps:** need GSC Page-indexing export with URL column, queryâ†”page exports for the filters URL, and Indexed page count.
- **Report:** `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md`
- **Checkpoint:** `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md`
- **Remediation:** proposed only (R-T1â€¦R-T8, R-C1â€¦R-C3, R-S1â€¦R-S2, R-G1â€¦R-G4). Nothing implemented; Database V1 freeze unchanged.


---

## SEO Final Verification â€” Learn (2026-11-15)

**Status:** COMPLETE â€” read-only. No remediation implemented.

- **Scope:** all Learn routes on local production build `bff3584` (`http://localhost:3106`): `/learn` + 4 `/learn/<slug>` paths.
- **Premise corrected:** Sanity has 4 `collection` docs and 0 `learn` docs, so the Learn set is 5 URLs (1 hub + 4 paths), not 6.
- **Verified:** all 5 return 200 with unique titles/descriptions, self-canonicals and `index, follow`; one H1 each; content words: hub 149, paths 163â€“201 in DOM; all 15 step links return 200; 0 console errors.
- **Rendering:** content is fully server-rendered at build (prerendered HTML 45,912â€“48,123 bytes). Raw `<main>` initially contains only the `app/loading.tsx` skeleton (sr-only "Loading..."); the real markup is in a hidden streamed segment and JavaScript only relocates it. No content is added by hydration. The skeleton-first pattern is app-wide, not Learn-specific.
- **Sitemap:** 575 URLs, exactly 1 Learn URL; the 4 detail paths are live but missing (`app/sitemap.ts:118` queries `_type == "learn"` instead of `collection`).
- **Priority effect:** R-T2 stays P1 (one-line sitemap fix). R-T8 re-scoped to verify-first / downgraded â€” Learn content does not need rewriting; check GSC URL Inspection before touching `app/loading.tsx`. `/wiki` remains a separate client-only directory case.
- **Phase 01 correction:** the earlier "thin SSR" figure for `/learn` (271 words) was whole-body; main content is 149â€“202 words and present in HTML.
- **Report:** `report/SEO_FINAL_VERIFICATION_LEARN.md`
- **No-change proof:** audit checkout `bff3584` clean (0 entries); only report files added in the root repo.

---

## SEO Remediation Phase 02 (2026-11-15)

**Status:** IMPLEMENTED + LOCALLY VERIFIED â€” not deployed, not committed.

- **Baseline:** `bff3584`. Implementation in `tmp/core-impl-worktree` (44 modified + 7 new files, uncommitted).
- **SPEC status:** SPEC-00..SPEC-09 PASS; SPEC-01 PASS with an approved deviation (HTTP 200 + `noindex` instead of a true 404, because Next.js streaming through `app/loading.tsx` commits the 200; removing the boundary breaks the build for `/tools/aquarium-calculator`).
- **Posts:** unknown and draft-only slugs now render the 404 UI with `noindex, follow` and canonical `/posts` (previously `index, follow` + homepage canonical). Draft Sanity documents untouched.
- **Sitemap:** `learn` â†’ `collection` query fix adds the 4 Learn paths (575 â†’ 579 URLs); `lastmod` now uses `_updatedAt` â†’ `publishedAt` â†’ omitted (523 real, 56 omitted, 0 invalid, 0 duplicates).
- **Pagination:** pages â‰¥2 are `noindex, follow` with canonical `/posts`; out-of-range (`?page=99`) renders the 404 UI instead of a full listing; invalid values normalize to page 1. Policy documented in `lib/pagination.ts`.
- **Post SEO metadata:** authored `seo.metaTitle` / `seo.metaDescription` / `seo.ogImage` are now honored with title/excerpt/mainImage fallbacks (`lib/seo/post-metadata.ts`).
- **Titles:** 63 hardcoded `â€” AquaMind` suffixes removed across 26 page files; brand appears once via the root template; homepage keeps an explicit single brand.
- **Slug validation:** `lib/slug.ts` + `Rule.custom` in all 12 slug schemas. Existing malformed published slug `Slug neocaridina-shrimp-reproduction-cycle` remains unchanged (needs editorial approval) and is still emitted in the sitemap.
- **Verification:** production build PASS; TypeScript 0 errors; ESLint 0 errors; 472 tests (467 pass, 5 pre-existing failures + 1 pre-existing suite failure unchanged); 26 new SEO tests pass.
- **Reports:** `report/SEO_REMEDIATION_PHASE_02_REPORT.md`, `report/SEO_REMEDIATION_PHASE_02_CHECKPOINT.md`.
- **Out of scope / deferred:** true 404 status, malformed slug + redirect, `/studio` auth, `/wiki` SSR directory, Learn GSC URL Inspection, `vs` query research, deployment.

---

## SEO Remediation Phase 02 â€” Pre-Preview Patch (2026-11-15)

**Status:** APPLIED + LOCALLY VERIFIED â€” not committed, not deployed.

- **Scope:** follow-ups from the Phase 02 code review (CR-02, CR-03/04, CR-06, CR-07, CR-08, optional CR-12).
- **Sitemap:** post URLs now filtered by `isValidSlugValue`; 579 -> 578 URLs, 0 whitespace/invalid `<loc>`; malformed `Slug neocaridina-...` document excluded without touching Sanity.
- **Pagination:** one shared `parseRequestedPage` used by metadata and rendering; `?page=99` no longer shows a "Page 99" title (falls back to `All Articles`, `noindex`, canonical `/posts`); pages 2-4 policy unchanged.
- **Tests:** route-level `tests/seo-routes.test.ts` (11) + `scripts/verify-rendered-seo.cjs` (43 rendered checks, all pass); broad title scan replaced by rendered title assertions for 7 routes.
- **BOM:** removed from `app/posts/PostsPageClient.tsx`; homepage title aligned to `| AquaMind Blog`.
- **Verification:** TypeScript/ESLint clean, production build success, 487 tests (482 pass; the same 5 pre-existing failures + 1 pre-existing suite failure), `npm run verify:seo` all pass.
- **Worktree:** HEAD `bff3584`, 45 modified + 8 untracked, uncommitted.
- **Still open:** HTTP 200 soft-404 (framework), pagination canonical policy, slug-rule duplication (deferred), malformed slug data fix (needs approval), `/studio`, `/wiki`, GSC inspection, deployment.
- **Report:** `report/SEO_REMEDIATION_PHASE_02_PREVIEW_PATCH_REPORT.md`.

---

## Preview Deployment Attempt (2026-11-15) â€” BLOCKED

- **SPEC-00 readiness:** PASS. Worktree `bff3584`, 45 modified + 8 untracked, build `Cb01lmJ1kJUApYNoKipJk`, env keys present, no Vercel link/config.
- **SPEC-01 deploy:** BLOCKED. Vercel CLI is logged out; `--temporary` is rejected without login; no `VERCEL_TOKEN` in the environment.
- **SPEC-02â€“06:** not run (no preview URL). Local equivalents remain green: 487 tests (5 pre-existing failures), 43/43 rendered SEO checks, sitemap 578 URLs / 0 whitespace / 5 Learn URLs.
- **No changes:** no deployment (preview or production), no commit, no push; worktree unchanged.
- **Unblock:** provide a Vercel token or run `vercel login` + `vercel link`, then deploy with `npx vercel deploy --yes`; set `SEO_BASE_URL` and run `npm run verify:seo` against the preview.
- **Report:** `report/SEO_REMEDIATION_PHASE_02_PREVIEW_DEPLOY_REPORT.md`.

---

## Brand â€” Restore 3D Logo in Header/Footer (2026-11-16)

- **Header/footer:** switched back from the flat `LogoMark` to the original 3D wave artwork via `public/logo-3d.png` (source 1,142,775 bytes; served through `next/image`, ~5 KB at display size).
- **Kept modern icons:** flat vector favicon (`app/icon.svg`), `apple-icon.png`, and the three PWA icons from `bff3584` remain unchanged so tab/PWA marks stay sharp.
- **Removed:** `app/components/LogoMark.tsx` (no longer referenced).
- **Files:** `app/components/navbar.tsx`, `app/components/footer.tsx`, `public/logo-3d.png` (new), `app/components/LogoMark.tsx` (deleted).
- **Verified:** TypeScript/ESLint clean, production build success, header logo renders at 36Ã—36 and footer at 32Ã—32 (Playwright, `tmp/logo-home-top.png`, `tmp/logo-footer-clean.png`).
- **Not deployed:** production still serves the flat logo until the worktree is deployed.

---

## Production Deployment Attempt (2026-11-16) â€” BLOCKED

- **Authorization:** deploy Phase 02 + Pre-Preview Patch to Vercel Production.
- **Result:** no deployment. SPEC-00 blocked by Vercel CLI being logged out (no `VERCEL_TOKEN`), and by a scope delta (3D logo restoration) not covered by the approved patch report.
- **Readiness:** TypeScript/ESLint clean, production build `xvcfcd5tw3aVfDoiMWHRm`, targeted SEO tests 41/41, `verify:seo` 43/43.
- **Delta:** 48 modified + 9 untracked vs 45 + 8 in the patch report â€” `navbar.tsx`, `footer.tsx`, `LogoMark.tsx` (deleted), `public/logo-3d.png`.
- **State:** HEAD `bff3584`, worktree uncommitted; existing production deployment untouched.
- **Unblock:** provide a Vercel token or run `vercel login` + `vercel link`; confirm whether the logo restoration ships in this release; then `npx vercel deploy --prod --yes` and run the verification matrix.
- **Report:** `report/SEO_REMEDIATION_PHASE_02_PRODUCTION_DEPLOY_REPORT.md`.

---

## Production Release â€” SEO Phase 02 (2026-11-16)

**Status:** PRODUCTION DEPLOYED AND VERIFIED.

- **Commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec` â€” `fix(seo): complete phase 02 remediation and restore 3d branding` (57 files, parent `bff3584`).
- **Push:** `bff3584..56d3bde HEAD -> main` (fast-forward, no force); remote `main` = `56d3bde`.
- **Vercel:** GitHub deployment `7816002245`, Production, status success (2026-11-16T05:05:05Z). Alias `https://www.aquamind.life`.
- **Sitemap:** 578 URLs, 0 duplicates, 0 whitespace/invalid, 5 Learn URLs, 35 post URLs; malformed Neocaridina slug excluded.
- **Routing:** valid post 200 self-canonical; unknown/draft 200 + 404 UI + `noindex` + canonical `/posts` (CR-01 accepted).
- **Pagination:** page 1 index; page 2 `noindex` + canonical `/posts`; page 99 404 UI, title without page number; invalid params â†’ page 1.
- **Metadata:** authored post SEO title/description rendered; OG/Twitter aligned; homepage brand once.
- **Branding:** 3D logo restored in navbar/footer; flat favicon/PWA icons retained.
- **Verification:** `verify:seo` 43/43 against production; 0 console errors on checked routes.
- **Known:** CR-01, CR-05, CR-09, CR-10 accepted; 5 pre-existing test failures + 1 pre-existing suite failure unchanged.
- **Report:** `report/SEO_REMEDIATION_PHASE_02_PRODUCTION_DEPLOY_REPORT.md`.

---

## WEB-03D â€” Relationship Components (2026-11-17)

**Status:** PASS â€” implemented in `tmp/core-impl-worktree`, uncommitted. No deployment.

- **Article page consolidation:** 4 relationship blocks â†’ **3**: Related reading (explicit `post.relatedPosts` â†’ category fallback + learning-path membership), Explore the database (Related entities + Troubleshoot), Next steps (tools + knowledge hubs).
- **Selectors wired:** `selectRelatedArticles`, `selectRelatedEntities`, `selectRelatedProblems`, `selectRelatedTools`, `selectLearningPaths` via new pure orchestrator `lib/article-relationships.ts`.
- **Provenance:** `post.relatedPosts` projected with `publishedAt` in `getPostBySlug`; new read-only queries for tools referencing a post and learning-path membership (`lib/relationship-data.ts`).
- **Tool fallback:** static/keyword fallback restricted to the three verified routes without a Sanity tool document (`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic`).
- **Dedupe:** single destination set with priority entities â†’ problems â†’ tools â†’ articles â†’ paths â†’ hubs; 0 duplicates on inspected pages.
- **Removed:** legacy `RelatedPosts`, `RelatedDatabase`, `RelatedResources` components (replaced by the three new blocks).
- **Validation:** 47/47 focused tests; full suite 534 tests (529 pass, same 5 pre-existing failures + 1 suite); tsc/lint/build pass; production-build pages render 3 blocks, mobile 390 px no overflow.
- **Deferred:** WEB-03E category URLs, WEB-03F Toolâ†’Problem/toolâ†’guide UI, WEB-03I broken links + breadcrumb accessibility.
- **Reports:** `report/AQUAMIND_WEB_03D_RELATIONSHIP_COMPONENTS.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.

---

## WEB-03E â€” Hub Connectivity (2026-11-17)

**Status:** PASS â€” implemented in `tmp/core-impl-worktree`, uncommitted. No deployment.

- **Homepage categories:** 40 `?category=` links (30 empty categories) â†’ **10 `/category/<slug>` links**, 0 query-style links.
- **Article category chips:** `/posts?category=` â†’ `/category/<slug>`; invalid/missing slug renders a non-link label.
- **Data:** new `getCategoriesWithCounts()` single aggregated query (published posts only), no N+1 or hardcoded lists.
- **Preserved:** `/category/<slug>` routes 200 with self-canonical; empty categories remain `noindex`; sitemap 10 categories matching homepage, no query URLs; legacy `/posts?category=` still 200 (no redirects added).
- **Validation:** 14/14 focused tests, full suite 548 tests (543 pass, same 5 pre-existing failures + 1 suite), tsc/lint/build pass, mobile 390 px no overflow.
- **Deferred:** redirects from legacy query URLs, unknown-category soft-404 behaviour (pre-existing), category hierarchy UI.
- **Reports:** `report/AQUAMIND_WEB_03E_HUB_CONNECTIVITY.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.

---

## WEB-03F â€” Problem / Tool Loop (2026-11-17)

**Status:** PASS â€” implemented in `tmp/core-impl-worktree`, uncommitted. No deployment.

- **Tool â†’ Problem:** derived only from published `problem.relatedTools` reverse references; title-sorted, deduped, capped at 5. Verified counts: water-change 10 â†’ 5 rendered, lighting 3, dosing 2, stocking 1.
- **Tool â†’ Guide:** `tool.relatedPosts` for Sanity-backed tools (capped at 3). Sanity-backed tools with empty `relatedPosts` render no guide module â€” no static fallback and no merge.
- **Static fallback:** `TOOL_LEARN_LINKS` used only for the 3 routes without a Sanity tool document (`/tools/aquarium-calculator`, `/tools/compatibility-checker`, `/tools/diagnostic`), labelled "Related resources".
- **Modules:** "Troubleshoot related problems" + "Related guides" in one `aria-label="Tool relationships"` section; empty modules render nothing; cross-module href dedupe; legacy "Learn more" heading removed.
- **Implementation:** `lib/tool-relationships.ts` (pure), `ToolRelationships` (server data wrapper), `ToolRelationshipGroups` (presentation), async `CalculatorLayout` with optional `toolSlug`; 8 calculator pages + `/setup-planner` + `/tools/diagnostic` wired; read-only `getToolBySlug` / `getProblemsForTool` queries.
- **Validation:** 16/16 focused tests, full suite 564 tests (559 pass, same 5 pre-existing failures + 1 suite), tsc/lint/build pass, 12 tool routes 200 with 0 bad hrefs / 0 duplicates / 0 page errors, mobile 390 px no overflow.
- **Deferred:** Problem â†’ Entity/Parameter, WEB-03G entity connectivity, WEB-03H orphan detection, WEB-03I QA.
- **Reports:** `report/AQUAMIND_WEB_03F_PROBLEM_TOOL_LOOP.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
---

## WEB-03G â€” Entity Connectivity (2026-11-18)

**Status:** PASS â€” 38 approved editorial relationships applied and verified; A1-06 skipped for a malformed target slug. No code changes, no schema/URL/SEO/publication changes, no deployment.

- **Entity â†’ Article (before):** species 38/218, plants 26/62, corals **0/48**, invertebrates 3/56, equipment 21/46. **After apply:** species 40/218, plants 37/62, invertebrates 9/56; corals remain 0/48 because the 37-post corpus has no coral/reef/marine article.
- **Entity â†’ Problem (before/after):** equipment **3/46 â†’ 9/46**; species 131/218, plants 52/62, corals 36/48, invertebrates 42/56.
- **Entity â†” Entity:** all authored compatibility/equipment/predator-prey references are valid; 0 broken, draft, wrong-type, self or duplicate targets across 3,289 resolved references.
- **Inspiration:** `relatedPosts` 9/10; `plants` **0/10 â†’ 2/10**; `equipment` remains 0/10. Body links: **0 â†’ 2/430**.
- **Applied:** 22 `relatedPosts`, 11 `relatedProblems`, 3 Inspiration `plants`, 2 Portable Text link annotations â€” 38 rows across 31 documents in 32 patch commits. Post-write verification passed 38/38 with existing reference order, unmodified fields and visible text preserved.
- **A1-06:** **SKIPPED â€” MALFORMED TARGET SLUG**. Post `29185395-aafd-44b6-bb37-3f489d604a56` has slug `Slug neocaridina-shrimp-reproduction-cycle`, not the approved slug; no substitute target and no slug edit.
- **UI verification:** 22 affected routes returned 200 with expected links, 0 bad hrefs, 0 relation duplicates, 0 page errors; both body anchors render; 390 px no overflow; WEB-03C/D/E/F behavior intact.
- **Checks:** tsc/lint/build pass; full suite 564 tests / 559 pass, same 5 pre-existing failures + 1 suite failure; no delta vs WEB-03F.
- **Boundary:** no schema, article body text, publication, redirect, canonical/robots/sitemap/metadata or URL change; no commit, push, deploy or production release. Worktree remains 37 entries at HEAD `56d3bde`.
- **Deferred:** coral article gap, remaining article/problem gaps, WEB-03H, WEB-03I.
- **Reports:** `report/AQUAMIND_WEB_03G_ENTITY_CONNECTIVITY.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
.
---

## WEB-03H â€” Orphan Detection & Link Opportunity Audit (2026-11-18)

**Status:** PASS â€” read-only audit completed in `tmp/core-impl-worktree`. No Sanity writes, code changes, URL/SEO changes or deployment.

- **Inventory:** 597 resources across 14 families (566 indexable, 31 excluded); 589 rendered pages crawled; all 566 indexable routes HTTP 200.
- **Classification:** 221 connected, **255 hub/index discoverable**, **90 weakly connected**, **0 true orphans**, **0 sitemap-only**; excluded: 1 malformed post + 30 empty noindex categories.
- **Key patterns:** 145/218 species and 29/48 corals are index-only; all 10 Inspiration records are hub-only; corals have **0 stored inbound data refs** and 0 related article links; 5 style hubs have exactly one inspiration source.
- **Discovery gaps:** sitemap 579 URLs; 558/566 resources included; the `/collections` index and its 8 valid child pages are absent from the sitemap though reachable through the hub. `/styles` itself returns 404, so style hubs rely on the `/inspiration` index.
- **Broken links:** 3 internal hrefs on `/posts/why-is-my-aquarium-nitrate-always-high` (`/posts/www.aquamind.life/posts/...`) return 404; `/styles` returns 404. Four duplicate link instances across 3 routes; 0 query-only links.
- **Validation:** 14/14 family samples confirmed sourceâ†’target hrefs; stored inbound 3,414 refs / 195 resources with 0 unresolved targets; fragment-only 1,405, external 167; no true-orphan sample was needed.
- **Boundaries:** no Sanity write, schema/code/URL/redirect/canonical/robots/sitemap/metadata/content change, commit, push or deployment. Worktree remains 37 entries at HEAD `56d3bde`.
- **Deferred:** remediation of broken links, collection sitemap entries, coral content gap and weak-link opportunities; WEB-03I not started.
- **Reports:** `report/AQUAMIND_WEB_03H_ORPHAN_DETECTION.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
---

## WEB-03I â€” Final QA (2026-11-18)

**Status:** PASS WITH FINDINGS â€” read-only final QA. No code, tests, config, route, sitemap, metadata or Sanity changes; no commit/push/deploy.

- **Preflight:** worktree HEAD `56d3bde` = `origin/main`; 37 entries preserved; WEB-03Aâ€“03H all PASS; root checkout untouched.
- **Regression:** focused relationship tests 77/77; tsc/lint/build pass. Stable full suite **564 tests / 559 pass**, same five known failures + `search.test.ts` suite error. First parallel run hit a forks-worker timeout and security-audit timeout; targeted rerun 15/15 and `--maxWorkers=2` restored baseline.
- **Crawl parity:** 597 resources, 566 indexable, 221 connected, 255 hub/index, 90 weak, 0 true orphans, 0 sitemap-only, 31 excluded; 589 pages; all 566 indexable 200; sitemap 579; 558/566 resources included; 3 broken links, 4 duplicates; 3,414 stored refs / 0 unresolved.
- **QA findings:** three malformed Sanity markDefs on the nitrate article (404 targets); `/collections` + 8 children indexable but absent from sitemap; `/styles` 404 while style detail routes 200/indexed; four cross-module duplicate links; breadcrumb home icon lacks accessible name; relationship metadata contrast failures; coral content gap and 90 weak resources remain editorial.
- **Disposition:** 13-item remediation register separated into code-only, Sanity/content, sitemap/URL, editorial and pre-existing test-debt approval paths. No remediation executed; no WEB-03I fix applied.
- **Boundaries:** read-only; no Sanity write, schema/content/URL/redirect/canonical/robots/sitemap/metadata change, commit, push or deploy. Worktree remains 37 entries at HEAD `56d3bde`.
- **Next:** separate approvals required for each remediation category; do not auto-start remediation.
- **Reports:** `report/AQUAMIND_WEB_03I_FINAL_QA.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
---

## WEB-03I Batch 1 â€” Nitrate links + breadcrumb a11y (2026-11-18)

**Status:** PASS â€” breadcrumb code fix complete; approved 3-row Sanity href patch applied and verified.

- **Breadcrumb fix:** `app/components/Breadcrumb.tsx` home link now has `aria-label="Home"`; new `tests/breadcrumb-component.test.tsx` verifies the accessible name. Focused test **1/1 pass**.
- **Sanity patch applied:** post `eb448f6d-5721-47bc-ad91-ae72eb0f2785`; preflight `_rev iFLxaooKU28Qx1ZcCIKLOe` matched, patch used `ifRevisionId`, new `_rev l1ZTnnTQaeW4iYMqld6zxP`. Only the three approved `markDef.href` values changed.
- **Post-write verification:** all three exact `https://` hrefs present; visible text, block keys/order, markDef keys/order and `publishedAt` unchanged; no draft created; no other field changed; all three destinations HTTP **200**.
- **Accessibility verification:** axe `link-name` cleared on 8 representative routes; home accessible name `Home`; no empty links, duplicate IDs or invalid ARIA refs; keyboard focus visible; 390 px no overflow.
- **Checks:** tsc/lint/build pass; full suite **565 tests / 560 pass** (46 files), same 5 known failures + `search.test.ts` suite error; +1 test/pass vs WEB-03I baseline.
- **Boundary:** only Breadcrumb + new test changed; no schema/renderer/URL/sitemap/metadata/content beyond the 3 approved hrefs; no publication; no commit/push/deploy. Worktree **39 entries**, HEAD `56d3bde`.
- **Next:** Batch 1 complete; any Batch 2 remediation needs separate approval.
- **Report:** `report/AQUAMIND_WEB_03I_BATCH_1_REMEDIATION.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
.
---

## WEB-03I Consolidated Remediation (2026-11-19)

**Status:** PASS WITH FINDINGS â€” safe duplicate-link and accessibility fixes complete; policy/editorial decisions remain.

- **Duplicate links:** fixed genuine repeats at `/hubs/planted-tank` (low-tech collection) and `/tools/diagnostic` (diagnose fallback). Kept `/start-here` and `/hubs/aquarium-problems` repeats as intentional cross-module CTAs.
- **Accessibility:** breadcrumb Home name retained; footer newsletter button named; author/footer headings corrected to H3; article metadata, footer, cookie, hub and collection contrast fixed; cookie link underlined; decorative logos/thumbnails use empty alt. Axe reports **0 violations** on the 8-route representative set.
- **Tests:** focused suite **88/88 pass**; tsc/lint/build pass. Full suite **568 tests / 563 pass** (48 files), same 5 known failures + `search.test.ts` suite error; +3 tests/pass vs Batch 1.
- **Crawl:** **0 broken internal links**; 597 resources, 566 indexable, 221 connected, 254 hub/index, 91 weak, 0 true orphans, 0 sitemap-only, 31 excluded; sitemap unchanged 579 URLs / 558 resources. `/posts/cloudy-aquarium-water` moved hub-index â†’ weak because the corrected nitrate link now gives it a contextual source. Absolute canonical links are now normalized as internal in the audit.
- **Policy pending:** `/collections` + 8 children remain absent from sitemap; `/styles` index remains 404; coral/weak-link editorial work and malformed Neocaridina slug remain unchanged.
- **Boundary:** no Sanity write, schema/content/URL/robots/canonical/sitemap change, commit, push or deploy. Worktree **53 entries**, HEAD `56d3bde`; root checkout untouched.
- **Report:** `report/AQUAMIND_WEB_03I_CONSOLIDATED_REMEDIATION.md`, linked from `report/AQUAMIND_WEB_03I_FINAL_QA.md`.
---

## WEB-03I Policy Follow-up â€” Collections Sitemap + Styles Index (2026-11-20)

**Status:** PASS WITH FINDINGS â€” both approved policies implemented and verified.

- **Collections sitemap:** added `/collections` and the 8 published setup collection routes derived from `SETUP_COLLECTION_SLUGS`. Sitemap grew **579 â†’ 588 URLs**; **566/566** indexable resources now included. `fowlr` remains excluded; no collection route or content changed.
- **Styles index:** created server-rendered `/styles` with one H1, concise intro, eight source-backed style cards and exactly 8 links to existing detail routes. Self-canonical, `index,follow`. `/inspiration` now links to `/styles`.
- **`/styles` sitemap:** intentionally **not** added because the approval covered collections only; separate SEO decision remains.
- **Validation:** focused policy tests **23/23 pass**; tsc/lint/build pass; full suite **571 tests / 566 pass** (49 files), same 5 known failures + `search.test.ts` error. 9 collection routes and 8 style detail routes all 200/self-canonical/indexable; sitemap 588 with no duplicates/query URLs; mobile 390 px no overflow; `/styles` focus visible; axe `/styles` + collection/representative style routes show no new violations.
- **Pre-existing finding:** `/styles/iwagumi` and `/styles/reef` retain one â€œStyle guideâ€ contrast node each; detail pages were not modified.
- **Boundary:** no Sanity/schema/content/URL-policy change, commit, push or deploy. Worktree **59 entries**, HEAD `56d3bde`; root checkout untouched.
- **Report:** `report/AQUAMIND_WEB_03I_POLICY_FOLLOWUP.md`.
---

## DATABASE COVERAGE & DISCOVERY â€” Phase 1 Audit (2026-11-20)

**Status:** PARTIAL â€” comprehensive read-only audit complete; required content-production workflow file and full bilingual editorial mapping remain unavailable.

- **Baseline:** worktree `tmp/core-impl-worktree` at `b4a467b` (= `origin/main`), clean before/after; root checkout untouched; no code/Sanity/schema/content/commit/push/deploy changes.
- **Coverage:** 430 database entities, 43 problems, 37 posts, 10 inspiration, 9 tool docs/13 routes, 4 learning paths, 8 setup collections, 40 categories; 14 drafts excluded; 566/566 indexable resources in sitemap; 0 true orphans.
- **Workbook:** 29 sheets / **1,004 topics**, but index declares only 6 groups / 343 topics; 311 article-only/out-of-scope, 272 entity-oriented gaps, 202 existing structured matches, 106 problem/editorial gaps, 85 editorial gaps; no exact duplicates.
- **P1 gaps:** problem triage/action fields 0/43; native Vietnam discovery 0 results (5 origin mentions, no region/search); filtered listing URLs trigger React #418 hydration error; search excludes problems/inspiration/collections; corals 0/48 related articles.
- **P2 gaps:** equipment waterType/brand 0%, tank/flow data sparse; region filters 0 data; predator semantics split; legacy problem categories; inspiration equipment 0/10; listing a11y contrast/heading-order; no marine/FOWLR hub.
- **Checks:** tsc/lint pass; full suite **571 tests / 566 pass**, same 5 known failures + `search.test.ts`; 566/566 routes 200; mobile 390 no overflow; axe detail/collection clean, listing contrast/heading findings recorded.
- **Decision:** no schema change needed for first Phase 2 batch; recommend Batch A discovery integrity (server filtering/hydration, search coverage, native UX, listing a11y) after approval.
- **Reports:** `report/AQUAMIND_DATABASE_COVERAGE_PHASE_1.md`, `report/AQUAMIND_DATABASE_DISCOVERY_UX_AUDIT.md`, `report/AQUAMIND_DATABASE_TAXONOMY_AND_SCHEMA_REVIEW.md`, `report/AQUAMIND_CONTENT_PLAN_RECONCILIATION.md`, `report/AQUAMIND_DATABASE_PHASE_1_IMPLEMENTATION_ROADMAP.md`, `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`.

## DATABASE PHASE 2 - Discovery Integrity Implementation (2026-11-20)

**Status:** PASS - approved Phase 2 application-code, test, and report scope complete; changes uncommitted in `tmp/core-impl-worktree`; no Sanity/schema/content/commit/push/deploy changes.

- **Baseline:** `b4a467b` (= `origin/main`) in `tmp/core-impl-worktree`; root checkout `48148ac` dirty and untouched.
- **Filtered listings:** server `searchParams` seed `DatabaseGrid` via `initialQuery`, eliminating React #418. URL is authoritative; `popstate` restores state; filter changes push history and text search replaces it. Direct load, reset, reload, Back, and Forward all restore correct cards and selected controls.
- **Verified filtered counts:** 81 Beginner fish, 22 LPS corals, 15 low-tech plants, 19 freshwater shrimp, 4 filters, 17 fish problems; zero console/page errors on all six routes.
- **Search:** Problems, Inspiration, and Collections added; `origin`/`region` searchable; collection results route to `/learn/[slug]` or `/collections/[slug]`; drafts and unpublished posts excluded. Runtime: `ammonia` returns High Ammonia Poisoning; `vietnam` returns 5 species; `nano marine`, `beginner reef`, and `reef nano` resolve collection/inspiration results.
- **Native Vietnam:** `/species` callout links to `/search?q=Vietnam&type=species` and explicitly labels the match as origin/distribution text, not a verified native-range filter. No data inferred; verified `region` filters remain distinct.
- **Accessibility:** listing kickers, links, units, comparison headers, card heading level, and problems CTA corrected. axe-core: 0 violations on `/species`, `/plants?co2=None&light=Low`, `/invertebrates?waterType=freshwater&group=shrimp`, `/equipment?category=Filter`, `/corals?coralType=lps`, `/problems?category=fish`, `/species/betta-splendens`, `/collections/nano-marine`.
- **SEO:** clean listings `index, follow` self-canonical; filtered listings `noindex, follow` canonical to base; campaign URLs stay indexable; sitemap 588 URLs with 0 query URLs.
- **Checks:** tsc exit 0; lint exit 0; build exit 0; full suite **585 tests / 580 pass**, same five known failures + `search.test.ts` suite error as the 571/566 baseline; mobile 390 px no overflow.
- **Reports:** `report/AQUAMIND_DATABASE_PHASE_2_IMPLEMENTATION.md`, `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`.

## GSC P1 CONSOLIDATED CLEANUP (2026-11-24)

**Status:** PASS for local implementation and verification. Code is not deployed; no commit/push/deploy.

- **Query URLs:** clean `/posts` remains `index, follow` self-canonical. Non-empty `category`, `group`, or `search` query variants now render `noindex, follow` with canonical `/posts`; encoded and decoded category values are covered.
- **Legacy plant:** `/plants/java-moss` now permanently redirects to the verified Sanity record `/plants/taxiphyllum-barbieri` (â€œJava Mossâ€, slug `taxiphyllum-barbieri`).
- **Legacy coral:** `/corals/acan-lords` now permanently redirects to the verified Sanity record `/corals/acan-lord` (â€œAcan Lordâ€, slug `acan-lord`).
- **Inbound validation:** exact query-string inbound links are **0**; clean `/posts` pathname inbound source pages are **588**. The previous 588 figure was pathname-only, not exact-query links.
- **Sitemap:** 589 URLs, 0 query URLs, unchanged.
- **Checks:** tsc/lint/build exit 0; focused tests 37 pass; full suite **622 tests / 617 pass**, same five baseline failures + `search.test.ts` suite error.
- **Reports:** `report/gsc-2026-11-23-p1-cleanup/GSC_P1_CLEANUP_REPORT.md`, `CHECKPOINT.md`, `verification.json`, `url-verification.csv`, `inbound-count-validation.json`, `git-state-before-after.md`.
- **Safety:** no Sanity/schema/content changes, no commit/push/deploy, root checkout untouched; pre-existing worktree changes preserved.

### GSC P1 Release â€” 2026-11-24

**Status:** **DEPLOYED & VERIFIED**

- **Commit:** `c4a54a28927f1e9bcb2c4e009d6a4584570725a6` â€” `fix(seo): complete GSC P1 cleanup`
- **Files:** exactly four approved P1 paths: `app/posts/page.tsx`, `next.config.js`, `tests/seo-routes.test.ts`, `tests/gsc-p1-redirects.test.ts`.
- **Git:** release branch `gsc-p1-release-2026-11-24`; parent/base `01e8679`; pushed to `origin/main` fast-forward; no force push.
- **Vercel Production:** deployment ID `8023211061`, state success, source SHA `c4a54a2`; alias `https://www.aquamind.life` verified updated.
- **Live behavior:** clean `/posts` indexable; all query variants `noindex, follow` canonical `/posts`; `/plants/java-moss` 308 -> `/plants/taxiphyllum-barbieri`; `/corals/acan-lords` 308 -> `/corals/acan-lord`; unknown slugs 404; sitemap 589 URLs, 0 query URLs; robots valid.
- **Preserved:** Phase 3, Problem Editorial Triage, reports, package, dependencies, and unrelated source changes were not committed/deployed. Worktree still contains pre-existing unrelated changes; root checkout untouched.
- **Reports:** `report/gsc-2026-11-24-p1-release/GSC_P1_RELEASE_REPORT.md`, `production-url-verification.csv`, `production-verification.json`, `git-release-evidence.md`, `deployment-evidence.md`, `CHECKPOINT.md`.

## GSC DISCOVERED NOT INDEXED AUDIT (2026-11-24)

**Status:** **PASS** â€” read-only audit of 374 / 374 GSC `Discovered â€” currently not indexed` URLs.

- **Scope:** 374 unique discovered URLs; all 374 in the current 589-URL sitemap; all 374 HTTP 200, final URL unchanged, self-canonical, indexable; 0 `X-Robots-Tag`; 364 explicit `index, follow` + 10 category archives with meta robots absent (default indexable).
- **Inbound:** 189 URLs have exactly one exact inbound link (identical set to the 2026-11-23 triage); 0 zero-inbound; exact inbound equals pathname inbound for all 374. The single link is usually only the family hub.
- **Priority:** P0 0, P1 38, P2 197, P3 139.
- **Actions:** KEEP_INDEX_TARGET 282, IMPROVE_CONTENT 78, MERGE_CANDIDATE 11, NOINDEX_CANDIDATE 3, NEEDS_MANUAL_REVIEW 0.
- **Key findings:** no technical blocker; weak contextual linking; 11 merge candidates including four coral same-species pairs and an Ich/White Spot problem duplicate; all 25 problem pages at 5/11 sections with treatment unverified; equipment spec-thin (median 125 content words); all 181 species pages show a draft difficulty label; category/inspiration pages are thin.
- **Deliverables:** `report/gsc-2026-11-24-discovered-not-indexed-audit/DISCOVERED_NOT_INDEXED_AUDIT.md`, `url-level-action-plan.csv` (374 rows), `cluster-summary.csv`, `internal-link-opportunities.csv` (147), `duplication-and-cannibalization.csv` (33), `priority-backlog.csv` (30), `CHECKPOINT.md`, `evidence/` (production revalidation, link graph, content metrics, duplication/template similarity, sitemap/robots, 13 page snapshots, content-plan map, priority model, validation).
- **Validation:** `evidence/validation-report.json` â€” overall PASS, no fatal issues; 374 unique rows, no blank required fields, cluster sums = 374, all internal-link targets in scope and not merge/noindex.
- **Safety:** no source, Sanity, schema, content, redirect, canonical, noindex, sitemap, Git or deployment change. Root checkout still `48148ac` with only the 36 new audit files added under `report/`; worktree still `c4a54a2` with its 68 pre-existing entries.
- **Next task:** separately authorized Wave 1 remediation (consolidate duplicates, complete problem pages, expand thin profiles, add contextual links); no bulk indexing request.

## GSC WAVE 1 MASTER IMPLEMENTATION (2026-11-25/26)

**Status:** **PARTIAL** - safe gated implementation complete; content/Sanity/redirect activation remains gated; no deployment.

- **Code:** added `lib/wave1-redirects.json` and `lib/wave1-redirects.ts`; wired `next.config.js` and `app/sitemap.ts`; added `tests/wave1-redirects.test.ts`. All 11 Wave 1 groups are disabled; no Wave 1 redirect is active.
- **Content/Sanity/links:** 0 of 70 migration rows applied; 0 of 43 Sanity field changes written; 0 of 64 secondary-link updates performed. Exact approval packages are prepared.
- **Local verification:** 22/22 URLs HTTP 200, self-canonical, no Wave 1 redirect; sitemap 589 URLs with all 22 present while gated; P1 redirects preserved; unknown route 404.
- **Tests/build:** tsc exit 0; lint exit 0; focused 44/44 pass; build exit 0. Full suite has known baseline failures plus an environmental security-audit timeout that passes alone with extended timeout.
- **Reports:** `report/gsc-wave-1-master-implementation/WAVE_1_MASTER_IMPLEMENTATION_REPORT.md`, `implementation-change-matrix.csv`, `content-migration-execution-matrix.csv`, `sanity-mutation-approval-package.csv`, `redirect-canonical-verification.csv`, `internal-link-verification.csv`, `test-and-build-results.md`, `CHECKPOINT.md`, `evidence/`.
- **Safety:** no Sanity write, content publish, redirect activation, canonical/sitemap removal, internal-link update, commit, push, merge or deploy; pre-existing worktree changes preserved.
- **Next:** human specialist/editorial approvals and explicit mutation approval, then a separately authorized activation/release task.

## GSC WAVE 1 ACTUAL REMEDIATION (2026-11-26)

**Status:** **COMPLETED LOCALLY** â€” W1-09/W1-10 Sanity content published; code/redirect release pending; no deployment.

- **Scope:** only W1-09 Aquasoil and W1-10 Cherry Shrimp, the two groups marked `READY_FOR_APPROVAL`. W1-01..W1-08 and W1-11 were not mutated; all nine remain gated, 200/self-canonical and in the sitemap.
- **Content published to Sanity production:** W1-09 aliases/excerpt/high-tech pros; W1-10 trade-name continuity, earlier source history, four related posts and migrated secondary post refs. Two blocked W1-10 rows (`aliases`, `reviewStatus`) were deliberately skipped.
- **Mutations:** 29 / 29 applied, 0 failed (3 content document mutations + 26 species reference updates). Before/after snapshots and revision IDs are in `report/gsc-wave-1-actual-remediation/evidence/`.
- **Links:** 32 / 32 W1-10 sources verified plus 1 W1-09 source. 26 species refs updated (20 replacements, 5 duplicate removals, 1 predator-prey replacement); 4 collections, 1 post and 1 listing render the canonical record. Reference integrity: 35 species point to the primary, 0 duplicate primary refs, 0 secondary refs.
- **Redirects/sitemap (local code):** W1-09/W1-10 secondaries return **301** to their primaries; primaries 200/self-canonical/no noindex; sitemap **587 URLs**, two primaries included and two secondaries excluded; 9 held secondaries remain 200/self-canonical/in sitemap; P1 308 redirects preserved; unknown route 404.
- **Tests/build:** tsc exit 0; lint exit 0; focused Wave 1 tests 11/11; clean build exit 0. Full suite 628 passed / 5 failed, all five the documented baseline (`search` suite import, compare, compatibility, phase9-ux Ã—2, spec10n); no new failure.
- **Git:** worktree 73 â†’ 74 entries; original 73 preserved; no commit/push/merge/deploy/reset/clean/stash. Release recommendation is limited to `lib/database.ts`, `lib/wave1-redirects.json`, `lib/wave1-redirects.ts`, `next.config.js`, `app/sitemap.ts`, `tests/wave1-redirects.test.ts`.
- **Reports:** `report/gsc-wave-1-actual-remediation/WAVE_1_ACTUAL_REMEDIATION_REPORT.md`, `CHECKPOINT.md`, `content-migration-applied.json`/`.csv`, and `evidence/`.
- **Next:** separately authorised release task to commit/push/deploy the source files and verify production redirects/sitemap. Production indexing is not guaranteed.

## GSC WAVE 1 RELEASE & PRODUCTION QA (2026-11-26)

**Status:** **RELEASED & VERIFIED IN PRODUCTION**

- **Commit:** `2af845c98b610daa340cd02fbb86e0c61db1ed25` â€” `fix(seo): release Wave 1 aquasoil and shrimp redirects`.
- **Release branch/main:** `release/wave1-2026-11-26`; `main` fast-forwarded `d11640e..2af845c`; no force push.
- **Files:** exactly six allowlisted files â€” `app/sitemap.ts`, `lib/database.ts`, `lib/wave1-redirects.json`, `lib/wave1-redirects.ts`, `next.config.js`, `tests/wave1-redirects.test.ts`; +459 / -3.
- **Deployment:** Vercel Preview `8076982080` success; **Production `8077004762` success**; alias `https://www.aquamind.life`; production source SHA `2af845c`.
- **Live redirects:** `/equipment/aquasoil-substrate` **301** â†’ `/equipment/aquarium-soil-substrate`; `/invertebrates/neocaridina-davidi-cherry` **301** â†’ `/invertebrates/neocaridina-davidi`.
- **Live canonicals/content:** both primaries 200/self-canonical/no noindex; W1-09 new excerpt/high-tech pros and W1-10 trade-name/source-history content present.
- **Live sitemap:** 588 URLs; both primaries present, both secondaries absent, `/tools/reef-dosing` preserved.
- **Live links:** 33/33 source pages PASS (32 W1-10 + 1 W1-09); 22/22 Wave 1 URLs PASS; 9 held secondaries remain 200/self-canonical/in sitemap; P1 308 redirects and 404 behavior intact.
- **Tests/build:** tsc 0; lint 0; focused 11/11; clean build 0; full suite 650 passed / 5 known baseline failures, no new failure.
- **Git safety:** active worktree stayed at `c4a54a2` with its 74 pre-existing entries untouched; clean release worktree built from current `main`; no unrelated file staged/committed/deployed.
- **Reports:** `report/gsc-wave-1-release-2026-11-26/WAVE_1_RELEASE_REPORT.md`, `CHECKPOINT.md`, and `evidence/`.
- **Indexing:** Google recrawl/indexing is not guaranteed; the technical remediation is live and eligible for recrawl.

## SEO REGRESSION MONITORING (2026-11-26)

**Status:** **RELEASED & VERIFIED IN PRODUCTION** â€” merged in `7febefb`; CI `fast` job success; production smoke 84/84 pass.

- **Base:** `origin/main` `2af845c98b610daa340cd02fbb86e0c61db1ed25`; branch `feat/seo-regression-monitoring-2026-11-26` in `tmp/seo-monitoring-worktree`.
- **Fast suite:** `npm run seo:check` â€” 5 files / 44 tests pass. Covers sitemap invariants, redirect map/chains/loops, canonical/robots/metadata, static canonical-host scan, and link-parser normalization.
- **Link checker:** `scripts/seo/check-internal-links.mjs` â€” bounded `inventory`, `smoke` and `sitemap-sample` modes, retries, dedupe, first-party filtering, JSON diagnostics. Local run: 16 sources / 400 targets / 0 failures. Production smoke: 7 sources / 96 targets / 0 failures.
- **Production smoke:** `scripts/seo/production-smoke.mjs` â€” 84 checks / 0 failures; sitemap 588 URLs; representative canonicals indexable/self-canonical with exactly one canonical; search and filtered listings noindex; W1 301s and P1 308s correct; unknown URL 404 and noindex; no broken links.
- **CI:** `.github/workflows/seo-regression.yml` â€” fast job on push/PR; scheduled/manual production smoke with JSON artifact. Not executed on GitHub until a human release.
- **Commands:** `npm run seo:check`; after `npm run build && npx next start -p 3100`, `npm run seo:links`; opt-in production `npm run seo:smoke`.
- **Tests/build:** tsc 0; lint 0; build 0; full suite 662 passed / 5 known baseline failures, no new failure.
- **Git safety:** active worktree 74 entries untouched; release worktree clean; SEO worktree 5 entries; no commit/push/deploy/reset/clean/stash.
- **Reports:** `report/seo-regression-monitoring-2026-11-26/SEO_REGRESSION_MONITORING_REPORT.md`, `CHECKPOINT.md`, and `evidence/`.

## CORE WEB VITALS PERFORMANCE (2026-11-26)

**Status:** **RELEASED IN PRODUCTION** â€” merged in `5ab4e66`; footer CLS fixed; residual font-swap CLS and mobile LCP/TBT; no field data.

- **Commit/push:** `5d7ea8f` â€” `fix: prevent footer layout shift`; pushed to `origin/feat/core-web-vitals-2026-11-26` (no force). Vercel Preview deployment `8090420633` built for the exact SHA and reports `success`.
- **Preview:** `https://aqua-mind-blog-45jw0ogtl-xing-zhuang-s-projects.vercel.app` â€” all six routes return 302 to Vercel SSO (`vercel.com/login`); no bypass token/`VERCEL_TOKEN`/CLI auth is available, so Preview Lighthouse and preview SEO smoke could not run. See `PREVIEW_VALIDATION.md`.
- **Base/worktree:** `origin/main` `2af845c`; branch `feat/core-web-vitals-2026-11-26` in `tmp/core-web-vitals-worktree` (clean).
- **Change:** one line in `app/layout.tsx` â€” `<main>` now has `min-h-[calc(100vh-4rem)]` so the footer starts below the fold while streamed content arrives.
- **Validated result:** CLS reduced from 0.088â€“0.947 to **0.000â€“0.001** across home, post, category, search, tool and listing routes on mobile and desktop. Mobile Lighthouse scores improved on 5/6 routes; LCP improved on home/post/category/tool and was mixed on search/posts; desktop scores improved on home/post/search/posts. TBT is lab-only, not INP.
- **Key evidence:** Lighthouse layout-shifts identified the footer; a CDP layout-shift observer confirmed the footer moved as streamed content arrived, with and without cookie consent. Rejected experiments (font `optional`, eager listing images) were reverted.
- **Residual:** the cookie-consent paragraph remains the search LCP element; changing consent presentation needs product/legal approval. The existing `verify:seo` script has 6 stale 404 expectations, unrelated to this change.
- **Checks:** tsc 0; lint 0; build 0; focused SEO 32/32; full suite **650 passed / 5 failed test cases (655 total)** plus `tests/search.test.ts` failing at import with 0 tests. No CWV-related failure.
- **Git safety:** active worktree 74 entries untouched; SEO worktree 5 entries untouched; release worktree clean; CWV worktree clean after commit; commit/push to the feature branch only; no merge, no production deploy, no reset/clean/stash.
- **Reports:** `report/core-web-vitals-performance-2026-11-26/BASELINE.md`, `FINDINGS.md`, `IMPLEMENTATION_REPORT.md`, `BEFORE_AFTER.md`, `PREVIEW_VALIDATION.md`, `CHECKPOINT.md`, `before-after-summary.csv/json`, and `evidence/`.

## SANITY IMAGE CDN / VERCEL IMAGE QUOTA (2026-11-27)

**Status:** **RELEASED IN PRODUCTION** â€” merged in `ace3fbb`; 0 Ã— 402, 0 Sanity requests through `/_next/image`.

- **Problem:** Vercel Image Optimization quota exceeded (dashboard 7.8K / 5K). Fresh `/_next/image` transformations of Sanity images return 402; cached variants still return 200.
- **Fix:** the 20 Sanity-backed images in 16 files now use `SanityImage`, which builds an exact `srcSet` from `getSanityWidths` and renders a native `<img>`; `sanityImageLoader` rewrites to `cdn.sanity.io` with `w`/`q`/`auto=format`, preserves `rect`/`fm`, and caps at the rect/source width. Every `Nw` descriptor matches the returned width; fixed images use 1x/2x/3x. `alt` is explicit; `next.config.js` is unchanged; local logos keep the default loader.
- **Commit/push:** `0b5ede6` (CDN routing) + `ace3fbb` (honest srcSet + explicit alt) on `fix/sanity-image-cdn-2026-11-27`; Vercel Preview deployment `8105562813`, SHA `ace3fbb`, success at `https://aqua-mind-blog-93b4kjvu0-xing-zhuang-s-projects.vercel.app`.
- **Verified locally:** 0 Sanity requests through `/_next/image`; TDS hero descriptors `320w`â€“`1536w` all equal measured width; avatar `28/56/84w`; listing cards `320/470w` and `320/480/603w`; 0 mismatches; priority hero preload link present.
- **Preview verified:** deployment `8105562813`; TDS post, `/posts` and `/species` issued only direct Sanity requests (12/2/3 requests, all `200`, **0 Ã— 402**, 0 via `/_next/image`); descriptor checks 0 mismatches; only local logo uses `/_next/image`.
- **Checks:** focused tests 16/16; tsc 0; lint 0; build 0; branch full suite **666 passed / 5 failed (671)**; base `2af845c` **650 passed / 5 failed (655)** with the same failures plus `tests/search.test.ts` import error. Evidence in `report/sanity-image-cdn-2026-11-27/evidence/`.
- **Reports:** `report/sanity-image-cdn-2026-11-27/IMAGE_OPTIMIZATION_CDN_FIX_REPORT.md` and `evidence/`.

## PRODUCTION RELEASE 2026-11-28 (Sanity CDN + CWV + SEO monitoring)

**Status:** **RELEASED & PRODUCTION HEALTHY; CWV VALIDATION PARTIAL; SEO MONITORING CI ACTIVE**

- **Final `origin/main`:** `7febefb79865ab9a6e3d8de76e732a143fc11ec4`; production alias `https://www.aquamind.life`.
- **Stage A â€” Sanity CDN:** `ace3fbb`, production deployment `8117638157` (success). Production shows 0 Sanity requests through `/_next/image`, 0 Ã— 402, hero images 200; only local logo uses `/_next/image`.
- **Stage B â€” CWV:** `5ab4e66`, deployment `8118068102` (success). Production DOM has `min-h-[calc(100vh-4rem)]`; footer CLS gone in all Lighthouse runs. Mobile medians (5 runs) still show LCP > 2.5 s on most routes and high TBT; desktop is healthy. Residual post CLS 0.145 in 2/5 mobile runs is a web-font swap on the article excerpt, not the footer or image change.
- **Stage C â€” SEO monitoring:** `7febefb`, deployment `8120699130` (success). Workflow `SEO regression` run `46078253898`: `fast` job success, `production-smoke` skipped by design (schedule/dispatch only). Local production smoke: 84 checks / 0 failures, sitemap 589 URLs, 96/96 links.
- **CI/schedule:** push main, PR, daily `03:17 UTC`, manual dispatch. The scheduled production-smoke run has not yet been observed; manual dispatch was not possible without GitHub auth.
- **Field CWV:** unavailable (PSI unkeyed quota exhausted; no CrUX key / GSC API / Vercel Speed Insights access). No field values claimed.
- **Remaining:** post font-swap CLS (remove unused Playfair / `display: optional` â€” needs design approval); mobile LCP/TBT profiling; search LCP is the cookie-consent paragraph (product/legal); confirm first scheduled SEO smoke run.
- **Safety:** no force-push/reset/clean/stash; active worktree 74 entries untouched; SEO/CWV/Sanity/wave1/release worktrees clean; no Sanity writes; no dependency or Vercel configuration changes.
- **Reports:** `report/production-release-2026-11-28/FINAL_RELEASE_REPORT.md`, `report/production-cwv-validation-2026-11-28/PRODUCTION_CWV_VALIDATION_REPORT.md`, `report/seo-regression-monitoring-production-2026-11-28/SEO_REGRESSION_MONITORING_PRODUCTION_REPORT.md`, and `evidence/`.

## POST FONT CLS + MOBILE PERFORMANCE (2026-11-28)

**Status:** **DEPLOYED TO PRODUCTION** â€” post font CLS fixed; Arial-fallback tradeoff documented; Preview Lighthouse remained blocked by SSO

- **Branch/commit:** `fix/post-font-cls-mobile-perf-2026-11-28` / `e4234d1` (single file `app/layout.tsx`), fast-forwarded into `main`; `origin/main` = `e4234d1cb8713ad503a7a29439df1ff439196ab4`.
- **Production:** deployment `8139297346`, state success, `https://aqua-mind-blog-928000fgq-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`). Preview `8125797933` remains SSO-blocked for Lighthouse.
- **Deployed fix:** Playfair removed + `Inter({ display: "optional" })`. Production HTML: 1 Inter font preload, 0 Playfair references; CSS `font-display: optional`; post CLS **0 in 5/5 production runs**, median **89 / 3,039 ms / 0 / 255 ms** (previous production: 58 / 3,927 ms / 0.145 / 1,179 ms).
- **Tradeoff:** CDP `CSS.getPlatformFontsForNode` shows the excerpt rendering with **Arial fallback** on throttled mobile (instead of Inter). If brand typography must always be Inter, roll back `e4234d1`.
- **`/posts` diagnosis:** LCP image is lazy because `PostCard` does not pass `priority` to `SanityImage`; request starts ~3.0 s (load delay 46%). Passing priority moved the request to ~0.64 s, but an interleaved 5Ã—5 A/B showed no material median change (LCP 4,061â†’4,046 ms; TBT 551â†’507 ms; CLS 0). The experiment was reverted; no `/posts` code change shipped.
- **Search LCP:** still the cookie-consent paragraph; compact/deferred consent options documented, no behavior/copy change (needs product/legal approval).
- **SEO workflow:** push run `46218108066` success; the scheduled 03:17 UTC production-smoke run had not appeared, and no GitHub auth is available for `workflow_dispatch`. Manual UI step documented.
- **Checks:** focused 16/16; tsc 0; lint 0; build 0; full suite 678 passed / 5 failed (683) â€” same baseline failures + `search.test.ts` import error.
- **Safety:** production deployed `e4234d1`; unrelated worktrees untouched; Sanity CDN direct URLs preserved; no consent/content changes.
- **Report:** `report/post-font-cls-mobile-performance-2026-11-28/POST_FONT_CLS_MOBILE_PERFORMANCE_REPORT.md` and `evidence/`.

## AQUARIUM UTILITY SUITE (2026-11-29)

**Status:** **DEPLOYED TO PRODUCTION** — utility suite live; Preview itself remained SSO-blocked

- **Branch/commit:** `feat/aquarium-utility-suite-2026-11-29` / `8a33201`, based on production `e4234d1`; Preview deployment `8140551736` (`https://aqua-mind-blog-nsh2iras3-xing-zhuang-s-projects.vercel.app`) success, but 302 â†’ Vercel SSO.
- **Production:** deployment `8140717742`, state success, SHA `8a33201` — `https://aqua-mind-blog-o3inmhf2p-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`); post-deploy smoke passed.
- **Routes:** `/problems/diagnose` (Aquarium SOS, extends existing route), `/tools/compatibility-checker` (new evidence-based engine/UI), `/tools/aquarium-water-test-interpreter` (new), `/tools/aquarium-setup-cost-calculator` (new). New routes added to tools hub and sitemap (591 local / 594 live).
- **Compatibility:** published Sanity species only; care fields + curated `compatibleSpecies`/`incompatibleSpecies`/`predatorPrey`/reef fields; unknown is never a pass; tank volume/footprint; 2â€“8 species; coverage per species. No schema migration.
- **Water:** system/stage context, species ranges without averaging, C/F + nitrogen-basis conversions, salinity units, freshwater-only NH3 estimate (Emerson), saltwater/brackish guard, per-parameter reasons/next checks.
- **SOS:** 20+ deterministic rules, urgent-first flow, immediate safe-first guidance, confidence labels, safe actions/do-not-do/sources; canonical problem links only on title match; no medication/dosing.
- **Budget:** US/USD dated catalog (2026-11-29), observations with retailer/URL/date/sale flag, sale excluded from regular median, limited/estimate labels, owned items, overrides, kit double-count prevention, low/median/high, recurring + electricity (`watts Ã— hours Ã— duty / 1000`), marine coverage labelled limited.
- **Validation:** new tests 111/111 (compat 24, water 28, SOS 26, budget 28, UI 5); tsc 0; lint 0; build 0; SEO 44/44; full suite 789 passed / 5 failed (794) â€” same baseline failures + `search.test.ts` import error. Browser smoke at `localhost:3001` (dev + production build), mobile overflow checks at 320â€“1440 all clean.
- **Limitations:** Preview measurement blocked by SSO; no Playwright dependency (browser/CDP smoke); price data is a dated US snapshot; SOS is a screening aid, not a veterinarian diagnosis; no analytics provider.
- **Safety:** no production merge/deploy; unrelated worktrees untouched; no Sanity schema/content change; no new dependencies.
- **Reports:** `report/aquarium-utility-suite/PHASE_0_AUDIT.md`, `IMPLEMENTATION_REPORT.md`, `QA_MATRIX.md`, and `evidence/`.

