# Architecture

> WinTuner — Personal Site & CV (portfolio for **Thanatphong Tarin**).

## Overview

A server-first Next.js 16 (App Router) application with a dark, 8-bit winter
design: an 8-bit logo and hero, GitHub-powered projects and contributions, a CV in
four languages, and a Notion-backed blog — all with graceful fallbacks when
external services are unavailable.

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, TypeScript 5.9) |
| Styling | Tailwind CSS v4 (CSS-first, no `tailwind.config.js`) |
| UI primitives | Radix UI (`@radix-ui/react-avatar`, `react-dialog`, `react-slot`) |
| Icons | lucide-react + inline SVGs (`components/social-icons.tsx`) |
| Theme | next-themes pinned to dark (`forcedTheme`) + CSS custom properties |
| Language | EN/TH/JA/ZH under a URL prefix (`proxy.ts`) + `LanguageProvider`; choice kept in a cookie |
| Data fetching | Server Components + ISR + 10-min in-memory cache + hardcoded fallbacks |
| Testing | Vitest + React Testing Library + jsdom; Playwright + axe |
| Lint/Format | ESLint (flat config, `eslint.config.mjs`) + Prettier-style tabs |
| Package manager | npm (Node 22+, matches CI) |

## Project Structure

```
proxy.ts                        # Language prefix: rewrite, or redirect when missing
app/
├── layout.tsx                  # Root layout: fonts, metadata, providers, global widgets
├── page.tsx                    # Homepage (/)
├── globals.css                 # Tailwind v4 + design tokens + animation + print styles
├── not-found.tsx, error.tsx    # Global error boundaries
├── sitemap.ts, robots.ts       # SEO output routes
├── feed.xml/route.ts           # RSS feed for the blog
├── api/
│   ├── contact/route.ts        # Contact form webhook (501 when unconfigured)
│   ├── subscribe/route.ts      # Newsletter webhook (501 when unconfigured)
│   ├── search/route.ts         # Projects + posts for the command palette
│   ├── repos/route.ts          # GitHub projects (polled every 60s)
│   ├── contributions/route.ts  # Contribution calendar (polled every 60s)
│   ├── contributors/route.ts   # Contributor list for one repo
│   └── medium/route.ts         # Medium RSS passthrough
└── (public)/                   # Route group: shared Header/Footer
    ├── layout.tsx
    ├── introduction/page.tsx   # CV / resume (?print=true triggers PDF print flow)
    ├── projects/page.tsx       # GitHub-backed project showcase (Suspense + skeleton)
    ├── case-study/muanjai/page.tsx  # Muanjai case study
    └── blog/
        ├── page.tsx            # Blog list (Notion + Medium merge)
        └── [postSlug]/page.tsx # Individual post
```

```
components/
├── ui/                         # Base primitives (button, input, avatar, skeleton)
├── hero/                       # Hero portrait
├── public/<route>/             # Page-specific feature components
├── header.tsx, footer.tsx      # Navigation & footer (client)
├── language-provider.tsx       # EN/TH/JA/ZH context + persistence
├── theme-provider.tsx          # next-themes wrapper (dark forced)
├── command-palette.tsx         # Ctrl/Cmd+K search
├── snowfield.tsx               # Snow on every page, all year
├── christmas-layer.tsx         # Tree and sleigh, Nov 1 – Jan 6
├── scroll-progress.tsx, back-to-top.tsx, easter-egg.tsx
├── github-contribution-graph.tsx, skills-matrix.tsx, projects-grid.tsx,
│   experience-timeline.tsx, highlights-strip.tsx, contact-section.tsx
└── social-icons.tsx

lib/      # github.ts, notion-blog.ts, medium-blog.ts, blog-data.tsx,
          # site.ts, seo.ts, structured-data.ts, security.ts, images.ts,
          # fuzzy.ts, hero-utils.ts, use-in-view.ts, use-is-mounted.ts,
          # use-live-github-repos.ts, use-live-github-contributions.ts, utils.ts
constants/cv-data.ts            # All CV content (four languages), typed by types/cv.ts
scripts/  # generate-og-images.mjs, generate-readme-art.mjs,
          # optimize-images.mjs, upload-to-cloudinary.mjs
docs/     # This documentation set
```

## Data Flow

