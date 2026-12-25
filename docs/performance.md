# Performance

## Current Status

The codebase has already adopted the baseline optimizations:

| Area | Status |
| --- | --- |
| Image formats | ✅ AVIF + WebP configured, remote patterns allowed |
| Type safety | ✅ `ignoreBuildErrors: false`, `npx tsc --noEmit` runs in CI |
| Fonts | ✅ Three families via `next/font`, only the Latin files preloaded, `display: swap`, used as CSS vars |
| CSS | ✅ One stylesheet file, cached between pages. Do not turn on `experimental.inlineCss`: it repeats the CSS inside every page and made LCP slower |
| Data caching | ✅ GitHub & blog data revalidate on a schedule + 10-min in-memory cache (Notion 2-min) |
| Loading states | ✅ `loading.tsx` skeletons at the root, blog, blog post and projects routes |
| Error boundaries | ✅ `error.tsx` at root and per-route-group |
| Streaming | ✅ Suspense around async data fetching (home page streams the
  GitHub-backed sections; the projects page streams its list) |
| Scroll performance | ✅ `content-visibility-auto` on below-the-fold sections |
| Hydration | ✅ Client widgets kept small and memoized; server-first sections |
| Progressive enhancement | ✅ `html.no-js` fallback keeps `opacity-0`-gated content
  visible until the JS bundle hydrates |
| Bundle | ✅ No unused Radix packages installed; only what's imported |

## What's Already In Place

- **Font loading**: `app/layout.tsx` loads IBM Plex Sans Thai (400, 500, 600)
  for body text and headings, IBM Plex Mono (400, 500), and Press Start 2P for
  the logo and the English hero. All use `display: swap` and are exposed through `@theme inline`.
