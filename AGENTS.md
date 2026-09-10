# AGENTS.md - MSZ Košice Repository Documentation

## Documentation Maintenance (Mandatory)

- `AGENTS.md` is a living source-of-truth for this repo.
- After **every meaningful codebase change** (feature, API, route, env var, cron, schema-affecting logic, or workflow change), update `AGENTS.md` in the same work session.
- Do not finish a task that changes behavior/structure without syncing this file.
- Keep entries factual and tied to real files/routes in this repository.

---

## Project Overview

**MSZ Košice** (Mestské stredoškolské zastupiteľstvo - High School Student Council of Košice, Slovakia)

- **Mission**: "Študenti pre Košice, Košice pre študentov" (Students for Košice, Košice for Students)
- **Established**: October 13, 2025
- **First Official Meeting**: January 22, 2026
- **Key Partnership**: Memorandum signed with Košice City Council (November 17, 2025)
- **Purpose**: Official website for the Košice student parliament, representing 30+ high schools and 11 leadership positions
- **Note**: This is a youth council serving as the voice of high school students in city affairs

---

## Tech Stack

| Component          | Version/Package                                          |
| ------------------ | -------------------------------------------------------- |
| **Framework**      | Next.js 16.3.1                                           |
| **UI Library**     | React 19.2.3                                             |
| **Language**       | TypeScript 5                                             |
| **Database**       | PostgreSQL via `pg`                                      |
| **Styling**        | Tailwind CSS 4 + PostCSS                                 |
| **Icons**          | Lucide React 0.563.0                                     |
| **Email Service**  | Nodemailer 7.0.13                                        |
| **Object Storage** | Cloudflare R2 via AWS SDK (`@aws-sdk/client-s3` 3.879.0) |
| **Calendar API**   | Google Calendar API via `googleapis` 158.0.0             |
| **Analytics**      | Google Analytics (via @next/third-parties 16.3.1)        |
| **Linting**        | ESLint 9 (Next.js config)                                |
| **Fonts**          | Google Fonts (Montserrat, Inter)                         |

**Key Dependencies**:

- `@next/third-parties: 16.3.1` - Google Analytics integration
- `@aws-sdk/client-s3: 3.879.0` - Cloudflare R2 uploads/deletes for documents and gallery
- `pg: 8.16.3` - PostgreSQL connection pool and SQL execution for content storage
- `googleapis: 158.0.0` - Google Calendar synchronization for public events page
- `@types/nodemailer: 7.0.9` - TypeScript type definitions

---

## Routes & Features

| Route              | File                           | Purpose             | Key Features                                                                                                                                           |
| ------------------ | ------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                | `app/page.tsx`                 | **Homepage**        | Hero section, CTAs (Join us, Contact), highlights of organizational priorities                                                                         |
| `/o-nas`           | `app/o-nas/page.tsx`           | **About Us**        | Organization history, vision/mission, timeline of key events (Oct 2025 - Jan 2026), member priorities                                                  |
| `/clenovia`        | `app/clenovia/page.tsx`        | **Members**         | Leadership structure (11 positions), list of 30+ participating high schools                                                                            |
| `/dokumenty`       | `app/dokumenty/page.tsx`       | **Documents**       | Public list of uploaded statutes, resolutions, and files from admin panel                                                                              |
| `/novinky`         | `app/novinky/page.tsx`         | **Novinky**         | Unified public updates feed for editorial articles (includes former press content), each article can include photos; detail route at `/novinky/[slug]` |
| `/spravy`          | `app/spravy/page.tsx`          | **Legacy Redirect** | Redirects to `/novinky` (and `/spravy/[slug]` to `/novinky/[slug]`)                                                                                    |
| `/galeria`         | `app/galeria/page.tsx`         | **Legacy Redirect** | Redirects to `/novinky`                                                                                                                                |
| `/kalendar`        | `app/kalendar/page.tsx`        | **Calendar**        | Full events history (past + upcoming) loaded from Google Calendar API (`revalidate = 300`)                                                             |
| `/kontakt`         | `app/kontakt/page.tsx`         | **Contact**         | Contact form, email/address/social media info, embedded Google Map                                                                                     |
| `/admin/login`     | `app/admin/login/page.tsx`     | **Admin Login**     | Credentials-based admin sign-in via secure HttpOnly cookie session                                                                                     |
| `/admin`           | `app/admin/page.tsx`           | **Admin Dashboard** | Overview counts and navigation to content management pages                                                                                             |
| `/admin/documents` | `app/admin/documents/page.tsx` | **Admin Documents** | Upload/delete documents to Cloudflare R2                                                                                                               |
| `/admin/news`      | `app/admin/news/page.tsx`      | **Admin Novinky**   | Create/delete editorial articles with title, article text, and optional multiple photos                                                                |
| `/admin/press`     | `app/admin/press/page.tsx`     | **Legacy Redirect** | Redirects to `/admin/news`                                                                                                                             |
| `/admin/gallery`   | `app/admin/gallery/page.tsx`   | **Legacy Redirect** | Redirects to `/admin/news`                                                                                                                             |

