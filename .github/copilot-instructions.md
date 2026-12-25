# GitHub Copilot / AI Agent Instructions — WinTuner CV

Quick orienting notes for AI agents working in this repository.

## Goal

Help contributors make safe, small improvements to a Next.js 16 (App Router) +
React 19 + TypeScript + Tailwind v4 personal portfolio / CV site with a dark,
8-bit winter design, content in four languages (EN/TH/JA/ZH), GitHub-powered
projects and contributions, a Notion-backed blog, and API routes for
newsletter/contact webhooks.

This Next.js version differs from older ones. Read the relevant guide in
`node_modules/next/dist/docs/` before writing Next.js code (see `AGENTS.md`).

## How the project is structured (big picture)

- `proxy.ts` — language prefixes. `/th/projects` is rewritten to `/projects` with
  the language in the `x-locale` header; paths without a prefix are redirected.
- `app/` — App Router pages and layouts (server components by default) plus
  API routes under `app/api/` (`contact`, `subscribe`, `search`, `repos`,
  `contributions`, `contributors`, `medium`).
  `app/layout.tsx` holds global fonts, metadata, providers, and global widgets.
- `components/` — UI. `components/ui/` are base primitives, `components/hero/`
  holds the hero portrait, `components/public/<route>/` are
  page-specific feature components. Client components use `"use client"` at
  the top.
- `lib/` — single-source utilities and data: `github.ts` (GitHub API + fallback
  data), `blog.ts` (Notion and Medium posts merged), `notion-blog.ts`,
  `medium-blog.ts`, `seo.ts` (request language, canonical and `hreflang` links),
  plus small hooks (`use-in-view`, `use-is-mounted`, `use-live-github-repos`,
  `use-live-github-contributions`).
- `constants/` — CV content (`cv-data.ts`), the Muanjai case study, and the
  language list with `localePath()`.
- `app/globals.css` — Tailwind v4 CSS-first design tokens (`@theme inline`),
  animations, and print styles.
- `docs/` — architecture, performance, accessibility, deployment, development,
  and an improvement checklist. Keep them in sync when behavior changes.
- `public/` — icons only. Photos and OG images are served from Cloudinary and
  are not in git.

## Important conventions and patterns

- Server components by default; add `"use client"` only where browser APIs or
  hooks are needed.
- Theme: dark only. `app/layout.tsx` sets `forcedTheme="dark"`, so the light
  palette in `:root` is never shown. Edit the `.dark` tokens.
- Language: the URL prefix decides it. Server components call
  `getRequestLocale()`; client components call `useLanguage()`. Wrap internal
  links in `localePath(href, language)`.
- Copy: every user-facing string needs `en`, `th`, `ja` and `zh` (see
  `constants/cv-data.ts` and `lib/hero-utils.ts` for the pattern).
- Look: square corners and hairlines. Pixel type (`font-display`) is only for
  the logo and the English hero; other headings use `font-serif`, which is the
  body face set heavier.
- Never show made-up data. Hide a section when its source has nothing.
- `cn` (`lib/utils.ts`, clsx + twMerge) is the canonical way to compose class
  names.
- Tailwind utilities are defined in `app/globals.css` — prefer editing design
  tokens there instead of scattering inline values.
- Animation/visibility: `use-in-view` powers `animate-fade-in-up` reveals;
  respect the `prefers-reduced-motion` handling that hook already provides.
- Live data: the `/projects` list and contribution calendar poll `/api/repos` and
  `/api/contributions` every 60s. Do not call GitHub's API from the browser.
- Seasonal: `components/christmas-layer.tsx` shows from Nov 1 to Jan 6.
- README images in `docs/images/readme/` are generated. Edit
  `scripts/generate-readme-art.mjs` and run it after `npm run build` instead of
  editing the SVGs.

## Developer workflows & common commands

The project uses **npm** (Node 22+, matching CI). Do not use pnpm/yarn.

- `npm install`
- `npm run dev` — local dev server (webpack)
- `npm run build` — production build (type-checks + lints in CI too)
- `npm run start` — serve the built app (used by Lighthouse CI)
- `npm run lint` — ESLint (`eslint .`)
- `npm test` — Vitest unit/component tests (jsdom + Testing Library)
- `npx tsc --noEmit` — standalone type check
- `npm run analyze` — bundle analysis (`ANALYZE=true next build`); also inspect
  `.next-build/diagnostics/route-bundle-stats.json`

## Automated checks (do not skip)

CI (`.github/workflows/ci.yml`) runs on every push/PR to `main`:

1. `npx tsc --noEmit`
2. `npm run lint -- --max-warnings=0`
3. `npm test`
4. `npm run build`
5. Lighthouse CI (`treosh/lighthouse-ci-action@v12`) against `config/lighthouserc.json`
   — performance ≥ 0.80, accessibility ≥ 0.9, best-practices ≥ 0.9, SEO ≥ 0.9,
   plus `config/budgets.json` resource budgets.
6. Playwright and axe specs in `e2e/`, as a separate job

There **are** automated tests in this repo (Vitest and Playwright). When you add or
change behavior, add or update tests in `lib/__tests__/` (or
`components/__tests__/`) and make sure `npm test` passes.

## When making changes (AI agent checklist)

1. Keep changes small and focused (one logical change per PR).
2. Match surrounding conventions: tabs for indentation, `cn()` for class
   names, copy in all four languages, existing animation classes.
3. Run `npx tsc --noEmit && npm run lint && npm test` and fix everything.
4. If the change is user-visible, run `npm run dev` and verify in a browser
   (at least `/en` and `/th`).
5. If you touch behavior, update the relevant file under `docs/`.
6. Never commit secrets: server-only values come from `.env.local`
   (`GITHUB_TOKEN`, `NOTION_API_KEY`, webhook URLs, Upstash creds) and are
   gitignored. Use `.env.example` placeholders only.

## Things AI agents should NOT assume

- `next.config.mjs` has `typescript.ignoreBuildErrors: false` — type errors
  WILL fail the build. Keep types strict.
- There is no `styles/` directory; all styling lives in `app/globals.css`.
- No blog posts are stored in the repo. They come from Notion
  (`NOTION_API_KEY`/`NOTION_DATABASE_ID`) and Medium, merged and sorted by date
  in `lib/blog.ts`. Never add sample posts under the owner's name.
- `npm` is the package manager, not `pnpm`.

## Helpful files to inspect during PRs

- `app/layout.tsx` — global layout, fonts, metadata, providers, global widgets
- `app/globals.css` — design tokens, Tailwind v4 inline theme, animations
- `constants/cv-data.ts` — all CV content (four languages, typed by `types/cv.ts`)
- `lib/github.ts` — GitHub data fetching + curated fallbacks
- `next.config.mjs` and `package.json` — build behavior and scripts

## If something is unclear

Open an issue or start a discussion in the repository; maintainers are happy to
point you at the right file before you write code.
