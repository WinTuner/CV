# Improvement Roadmap

A living, prioritized roadmap for the WinTuner portfolio. Unlike the older
checklist (which described a different project and is no longer accurate),
this reflects the current codebase. ✅ = already done, ⬜ = open.

---

## ✅ Completed Baseline

- [x] TypeScript strictness (`ignoreBuildErrors: false`, `tsc` in CI)
- [x] Image optimization enabled (AVIF/WebP + remote patterns)
- [x] Fonts via `next/font` with `display: swap` and CSS variables
- [x] Loading skeletons (`loading.tsx`) for the root, blog, blog posts and projects
- [x] Error boundaries (`error.tsx`) + custom `not-found.tsx`
- [x] Suspense/streaming on async routes (projects)
- [x] Sitemap, robots.txt, RSS feed, JSON-LD structured data
- [x] Blog search API + client filtering
- [x] Contact + newsletter webhooks with safe 501 defaults
- [x] 8-bit winter redesign (dark only, pixel type, snow), with a Christmas
      tree and sleigh from Nov 1 to Jan 6
- [x] Language prefixes in the URL (`/th/projects`) with `hreflang` links
- [x] Workbench page removed, along with its activity and WIP feeds
- [x] Editorial redesign (Aug 2026, since replaced) — removed template DNA (terminal,
      glassmorphism, glitch/scanlines, Discord/Spotify widgets)
- [x] Back-to-top, scroll progress, easter egg
- [x] Print-optimized resume (`/introduction?print=true` + `@media print`)
- [x] Reduced-motion support, skip link, focus-managed mobile menu
- [x] CI (typecheck → lint → test → build) on every push/PR
- [x] Unit/component tests for lib + components
- [x] Docs checked against the code (December 2026)

---

## 🔴 High Value (short term)

1. **Case-study content for Muanjai** — ✅ `/case-study/muanjai` (EN+TH,
    JA/ZH fall back to EN via `pickTranslation`): RAG-on-Thai-LLM work,
    PromptPay verification, webhook hardening, 240+ tests. Linked from
    home highlights, command palette, and sitemap.
2. **Recruiter-facing project numbers** — ✅ status pills on home +
    `/projects` cards; concrete Muanjai metrics (240+ tests, 30s SLA,
    idempotency, 24/7 reminders) on the case-study page.
3. **Vercel Speed Insights** — ✅ installed (`@vercel/speed-insights/next` in
   `app/layout.tsx`) to collect real-user Core Web Vitals alongside Analytics.
4. **Lighthouse CI** — ✅ `treosh/lighthouse-ci-action` in CI with
   score assertions (perf ≥0.80, a11y ≥0.9, BP ≥0.9, SEO ≥0.9) across 4
   routes; resource budgets in `config/budgets.json` (scripts ≤800KiB).
5. **Bundle analysis** — ✅ measured via `.next/diagnostics/route-bundle-stats.json`;
   the redesign removed the terminal widget (~90KB); the command palette
   is back as a lazy-mounted dynamic import (`components/header.tsx:14`); see
   `docs/performance.md`.

---

## 🟡 Medium (when time allows)

6. **Playwright E2E** — ✅ `playwright.config.ts` + `e2e/` smoke specs
    (language toggle, project filters/search, print flow, blog RSS +
    JSON-LD) and axe scans on 5 routes; separate `e2e` CI job with
    trace artifacts on failure.
7. **Accessibility sweep** — ✅ axe-core clean on `/`, `/projects`,
    `/introduction`, `/blog`, `/case-study/muanjai`. Fixed: icon-only
    project links got `aria-label`s, two sub-contrast opacities
    (`muted/70`, `primary/80`) raised to full. Contact + newsletter
    feedback already had `role=status/alert` + `aria-invalid`;
    interactive targets already ≥44px.
8. **Search indexing** — ✅ verified: feed URLs match EN canonicals,
    per-post JSON-LD `resolvedPageUrl` matches canonical, robots
    allows `/` and points at sitemap. Fixed dead `/rss.xml` link in
    the blog sidebar (route is `/feed.xml`).

---

## 🟢 Low / Experimental

9. **Blog scaling** — if posts exceed ~30–50, move bundled content to MDX or
   make Notion the single source of truth.
10. **CMS/DB** — add only for comments, auth, or an admin dashboard (none
    needed today).
11. **More WOW** — 3D/canvas hero effects, embedded project demos, or a
    "wall of experiments" grid.
12. **i18n depth** — ✅ EN/TH/JA/ZH live (`constants/languages.ts`,
    `constants/cv-data.ts` maps + per-component copy objects); adding a fifth
    language means extending the same maps.

---

## Progress Tracker

| Area | Status |
| --- | --- |
| Performance baseline | ✅ done |
| Accessibility baseline | ✅ done (sweep open) |
| SEO baseline | ✅ done |
| Testing | unit ✅ / E2E ✅ |
| Docs | ✅ updated Dec 2026 |
| Content (case studies) | ✅ done (`/case-study/muanjai`) |
| Analytics | page views ✅ / speed ✅ |
| Lighthouse CI + budgets | ✅ done |
| Bundle analysis + lazy palette | ✅ done |
| Phase C hygiene (Sep 2026) | ✅ safe dep bumps (Next 16.3.5, lucide 1.45), `**` image fallback removed after host inventory, report-only CSP (zero violations in E2E), security-header specs |
| Realtime freshness | ✅ project lists and contribution calendar refresh every 60s and show a live pill |
| Oct 2026 upgrade round | ✅ Next 16.3.8 + lucide 1.51 + html2canvas-pro 2.5.0; home below-fold sections code-split via `next/dynamic` (ssr:true, same SSR HTML) after LH perf gate tripped at 0.82 — lab mobile sim 0.80→0.86+ (LCP 4.4s→~3.4s); unit coverage for `fuzzy`/`blog-data`/`github-urls` (51→75 tests), E2E 18/18 green incl. CSP zero-violations; majors deferred (eslint 10, analytics 2.0, TS 7, vitest 5) |

**Recommended next phase**: repeat the Lighthouse audit on the current design
(`docs/performance.md`).