**Shared Components**:

- `app/components/navbar.tsx` - Fixed responsive header with mobile navigation, ARIA-aware mobile toggle, and Escape-to-close behavior
- `app/components/footer.tsx` - Site-wide footer with links, contact info, social media (external link hardening + icon link accessible labeling)

---

## Key Files & Architecture

### Core Configuration Files

**[next.config.ts](next.config.ts)**

- Next.js image configuration with `remotePatterns` for Cloudflare R2 public host (`R2_PUBLIC_BASE_URL`)

**[tsconfig.json](tsconfig.json)**

- `strict: true` mode enabled
- Target: ES2017
- Path alias: `@/*` → root directory
- Incremental compilation enabled

**[eslint.config.mjs](eslint.config.mjs)**

- ESLint rules: `eslint-config-next/core-web-vitals` + TypeScript
- Ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`

**[postcss.config.mjs](postcss.config.mjs)**

- PostCSS plugin: `@tailwindcss/postcss`

### Layout & Styling

**[app/layout.tsx](app/layout.tsx)**

- Root layout with shared Navbar and Footer
- Google Analytics integration
- Font imports: Montserrat (headings), Inter (body)
- Global CSS variables and metadata configuration
- Dark theme enforced (system light preference overridden)
- Keyboard accessibility utility: global skip link to `#main-content`

**[app/globals.css](app/globals.css)**

- Color scheme variables:
  - `--color-kosice-navy: #051025` (Dark navy background)
  - `--color-kosice-yellow: #FFCC00` (Primary accent)
  - `--color-kosice-blue: #3B82F6` (Secondary accent)
  - `--color-kosice-gray: #E2E8F0` (Text/borders)
  - `--color-kosice-dark: #020814` (Alternative dark)
- Typography and custom selections
- Dark theme enforcement via media query

### Email & Forms

**[app/lib/sendEmail.ts](app/lib/sendEmail.ts)**

- Server Action using Nodemailer for Gmail (SMTP on port 587)
- Required env vars: `SMTP_SERVER_HOST`, `SMTP_SERVER_USERNAME`, `SMTP_SERVER_PASSWORD`
- Sends form submissions to `msz.kosice@gmail.com`
- Returns `MessageId` on success

**[app/kontakt/contactform.tsx](app/kontakt/contactform.tsx)**

- Client component with server action integration
- Form fields: Name, Email, Subject, Message (all required)
- Explicit label-to-input mapping (`htmlFor`/`id`) and stronger `focus-visible` ring states
- Success/error handling

**[app/admin/news/page.tsx](app/admin/news/page.tsx)**

- Admin news create form uses explicit labels for all fields and consistent keyboard-visible focus styles

**[app/admin/gallery/page.tsx](app/admin/gallery/page.tsx)**

- Admin gallery upload form uses explicit labels for all fields (including file input) and consistent keyboard-visible focus styles

**[app/admin/login/page.tsx](app/admin/login/page.tsx)**

- Login form keeps explicit labels and now uses stronger `focus-visible` rings on inputs and submit action

### Admin CMS & Content Storage

**[app/admin/actions.ts](app/admin/actions.ts)**

- Server Actions for login/logout and CRUD operations for documents, unified news, and gallery
- Includes `revalidatePath` for instant public page updates after admin changes

**[app/lib/adminAuth.ts](app/lib/adminAuth.ts)**

- Credentials-based admin authentication (`ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` with `ADMIN_PASSWORD` fallback)
- Hash verification supports both HMAC-SHA256 and salted SHA256 digest variants for compatibility
- Signed session token in HttpOnly cookie (`msz_admin_session`) using HMAC SHA-256 and `SESSION_SECRET`

**[proxy.ts](proxy.ts)**

- Route protection for `/admin/:path*` (Next.js proxy entrypoint replacing legacy middleware)
- Redirects unauthenticated admin requests to `/admin/login` and blocks logged-in users from reopening login page

**[app/lib/contentStore.ts](app/lib/contentStore.ts)**