```
Static content (constants/cv-data.ts, lib/blog-data.tsx)
        ↓
Route component (app/…)            ← async data fetch (GitHub, Notion, Medium)
        ↓
Page-specific component (components/public/…)
        ↓
Base UI primitives (components/ui)
```

- **GitHub data** (`lib/github.ts`): repos, contributor lists, and the
  contribution calendar are fetched on the server with `next.revalidate`
  (1h) plus a 10-minute in-memory cache. When the API is unreachable or
  rate-limited, repos fall back to a bundled list and the calendar is left out;
  the site never shows made-up numbers.
- **Blog** (`lib/notion-blog.ts` + `lib/medium-blog.ts`): Notion is the CMS
  with bundled posts in `lib/blog-data.tsx` as the offline fallback; Medium
  posts are concatenated with the local list and sorted by date, with no
  de-duplication.
- **Live refresh**: the `/projects` list and the contribution calendar poll
  `/api/repos` and `/api/contributions` every 60s. Those routes wrap the same
  cached helpers, so refreshes are cheap and the browser never calls GitHub.

## Client vs Server Components

Server-first by default. `"use client"` is used only where interactivity
requires it (menu state, language, forms, observers, live GitHub polling).
Content sections such as prose and timelines stay presentational.

## Styling & Theming

- All design tokens are CSS variables in `app/globals.css` (`:root` light,
  `.dark` dark), exposed through Tailwind v4's `@theme inline` block so
  utilities like `bg-primary` / `text-muted-foreground` map to them.
- `next-themes` is pinned to dark (`forcedTheme="dark"`), so the light `:root`
  palette is never shown.
- Press Start 2P is only for the logo and the English hero statement. Every
  other heading (`font-serif`) and all body text is IBM Plex Sans Thai.
- `Snowfield` runs all year. `ChristmasLayer` is rendered on the server only
  when `isChristmasWindow(new Date())` is true.
- Language is orthogonal to theme: the server takes it from the URL prefix and
  passes it to `LanguageProvider`.

## Performance Patterns

- ISR revalidation + short in-memory caches to keep API pressure low.
- `content-visibility-auto` on below-the-fold sections (smooth long-page
  scrolling), memoized markdown parsing.
- Next.js font loader with `display: swap` for IBM Plex Sans Thai, IBM Plex
  Mono and Press Start 2P.
- `experimental.inlineCss` inlines the global stylesheet.

## Security Notes

- Raw HTML in blog markdown is escaped before the markdown is converted.
- Webhook URLs for contact/newsletter are validated (SSRF guard) and the
  routes return `501` by default until configured.
- `next.config.mjs` keeps `ignoreBuildErrors: false` and type-checking on.

## Scalability Notes

Fine at the current scale (personal portfolio, <50 posts). If the blog grows
past ~30–50 posts, migrate bundled posts to MDX files or keep Notion as the
single source of truth. Comments, auth, or an admin dashboard would warrant a
database; see `docs/improvement-checklist.md`.

## Component Diagram

Module-level view of how a request reaches data, and how the browser keeps it
fresh after hydration.

```mermaid
graph TD
    B[Browser] -->|navigation| P[proxy.ts language prefix]
    P --> R[app/ route components]
    B -->|poll: repos/contributions 60s| API[app/api/* routes]
    R --> SEC[components/public/** + home sections]
    SEC --> UI[components/ui primitives]
    R --> GH[lib/github.ts]
    R --> NO[lib/notion-blog.ts]
    R --> ME[lib/medium-blog.ts]
    API --> GH
    NO --> BD[lib/blog-data.tsx bundled posts]
    GH --> GHA[(GitHub REST + GraphQL)]
    NO --> NOT[(Notion API)]
    ME --> MED[(Medium RSS)]
```

`lib/` is the layer that talks to GitHub, Notion and Medium (the `/api/medium`
passthrough and the two webhook routes fetch on their own); route components and
client components receive already-mapped domain objects
(`Project`, `Contributions`, `Contributor`, `BlogPost`).

## Routing Model

All routes live under `app/` (App Router). There are three kinds of route:
pages, route handlers (`route.ts`), and generated metadata routes.

Pages are served under a language prefix (`/th/projects`). `proxy.ts` rewrites
the prefix away and passes the language on in the `x-locale` and `x-path`
headers; a request without a prefix is redirected (307) to the language in the
`site-language` cookie, or else the best `Accept-Language` match. Because the
root layout reads those headers, every page is rendered per request, and
caching happens at the data layer.