- **Image pipeline**: `next.config.mjs` enables AVIF/WebP and an explicit
  `remotePatterns` allowlist (images are also pre-optimized by
  `scripts/optimize-images.mjs`).
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` turns off
  the snow, sleigh and other ambient animation in `app/globals.css`.
- **Paint containment**: `.content-visibility-auto` on long sections.

## Bundle Size (measured December 23, 2026)

First-load JS (uncompressed) per route, from
`.next-build/diagnostics/route-bundle-stats.json` (local production builds use
`distDir: .next-build`, Vercel builds use `.next`). October 2026 figures are
kept for comparison:

| Route | December | October |
| --- | --- | --- |
| `/` (home) | ~670KB | ~682KB |
| `/introduction` | ~656KB | ~653KB |
| `/blog` | ~593KB | ~610KB |
| `/blog/[postSlug]` | ~590KB | — |
| `/projects` | ~579KB | ~603KB |
| `/case-study/muanjai` | ~578KB | — |

Notes:
- The bulk (~370KB) is the Next.js 16 + React 19 framework runtime that every
  App Router page pays for — not directly reducible.
- Lenis (~25KB uncompressed) ships as a lazy chunk booted on the first
  user interaction (`pointerdown` / `wheel` / `touchstart` / `keydown`), so it
  costs nothing at first paint; all routes
  stay well under the 800KiB script budget.
- Reveal/transition keyframes animate transform + opacity only (no `filter`
  or `will-change` layers) to keep the Lighthouse performance score green.
- The Spotify player was removed in the editorial redesign, which also cut the
  terminal widget's ~71KB and its tab components; the command palette survives
  as a lazy `dynamic()` import in `components/header.tsx`.
- Re-check after any dependency change: `npx next build`, then inspect
  `.next-build/diagnostics/route-bundle-stats.json`.

## CI Guardrails

- **Lighthouse CI** — `.github/workflows/ci.yml` runs `treosh/lighthouse-ci-action`
  after each build (scores: performance ≥0.80, accessibility ≥0.9,
  best-practices ≥0.9, SEO ≥0.9) across the English
  home, resume, projects and blog pages.
- **Resource budgets** — `config/budgets.json` fails the build if scripts exceed
  800KiB or the total page weight exceeds 2500KiB on any audited URL.
- **Vercel Speed Insights** — ✅ installed (`@vercel/speed-insights/next`)
  alongside `@vercel/analytics` in `app/layout.tsx`; real-user Core Web
  Vitals now show in the Vercel dashboard.

## Local Lighthouse audit (December 25, 2026)

Median of 3 runs, simulated mobile, production build. "Before" and "after" are
the same day and machine: portrait resized by Cloudinary, only Latin fonts
preloaded, the stylesheet no longer inlined, search code loaded on first use.

| Route | LCP before | LCP after | Page weight |
| --- | --- | --- | --- |
| `/en` | 3.8s | 3.4s | 521KB → 402KB |
| `/th` | 3.8s | 3.5s | 523KB → 421KB |
| `/en/projects` | 3.6s | 3.1s | 442KB → 349KB |

Most of what is left is the React and Next.js runtime.

## Local Lighthouse audit (October 20, 2026)

A record of one audit, taken before the 8-bit redesign and the removal of
`/workbench`. The fonts it mentions are no longer used, and it has not been
repeated since.

Medians of 2–3 runs per route, simulated mobile, production build served
by `npm start`, Playwright Chromium (no system Chrome on the machine).
Absolute numbers run ~5–8 points lower than CI/GitHub runners mainly
because of local TTFB (~450ms vs ~100–200ms on Vercel edge) — treat
these as *relative* signals, and Vercel Speed Insights as the
production source of truth.

| Route | Perf | LCP | TBT |
| --- | --- | --- | --- |
| `/` | ~77–79 | ~5.1s | ~150–240ms |
| `/introduction` | ~84 | ~4.5s | ~50ms |
| `/projects` | ~74–76 | ~5.1s | ~250–390ms |
| `/blog` | ~86–88 | ~4.0s | ~20–75ms |
| `/workbench` | ~90 | ~3.6s | ~42ms |
| `/case-study/muanjai` | ~88 | ~3.9s | ~36ms |

Dead ends measured on 2026-10-20 — all neutral (± noise), don't retry
without a new signal:

- **Trimming fonts** (measured on the pre-redesign families, ~49KB less
  preloaded woff2): +1–2 pts at best. The LCP text on font-heavy routes
  waits for the Mitr swap (`lcp-breakdown` shows ~1.2s "element
  render delay" = swap), and Mitr can't shrink much: the design uses it
  across weights 400–700 for headings, labels and display type.
- **`<link rel="preload">` for the Cloudinary hero**: neutral in
  Lantern (it already prioritizes the LCP image); the `preconnect` +
  `fetchPriority=high` already in place cover the real-browser case.
- **Same-origin hero** (Cloudinary disabled → `/_next/image`): neutral
  locally; third-party connection setup is not the bottleneck.

What did move things:

- `/projects` hero (kicker + h1 + search) un-gated from
  `opacity-0` + `useInView`: as a client component the whole block was
  invisible until hydration + IntersectionObserver. LCP is now
  server-painted (the same pattern `/blog` already used with a
  CSS-only `animate-fade-in-up`, no `opacity-0`).
- PWA/Apple icons re-encoded (palette PNG, quality 80): 683KB → 170KB
  total; `apple-icon.png` alone 48KB → 13KB, which also cuts what
  Lighthouse charges to every audited page's byte weight.
  Re-run via `node scripts/optimize-images.mjs`.

## Remaining Opportunities

1. **Dependency audit** — `depcheck` is not a project dependency, so run it
   ad hoc (`npx depcheck`) to confirm nothing is orphaned; `npm ls --depth=0`
   covers the quick check.
2. In the October audit, home's simulated LCP (~5.1s) was dominated by the throttled
   critical-path transfer (HTML 33KB + CSS 23KB + fonts ~140KB + hero).
   If prod Speed Insights ever shows mobile LCP > 2.5s, the remaining
   lever is the DOM itself (home SSR HTML is ~342KB).

## Notes

- The homepage streams the GitHub-backed sections (contribution graph, projects
  grid) behind Suspense boundaries, so the hero and static content
  paint immediately and only the data sections wait on the GitHub API. Each
  fetch still honors `revalidate = 3600` + a 10-min in-memory cache.
- An inline script in `app/layout.tsx` removes the `no-js` class from `<html>`
  at parse time. Until then, `html.no-js main .opacity-0` in `app/globals.css`
  keeps any content that starts at `opacity-0` visible.
- The project lists and contribution calendar poll server-cached routes every
  60s; intervals are cleaned up on unmount.
- The snow, tree and sleigh are server-rendered and animated in CSS only, so
  they add no client JavaScript.

---

**Last updated**: December 2026