- PostgreSQL-backed content store for documents, news, news images, and legacy gallery records
- Auto-creates tables and runs a transaction-safe, one-time initial seed from `data/content.json` when a new DB is empty
- Uses `content_bootstrap_state` plus a PostgreSQL advisory lock, so concurrent first requests cannot seed twice; existing populated DBs are marked without overwriting their content
- Provides transactional CRUD helpers for admin actions and read helpers for public/admin pages
- Supports news image ordering and explicit cover image selection (`news_images.sort_order`, `news_images.is_cover`)

**[app/lib/r2.ts](app/lib/r2.ts)**

- Cloudflare R2 upload/delete abstraction via S3-compatible client
- File validation (type allowlist + 10 MB size limit)

**[app/lib/googleCalendar.ts](app/lib/googleCalendar.ts)**

- Server-side Google Calendar API integration with service account JWT
- Returns normalized upcoming events for public calendar page

---

## Important Architecture Patterns

| Pattern                 | Implementation                                                            |
| ----------------------- | ------------------------------------------------------------------------- |
| **Server Components**   | Pages default to server components for SEO & metadata                     |
| **Client Components**   | Forms and interactive features marked with `'use client'`                 |
| **Server Actions**      | Email flow + admin CRUD workflows implemented in server actions           |
| **Responsive Design**   | Tailwind's `md:` breakpoints for tablet/desktop layouts                   |
| **Icons**               | Lucide React for consistent icon set                                      |
| **Images**              | Next.js `Image` component with automatic optimization                     |
| **Content Persistence** | PostgreSQL for structured metadata + Cloudflare R2 for binary files       |
| **Admin Auth**          | Credentials login with signed cookie sessions                             |
| **Admin Guard**         | `proxy.ts` protects `/admin/*` access before route rendering              |
| **Performance**         | Glass morphism effects, gradient overlays, drop shadows for text contrast |
| **Transitions**         | CSS transitions on buttons/links for UX feedback                          |
| **Typography**          | Montserrat for headings (bold, uppercase), Inter for body text            |

---

## Environment Variables

**Required Variables**:

```
SMTP_SERVER_HOST=<Gmail SMTP server>
SMTP_SERVER_USERNAME=<Gmail address>
SMTP_SERVER_PASSWORD=<Gmail app password>

DATABASE_URL=<postgres connection string>

ADMIN_EMAIL=<admin login email>
ADMIN_PASSWORD_HASH=<sha256:salt:digest (preferred)>
ADMIN_PASSWORD=<admin login password (fallback for MVP)>
SESSION_SECRET=<long random secret for HMAC signing>

R2_ENDPOINT=<Cloudflare R2 S3 endpoint>
R2_BUCKET=<bucket name>
R2_ACCESS_KEY_ID=<R2 access key id>
R2_SECRET_ACCESS_KEY=<R2 secret access key>
R2_PUBLIC_BASE_URL=<public base URL for object delivery>

GOOGLE_CALENDAR_ID=<calendar id>
GOOGLE_SERVICE_ACCOUNT_EMAIL=<service account email>
GOOGLE_PRIVATE_KEY=<service account private key with escaped newlines>
```

**Creation**: Ensure `.env.local` is created with these variables for development. See `.env.example` for template.

---

## Development Commands

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & serve on port 2505
npm run build
npm start