| Route | File | Rendering | Data source |
| --- | --- | --- | --- |
| `/` | `app/page.tsx` | Rendered per request, streamed | `constants/cv-data.ts`, `getGithubContributions` |
| `/introduction` | `app/(public)/introduction/page.tsx` | Per request + client print trigger | `constants/cv-data.ts` |
| `/projects` | `app/(public)/projects/page.tsx` | Per request, Suspense | `getGithubRepos` |
| `/case-study/muanjai` | `app/(public)/case-study/muanjai/page.tsx` | Per request | `constants/case-study-muanjai.ts` |
| `/blog` | `app/(public)/blog/page.tsx` | Per request | Notion posts + Medium posts, merged |
| `/blog/[postSlug]` | `app/(public)/blog/[postSlug]/page.tsx` | Per request | Notion post by slug + related posts |
| `/api/repos` | `app/api/repos/route.ts` | `revalidate = 30` | `getGithubRepos` |
| `/api/contributions` | `app/api/contributions/route.ts` | `revalidate = 30` | `getGithubContributions` |
| `/api/contributors` | `app/api/contributors/route.ts` | `dynamic = "force-dynamic"` | `getRepoContributors(owner, repo)` |
| `/api/search` | `app/api/search/route.ts` | `dynamic = "force-dynamic"` | Projects + localized posts (command palette index) |
| `/api/medium` | `app/api/medium/route.ts` | `revalidate = 900` | Medium RSS feed, forwarded as-is |
| `/api/contact` | `app/api/contact/route.ts` | POST, `no-store` on 501 | `CONTACT_WEBHOOK_URL` |
| `/api/subscribe` | `app/api/subscribe/route.ts` | POST | `NEWSLETTER_WEBHOOK_URL` or Upstash Redis |
| `/feed.xml` | `app/feed.xml/route.ts` | `revalidate = 3600` | English blog posts |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Generated at build | `SITE_URL`, `lib/blog-data` |

Layering notes:

- `app/(public)/layout.tsx` is the route group that shares `Header` + `Footer`
  across every content page. `/` lives outside the group and mounts its own
  `Header` because it renders a bespoke hero-first composition.
- Boundaries: `app/error.tsx` and `app/(public)/error.tsx` are client error
  boundaries; the root one renders outside `LanguageProvider`, so it reads the
  `site-language` cookie directly, while `app/(public)/error.tsx` uses
  `useLanguage`; `app/not-found.tsx`, `app/loading.tsx`, and
  per-route `loading.tsx` files (`projects`, `blog`,
  `blog/[postSlug]`) supply fallbacks. `getLocalizedPostBySlugFromBackend`
  returning nothing calls `notFound()`.
- Blog list filtering is server-side via `searchParams` (`category`, `tag`,
  `q`); project filtering/search/sort is client-side inside
  `ProjectsPageContent`.

## Rendering Strategy

- **Server Components by default.** Pages are `async` server components that
  call `lib/` directly; there is no client-side data fetching for first paint.
- **Streaming.** Sections that need GitHub are wrapped in `Suspense`, so the
  rest of the page flushes first (`GithubContributionsSection` on `/`, which
  renders nothing without data; `ProjectsList` on `/projects`, with a skeleton).
- **Selective client boundaries.** `"use client"` is limited to navigation,
  language state, animated sections, forms, the command palette, and the
  grids that poll live data. Below-the-fold home sections are loaded with
  `next/dynamic({ ssr: true })` so their client JS arrives after hydration
  while the server HTML stays identical.
- **`ssr: false` once.** The command palette is the only component imported
  with `ssr: false` (mounted lazily from `components/header.tsx`), because it
  only exists after a keyboard interaction.
- **Build output directory.** `next.config.mjs` writes production builds to
  `.next-build` (stock `.next` on Vercel, and always in `next dev`) so a build
  cannot corrupt the dev server's live cache.

## GitHub Data Layer

`lib/github.ts` is the single integration point for GitHub. Nothing else calls
`api.github.com`; route handlers and client hooks all go through it.

