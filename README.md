<div align="center">

<a href="https://thanatphong.is-a.dev"><img src="docs/images/readme/hero.svg" width="880" alt="WinTuner: forging digital interfaces and systems, in a snowy pixel landscape"></a>

**The personal site and CV of Thanatphong Tarin (WinTuner)**<br>
Software engineering student at Chiang Mai University, co-founder & CTO of Muanjai

<a href="https://thanatphong.is-a.dev"><img src="docs/images/readme/visit.svg" width="320" alt="Visit thanatphong.is-a.dev"></a>

[![CI](https://github.com/WinTuner/CV/actions/workflows/ci.yml/badge.svg)](https://github.com/WinTuner/CV/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-05060a?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-05060a?logo=react&logoColor=7cc4ff)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-05060a?logo=tailwindcss&logoColor=7cc4ff)](https://tailwindcss.com)
[![MIT License](https://img.shields.io/badge/License-MIT-05060a)](LICENSE)

[Features](#features) · [Getting started](#getting-started) · [Pages](#pages) · [Configuration](#configuration) · [Testing](#testing) · [Docs](#documentation)

</div>

An 8-bit winter night: near-black background, snow-blue accents, square
corners and pixel type, with a Christmas tree and Santa's sleigh from
November 1 to January 6.

## Features

<table>
<tr>
<td width="50%" valign="top"><img src="docs/images/readme/languages.svg" width="440" alt="The language in the URL changes from en to th, ja and zh, and the headline changes with it"><br><b>Four languages</b><br>English, Thai, Japanese and Chinese, each with its own URL prefix. First-time visitors are sent to the language their browser asks for.</td>
<td width="50%" valign="top"><img src="docs/images/readme/palette.svg" width="440" alt="Ctrl K opens a search box; typing resume leaves only the resume page"><br><b>Command palette</b><br><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> jumps to any page, project or post with fuzzy search.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/images/readme/projects.svg" width="440" alt="Typing boot in the project search narrows six projects to three"><br><b>Projects from GitHub</b><br>Repositories load from the GitHub API, with search, filters and sorting. A bundled list takes over when the API is down.</td>
<td width="50%" valign="top"><img src="docs/images/readme/contributions.svg" width="440" alt="A contribution calendar fills in week by week"><br><b>Contribution calendar</b><br>GitHub activity drawn in the site's own colors and refreshed while the page is open.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/images/readme/resume.svg" width="440" alt="Adding print=true to the resume address feeds a printed page out of a printer"><br><b>Printable resume</b><br>The CV has its own print layout. <code>/introduction?print=true</code> opens the print dialog straight away.</td>
<td width="50%" valign="top"><img src="docs/images/readme/konami.svg" width="440" alt="Entering the Konami code starts party mode with falling characters"><br><b>One secret</b><br><kbd>↑</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>B</kbd> <kbd>A</kbd></td>
</tr>
</table>

<sub>These are illustrations, not recordings. They hold still if your system asks for reduced motion.</sub>

Also included:

- **Blog:** Notion posts merged with Medium, bundled posts as a fallback, categories, tags, search and an RSS feed at `/feed.xml`
- **Contact and newsletter forms:** forwarded to a webhook you choose, and rate limited
- **SEO:** sitemap, `robots.txt`, `hreflang` links, Open Graph images and JSON-LD
- **Accessibility:** skip link, reduced-motion support, and axe scans of the main pages in CI
- **Security:** sanitized blog HTML, a report-only Content Security Policy, and webhook URL checks against SSRF

## Getting started

You need **Node.js 22+** and **npm**.

```bash
git clone https://github.com/WinTuner/CV.git
cd CV
npm install
npm run dev
```

Open <http://localhost:3000>. No environment variables are required.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit and component tests |
| `npm run analyze` | Production build with the bundle analyzer |
| `npm run upload:images` | Upload `public/` photos to Cloudinary |
| `node scripts/generate-readme-art.mjs` | Redraw the images in this README |

## Pages

| Route | Description |
| --- | --- |
| `/` | Hero, highlights, skills, experience, projects, GitHub contributions and contact |
| `/introduction` | Resume, with print and PDF export |
| `/projects` | All projects, with search, filters and sorting |
| `/blog` | Posts from Notion and Medium |
| `/case-study/muanjai` | How Muanjai was built |

Every page is served under a language prefix, such as `/th/projects`.

<details>
<summary><b>JSON endpoints</b></summary>
<br>

These serve the site's own widgets:

```bash
curl http://localhost:3000/api/repos          # projects
curl http://localhost:3000/api/contributions  # contribution calendar
curl http://localhost:3000/api/search         # projects and posts for the command palette
```

</details>

<details>
<summary><b>Project layout</b></summary>
<br>

| Folder | Contents |
| --- | --- |
| `app/` | Pages, layouts, API routes, sitemap, robots and RSS feed |
| `components/` | UI, with page-specific parts in `public/` and primitives in `ui/` |
| `lib/` | GitHub, Notion and Medium data fetching, plus hooks and helpers |
| `constants/`, `types/` | CV content, languages and shared types |
| `config/` | Lighthouse CI settings and resource budgets |
| `e2e/` | Playwright tests |
| `scripts/` | Image tooling |
| `docs/` | Detailed documentation |

</details>

## Configuration

Everything is optional. Copy `.env.example` to `.env.local` and fill in what
you need:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_FOLDER` | Serve photos from Cloudinary. The photos are not in git, so set this wherever `public/` lacks them |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credentials for `npm run upload:images` |
| `GITHUB_TOKEN` | Raises the GitHub API rate limit |
| `NOTION_API_KEY`, `NOTION_DATABASE_ID` | Blog posts from Notion |
| `NEWSLETTER_WEBHOOK_URL` or `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Newsletter sign-ups |
| `CONTACT_WEBHOOK_URL` | Contact form |

The contact and newsletter routes return `501` until they are configured, and
the forms say so. The full list is in [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

## Testing

```bash
npx tsc --noEmit      # types
npm run lint          # ESLint
npm test              # unit and component tests
npx playwright test   # end-to-end and accessibility tests
```

Playwright starts the dev server itself. Run `npx playwright install chromium`
once first, or set `E2E_BASE_URL` to test a deployed site.

CI runs all of these on every push and pull request to `main`, plus a
production build and Lighthouse checks.

## Documentation

[Getting started](docs/GETTING-STARTED.md) ·
[Architecture](docs/architecture.md) ·
[Configuration](docs/CONFIGURATION.md) ·
[API](docs/API.md) ·
[Testing](docs/TESTING.md) ·
[Accessibility](docs/accessibility.md) ·
[Performance](docs/performance.md) ·
[Deployment](docs/deployment.md)

## License

[MIT](LICENSE) © 2026 Thanatphong Tarin (WinTuner). Built on the
[EinCode](https://eindev.ir) template by Ehsan Ghaffar.