# Linting & code quality
npm run lint
```

---

## Data & Content

**Leadership Structure**: 11 positions

- 1 President
- 2 Vice Presidents
- 5 Commissioners (Sport, Culture, Infrastructure/Transport, PR/Communication, Finance)
- 3 Supporting roles
- 1 Controller

**Participating Schools**: 30+ high schools in Košice

**Key Priorities**: Sport, Culture, Infrastructure/Transportation, PR/Communication

**Timeline**: October 2025 - January 2026 (founding to first official meeting)

---

## SEO & Metadata

Each page includes proper metadata exports with:

- OpenGraph tags for social sharing
- Keywords: MSZ Košice, student parliament, Košice, high school students
- Language: Slovak (sk_SK)
- Descriptions tailored to page content

---

## Development Notes

- **Node Version**: Compatible with Node.js supporting ES2017
- **Package Manager**: npm
- **Deployment**: Can be deployed to any Node.js-compatible platform
- **Database**: PostgreSQL (metadata), with one-time fallback migration from `data/content.json` when DB is empty
- **Authentication**: Admin-only credentials login with signed cookie session
- **Binary Storage**: Cloudflare R2 for uploaded documents and gallery images
- **Calendar Source**: Google Calendar API (service account read access)

---

## Recent UI/UX Updates (2026-03-07)

**Phase 1: Accessibility & Semantic Fixes**

- Public homepage CTAs in `app/page.tsx` were changed from nested `button > Link` patterns to semantic links styled as buttons.
- Contact page `app/kontakt/page.tsx` now includes `rel="noopener noreferrer"` on external Instagram links and an accessible `title` on the embedded Google Map iframe.
- Public mobile nav in `app/components/navbar.tsx` no longer exposes `Admin`; admin access remains via direct `/admin` route.
- Mobile nav now includes ARIA attributes (`aria-expanded`, `aria-controls`, `aria-label`), Escape-to-close keyboard behavior, and consistent `focus-visible` ring states.
- Global skip-link styling was added in `app/globals.css` and activated in `app/layout.tsx` for keyboard users.
- All forms (`app/kontakt/contactform.tsx`, `app/admin/login/page.tsx`, `app/admin/news/page.tsx`, `app/admin/gallery/page.tsx`) now use explicit `htmlFor`/`id` label-to-input mapping and strong `focus-visible` states for AAA accessibility target.
- Footer icon link in `app/components/footer.tsx` now includes `aria-label` and `rel="noopener noreferrer"` hardening.

**Phase 2: Strong Visual Simplification**

- Public pages `app/page.tsx`, `app/o-nas/page.tsx`, and `app/kontakt/page.tsx` received a strong visual simplification pass (reduced heavy blur/shadow/glow/gradient overlays and lower animation intensity) while preserving layout and content structure.

**Phase 3: Design Token Consistency**

- Members page `app/clenovia/page.tsx` cleaned up: removed unused `Image` import, replaced gradient utilities with simple design tokens, removed heavy blur/shadow/motion effects, and aligned with visual simplification standard.

---

## Reliability Updates (2026-03-14)

- `app/admin/actions.ts` now enforces a safe fallback slug (`aktualita`) when a generated news slug would otherwise be empty, preventing broken detail links like `/novinky/`.
- `next.config.ts` Cloudflare R2 image fallback host pattern was hardened to `*.r2.dev`, and this fallback is also applied when `R2_PUBLIC_BASE_URL` is not provided, improving gallery image resilience in non-production or misconfigured environments.
- `app/layout.tsx` now sets `metadataBase` from `NEXT_PUBLIC_SITE_URL` (fallback `https://mszkosice.sk`) so OpenGraph/Twitter metadata URLs resolve correctly without Next.js build warnings.

## Members Page Photo Support (2026-04-27)

- `app/clenovia/page.tsx` now supports an optional `photo` field for leadership cards; entries with a photo render a statically imported local image from `public/Images`, and entries without one continue to show the default user icon.

## Gallery Image Fit Updates (2026-03-14)

- Public gallery cards in `app/galeria/page.tsx` now use `object-contain` (instead of `object-cover`) with a framed dark image area so uploaded photos always fit fully within the card bounds without cropping.
- Admin gallery previews in `app/admin/gallery/page.tsx` now mirror the same `object-contain` behavior and framed image area, making uploaded image previews consistent with the public gallery presentation.

## News Gallery Updates (2026-04-12)

- `app/lib/types.ts` extends `NewsItem` with optional `images` and `imageKeys` arrays, allowing one news article to carry multiple photos while staying backward compatible with legacy records.
- `app/admin/actions.ts` now supports multi-image upload for `createNewsAction` via `FormData.getAll('images')`, uploads each image to Cloudflare R2 under the `news/` prefix, and stores URLs/keys on the news record.
- `app/admin/actions.ts` `deleteNewsAction` now removes all R2 files tied to deleted news items (when `imageKeys` are present), preventing orphaned objects.
- `app/admin/news/page.tsx` news form now includes a `multiple` image input (JPEG/PNG/WebP), and the admin list shows a per-news photo count.
- `app/novinky/page.tsx` now renders a lead image card for news items that contain at least one uploaded photo.
- `app/novinky/[slug]/page.tsx` now renders a dedicated photo gallery section for articles with multiple images.
- Existing `/spravy` and `/spravy/[slug]` redirects remain in place and continue merging legacy press content into `/novinky` through `app/lib/contentStore.ts`.

## Public Page Merge Update (2026-04-12)

- `app/novinky/page.tsx` now serves as a merged public page for both updates and the standalone event photo gallery, with two sections: `Novinky` and `Fotogaléria`.
- `app/galeria/page.tsx` was converted to a legacy redirect that now forwards to `/novinky#galeria`.
- Site navigation was simplified to one public entrypoint by replacing separate `Aktuality` and `Galéria` links with a single `Aktuality a galéria` link in `app/components/navbar.tsx` and `app/components/footer.tsx`.
- `app/admin/actions.ts` gallery create/delete actions now also revalidate `/novinky`, ensuring merged page freshness after admin gallery changes.