| Function | Upstream call | Server cache | Fallback |
| --- | --- | --- | --- |
| `getGithubRepos()` | `GET /users/:user/repos?sort=pushed&per_page=100` | `fetch` `revalidate: 3600` + 10-min memory | `fallbackProjects` (8 bundled repos) |
| `getGithubContributions()` | GraphQL `contributionsCollection.contributionCalendar` | `revalidate: 3600` + 10-min memory | last good value, else an empty calendar, which hides the section |
| `getRepoContributors(owner, repo)` | `GET /repos/:owner/:repo/contributors?per_page=24` | `revalidate: 3600` + 60-min memory | previous cached value, else `[]` |

Implementation details worth knowing before changing it:

- **Auth.** `GITHUB_TOKEN` is attached as `Authorization: token …` when set;
  without it the REST calls work but are rate-limited and the contribution
  calendar cannot be read (GraphQL needs a token), so that section is hidden.
- **Memory cache scope.** Caches are attached to `globalThis` so they survive
  module reloads and are shared inside one server instance; they are not a
  cross-instance cache.
- **Mapping.** `mapRepoToProject` derives `status` from `pushed_at` (60-day
  window → `in-progress`, else `shipped`, `archived` flag wins), `category`
  from name heuristics (`academic`, `competition`, `openSource` for forks,
  `production` when `homepage` is set or stars > 2), and tags from language +
  topics. Descriptions prefer the curated `REPO_DESCRIPTIONS` map.
- **Fork handling.** `isOwnWork` drops forks without the owner's own work.
  Add a fork to `FORKS_WITH_OWN_WORK` after contributing to it. `AutoOS` is a
  fork, so its URL and
  contributor list are pinned to the upstream `tinodin/AutoOS` via
  `AUTOOS_URL` / `CONTRIBUTOR_UPSTREAMS`.
- **Input validation.** `parseGithubRepoUrl` and the contributor route both
  restrict owner/repo to `^[A-Za-z0-9_.-]{1,100}$`, so the route cannot be
  used as an open GitHub proxy.

Below the server layer, live data is polled through route handlers rather than
GitHub directly:

| Hook | Route | Interval | Gating |
| --- | --- | --- | --- |
| `useLiveGithubRepos` | `/api/repos` | 60 s | none — polls while `/projects` is open |
| `useLiveGithubContributions` | `/api/contributions` | 60 s | none — polls regardless of visibility (`enabled` not passed) |
| `ContributorsRow` | `/api/contributors` | once, when visible | `useInView` |

The two `useLive*` hooks take the server-rendered data as their initial state, keep the last
good value on a failed poll, and expose `{ updatedAt, isLive }` so
`components/live-pill.tsx` can show freshness without a hydration mismatch
(`updatedAt` starts at `0` and is only set in an effect).

## Caching Layers

Four independent layers stack up. Knowing which one you are looking at matters
when stale data is reported.

| Layer | Mechanism | TTL | Scope |
| --- | --- | --- | --- |
| Data Cache | `fetch(..., { next: { revalidate } })` in `lib/github.ts` | 1 h | Per deployment |
| In-memory | `globalThis` caches in `lib/github.ts` | 10 min (contributors 60 min) | One server instance |
| Route segment | `export const revalidate` on a route handler | `/api/repos` and `/api/contributions` 30 s, `/api/medium` 15 min, `/feed.xml` 1 h | Per route |
| HTTP | `Cache-Control` headers from route handlers and `next.config.mjs` | `/api/repos` and `/api/contributions` `s-maxage=120`, `/api/medium` `s-maxage=900`, `/api/contributors` `s-maxage=3600`; hashed static assets 1 y `immutable` (production only) | CDN + browser |

Blog data has its own schedule: Notion requests use `revalidate: 60` with a
2-minute in-memory cache, and the Medium feed uses `revalidate: 900`. Outside
Vercel, a failed Medium request is retried through the production site's
`/api/medium`, because some networks block medium.com. When
`NOTION_API_KEY` / `NOTION_DATABASE_ID` are unset, `lib/notion-blog.ts` returns
the bundled `lib/blog-data.tsx` posts without making a request.

## Key Abstractions

