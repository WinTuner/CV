<div align="center">

<a href="https://thanatphong.is-a.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/banner-dark.svg"><img src="docs/images/readme/banner-light.svg" width="880" alt="WinTuner banner: the site's avatar with a blue bird, the WinTuner name and the line I build AI systems and web apps, over snowy pixel hills"></picture></a>

**The personal site and CV of Thanatphong Tarin (WinTuner)**<br>
Co-Founder & CTO of Muanjai, Digital Industry Integration student at Chiang Mai University

<a href="https://thanatphong.is-a.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/visit-dark.svg"><img src="docs/images/readme/visit-light.svg" width="260" alt="Visit thanatphong.is-a.dev"></picture></a>

[![CI](https://github.com/WinTuner/CV/actions/workflows/ci.yml/badge.svg)](https://github.com/WinTuner/CV/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-05060a?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-05060a?logo=react&logoColor=7cc4ff)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-05060a?logo=tailwindcss&logoColor=7cc4ff)](https://tailwindcss.com)
[![MIT License](https://img.shields.io/badge/License-MIT-05060a)](LICENSE)

[Features](#features) · [Getting started](#getting-started) · [Pages](#pages) · [Configuration](#configuration) · [Testing](#testing) · [Docs](#documentation) · [Credits](#credits)

</div>

An 8-bit winter night: near-black background, snow-blue accents, square
corners and a pixel logo and headline, with a Christmas tree and Santa's
sleigh from November 1 to January 6.

## Features

<table>
<tr>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/languages-dark.svg"><img src="docs/images/readme/languages-light.svg" width="440" alt="Choosing Thai, Japanese and then Chinese from the language menu changes the page text and the address"></picture><br><b>Four languages</b><br>Pick English, Thai, Japanese or Chinese from the header. Each has its own address, such as <code>/th</code>, and first-time visitors start in the language their browser asks for.</td>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/search-dark.svg"><img src="docs/images/readme/search-light.svg" width="440" alt="The search icon opens a list of pages; the arrow keys move to Projects and Enter opens it"></picture><br><b>Site search</b><br>Open it from the search icon or with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>, type to find projects and posts, or use the arrow keys and <kbd>Enter</kbd> to jump to a page.</td>
</tr>
<tr>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/projects-dark.svg"><img src="docs/images/readme/projects-light.svg" width="440" alt="Typing lab in the project search changes the list from 26 projects to 4"></picture><br><b>Projects from GitHub</b><br>Repositories load from the GitHub API, with search, filters and sorting. Forks only appear if they hold my own work. A bundled list takes over when the API is down.</td>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/contributions-dark.svg"><img src="docs/images/readme/contributions-light.svg" width="440" alt="Pointing at a day in the contribution calendar shows its date and number of contributions"></picture><br><b>Contribution calendar</b><br>A year of GitHub activity. Point at a day for its count. It needs a <code>GITHUB_TOKEN</code> and stays hidden without one.</td>
</tr>
<tr>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/resume-dark.svg"><img src="docs/images/readme/resume-light.svg" width="440" alt="Clicking Print / Save PDF brings up a black and white print version of the resume"></picture><br><b>Printable resume</b><br>The CV has its own print layout. Adding <code>?print=true</code> to the address opens the print dialog straight away.</td>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/secret-dark.svg"><img src="docs/images/readme/secret-light.svg" width="440" alt="Entering the Konami code fills the screen with falling characters and a Party mode message"></picture><br><b>One secret</b><br><kbd>↑</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>B</kbd> <kbd>A</kbd></td>
</tr>
</table>

> [!NOTE]
> These are drawings of the site, not recordings. The contribution calendar is
> **sample data**, and the project list is a **sample** copied from the site on
> December 25, 2026. The site itself is dark only; the light versions are
> recolored for reading GitHub in light mode. If your system asks for reduced
> motion, each picture stays still.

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
| `node scripts/generate-site-art.mjs` | Redraw the pixel pictures in `public/art/` |
| `node scripts/generate-readme-art.mjs` | Redraw the images in this README, after `npm run build` |

## Pages

| Route | Description |
| --- | --- |
| `/` | Hero, highlights, selected projects, experience, photos, skills, GitHub activity and contact |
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
| `GITHUB_TOKEN` | Shows the contribution calendar and raises the GitHub API rate limit |
| `NOTION_API_KEY`, `NOTION_DATABASE_ID` | Blog posts from Notion |
| `NEWSLETTER_WEBHOOK_URL` or `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Newsletter sign-ups |
| `CONTACT_WEBHOOK_URL` | Contact form |

The contact and newsletter routes return `501` until they are configured, and
the forms show an error. The full list is in [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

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

## Credits

**Ideas for this README.** Everything here was drawn and written for this
project; no text, images, icons or code were copied from these two.

| Project | What it inspired |
| --- | --- |
| [Argus](https://github.com/Ray-lea/Argus) by Ray-lea | Looping SVG scenes that act out one feature each, laid out two per row, with dark and light versions |
| [SynToolkit](https://github.com/Synergy-Tweaks/SynToolkit) by Synergy-Tweaks | Leading with the project's own artwork, short captions under each picture, and a credits table |

**Ideas and code for the site**

| Project | Used for |
| --- | --- |
| [EinCode](https://eindev.ir) by Ehsan Ghaffar (MIT) | The template this site started from |
| [OpenKodo](https://openkodo.ai) | The idea of a Christmas tree in the corner and a sleigh crossing the page, redrawn here as pixel art |
| [Lucide](https://lucide.dev) (ISC, some icons MIT) | Icons on the site and in the pictures above |
| [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), [IBM Plex](https://github.com/IBM/plex) (SIL OFL 1.1) | Type on the site and in the pictures above |
| [Adafruit GFX Library](https://github.com/adafruit/Adafruit-GFX-Library) (BSD) | Many letter shapes in the social preview images match its 5×7 font |

License texts for the pictures are in
[NOTICE.md](docs/images/readme/NOTICE.md).

## License

[MIT](LICENSE) © 2026 Thanatphong Tarin (WinTuner). Built on the
[EinCode](https://eindev.ir) template by Ehsan Ghaffar.