## Novinky Editorial Focus Update (2026-04-12)

- `app/novinky/page.tsx` was simplified back to a pure `Novinky` listing page: no standalone public gallery section is rendered there anymore.
- Public media now lives directly inside articles: each news card can show a lead image and full article galleries remain on `app/novinky/[slug]/page.tsx`.
- `app/components/navbar.tsx` and `app/components/footer.tsx` now label the entry as `Novinky` (instead of `Aktuality a galéria`).
- `app/galeria/page.tsx` remains as a legacy route and now redirects to `/novinky`.
- `app/components/news-image-lightbox.tsx` was added and wired in `app/novinky/[slug]/page.tsx`: article photos are now clickable, open in a fullscreen lightbox, and support previous/next navigation (buttons + keyboard arrows + Escape close).

## Admin Workflow Consolidation (2026-04-12)

- `app/admin/page.tsx` dashboard now focuses on `Dokumenty` and `Novinky`; separate gallery management card was removed.
- `app/admin/news/page.tsx` terminology and form labels were aligned to article publishing (`Novinky`) with title, intro, article text, and optional multi-image upload.
- `app/admin/gallery/page.tsx` was converted to a legacy admin redirect route that forwards to `/admin/news`.
- `app/admin/actions.ts` feedback messages for news create/delete were updated from `Aktualita` wording to `Novinka` wording.

## PostgreSQL Content Migration (2026-04-12)

- `app/lib/contentStore.ts` was rewritten from JSON file storage to PostgreSQL using `pg`, including automatic table bootstrap for `documents`, `news`, `news_images`, and `gallery`.
- `app/lib/contentStore.ts` now performs one-time migration from `data/content.json` only when DB tables are empty, preserving legacy content and slugs.
- `app/admin/actions.ts` content CRUD flows now use transactional DB helper functions (`create*Record`, `delete*ById`, lookup helpers) instead of full-file read/overwrite.
- `app/admin/news/news-images-picker.tsx` was added: admins can reorder selected images and mark a cover image before publishing.
- `app/admin/actions.ts` now consumes `imageOrder` and `coverSourceIndex` from the admin form and stores ordering/cover metadata in PostgreSQL.
- `app/novinky/page.tsx` now uses `coverImageIndex` from DB-backed records so list cards respect chosen cover image.
- `@types/pg` was moved to runtime `dependencies` in `package.json` so CI/production builds that omit dev dependencies still pass TypeScript checks for PostgreSQL imports.

## Admin Query Param Stability Update (2026-04-13)

- `app/admin/login/page.tsx` now safely handles missing `searchParams` (`(await searchParams) ?? {}`) so login page rendering cannot crash when query params are absent.
- `app/admin/login/page.tsx` now derives `errorMessage` defensively and only renders the alert when an actual `type=error` message is present.
- `app/admin/documents/page.tsx` and `app/admin/news/page.tsx` now use the same defensive `searchParams` fallback to avoid undefined-property runtime errors on admin pages that consume feedback query params.

## Production Database Bootstrap Update (2026-08-14)

- `data/content.json` now contains the captured production CMS seed: six news articles and their associated image metadata, ready for a fresh database.
- `app/lib/contentStore.ts` creates the CMS schema and safely imports that seed only once per database, recording completion in `content_bootstrap_state`.
- Bootstrap runs at the first database access. Because `/novinky` is statically rendered, it normally occurs during `next build` when `DATABASE_URL` is available; otherwise it runs on the first content request.

## Editable Website Content CMS (2026-09-10)

- `/admin/content` manages editable copy and optional replacement images for the homepage, `/o-nas`, `/clenovia`, and the calendar-page heading/empty state. Array-backed sections (priorities, About text blocks, timeline points, values, and structure cards) are stored as JSON editor fields with a fixed safe Lucide icon vocabulary.
- `/admin/team` manages team member name, position, optional photo, deletion, and display order. `/admin/schools` manages school name, optional address, deletion, and display order.
- `app/lib/contentStore.ts` bootstraps and persists the new PostgreSQL `site_content`, `team_members`, and `schools` tables. Existing public leadership and school data is seeded only when the respective table is empty; existing local portraits remain as public `/Images/...` URLs until replaced.
- Uploaded replacement content images use the `site-content/` R2 prefix; uploaded team photos use `team/`. Replaced/deleted R2 images are removed after the database update succeeds.
- `/`, `/o-nas`, and `/clenovia` render CMS content server-side. `/kalendar` uses editable page copy but continues to fetch event data exclusively from Google Calendar via `app/lib/googleCalendar.ts`.