| Abstraction | Location | Role |
| --- | --- | --- |
| `Project`, `Contributions`, `Contributor` | `lib/github.ts` | Normalized domain types the UI renders; GitHub payload shapes stay private to the module |
| `getGithubRepos` / `getGithubContributions` / `getRepoContributors` | `lib/github.ts` | Cached, fallback-backed accessors — the only GitHub entry points |
| `BlogPost`, `blogPosts`, `localizePost` | `lib/blog-data.tsx` | Bundled post corpus and the per-language overlay applied to every post |
| `getLocalizedBlogPostsFromBackend` / `getLocalizedPostBySlugFromBackend` / `getLocalizedRelatedPostsFromBackend` | `lib/notion-blog.ts` | Notion-first blog reads with static fallback and localization applied |
| `LanguageProvider` / `useLanguage` | `components/language-provider.tsx` | Client language context, seeded from the URL prefix |
| `getRequestLocale` / `localeAlternates` / `withLocaleAlternates` | `lib/seo.ts` | Request language and path from the proxy headers; page titles (from `constants/page-meta.ts`), canonical and `hreflang` links |
| `SUPPORTED_LANGUAGES` / `localePath` / `stripLocalePath` | `constants/languages.ts` | Single source of truth for locales and prefixed links |
| `useInView` | `lib/use-in-view.ts` | IntersectionObserver wrapper that gates animations and polling |
| `useLiveGithub*` | `lib/use-live-github-*.ts` | Shared polling hooks returning the data plus `updatedAt` and `isLive` |
| `toSafeJsonLd`, `checkRateLimit`, `isSafeWebhookUrl`, `EMAIL_RE` | `lib/security.ts` | JSON-LD escaping, per-instance rate limiting, webhook validation |
| `img` / `absoluteImg` | `lib/images.ts` | Resolves local `/public` paths or Cloudinary URLs for `<Image>`, OG tags, and JSON-LD |
| `generatePersonStructuredData` / `generateWebsiteStructuredData` / `generateBlogPostStructuredData` | `lib/structured-data.ts` | JSON-LD builders rendered through `toSafeJsonLd` |
| `fuzzyMatch` / `fuzzySearch` / `slugify` | `lib/fuzzy.ts` | Command-palette ranking and slug normalization |

## Internationalization

UI text is localized in three places, all keyed by the same
`SupportedLanguageCode`: inline `t = { en, th, ja, zh }` maps in client
components, `LanguageMap<T>` fields in `constants/cv-data.ts`, and
`blogTranslations` overlays applied by `localizePost`.

The URL prefix decides the language:

- **Server:** `proxy.ts` puts the prefix in the `x-locale` header.
  `getRequestLocale()` reads it for the rendered text, `<html lang>`, and the
  canonical and `hreflang` links, and the root layout passes it to the provider
  as `initialLanguage`.
- **Client:** the language toggle moves to the same page under the new prefix.
  `LanguageProvider` saves the choice in the `site-language` cookie (1 year)
  and `localStorage`. Only the cookie is read back, by the proxy for requests
  without a prefix and by `/api/search`.
- **Links:** build internal links with `localePath(href, language)` so they keep
  the prefix.

## Directory Structure Rationale

- `app/` — routes only. Each folder owns `page.tsx` and `metadata`; pending
  states come from the shared `app/loading.tsx` plus per-route `loading.tsx`
  under `projects`, `blog`, and `blog/[postSlug]`. Nothing
  reusable lives here beyond route composition.
- `app/(public)/` — route group so every content page inherits the same
  `Header`/`Footer` chrome without changing its URL.
- `app/api/` — thin JSON adapters so the browser never calls GitHub, Notion, or
  webhooks itself; all mapping, tokens, and caching stay server-side.
- `components/` — flat for cross-page widgets (`header`, `footer`,
  `projects-grid`, …), `components/public/<route>/` for
  page-specific compositions, `components/hero/` for the LCP-critical hero
  pieces, `components/ui/` for unstyled-ish primitives, and
  `components/__tests__/` beside the code under test.
- `lib/` — split by concern rather than by type: server integrations
  (`github.ts`, `notion-blog.ts`, `medium-blog.ts`), client hooks
  (`use-live-*.ts`, `use-in-view.ts`), and pure helpers (`fuzzy.ts`,
  `utils.ts`, `security.ts`, `images.ts`). Files that are `"use client"` are
  the hooks; everything else is server-safe.
- `constants/` — content, not code: CV data, the Muanjai case study, and the
  language list. Editing a résumé entry means editing a `constants/` file.
- `types/` — shared type-only modules (`cv.ts` for content shapes, `css.d.ts`
  for CSS module declarations).
- `scripts/` — one-off Node scripts (OG images, README art, image optimization,
  Cloudinary upload) run manually, never at request time.
- `docs/` — this documentation set.

---

**Last updated**: December 2026
