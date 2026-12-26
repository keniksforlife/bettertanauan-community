# BetterTanauan

An independent English and Filipino resident guide for **Tanauan, Leyte, Philippines**. This is a community project. It cannot receive applications, collect payments, dispatch help or speak for the municipality. In an emergency, call 911.

The editable site includes 54 barangay profiles, 48 school listings, 17 service guides, local parish and chapel references, dated notices and a bilingual town profile. Contributors can improve the answer a resident sees, check its sources and test both languages without an account or a database. The live service may run a different revision.

## Run from source

Use Node.js 24.24.0 and npm on Linux. The browser suite needs Chromium and the Poppler utility `pdftotext`. On Ubuntu, install `poppler-utils` first. Run these commands in the project root.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:4173/>. Try `/#/barangay/0803748046`, `/?lang=fil#/local/schools`, `/about-tanauan/` and `/about-tanauan/fil/`. The town pages, 54 barangay summaries and 17 service guides have standalone English and Filipino pages that work without JavaScript. Try `/barangays/san-roque/`, `/services/birth/`, and `/fil/services/birth/`. The existing interactive hash links remain supported. The home page includes an offline fallback. Each barangay links to the official DILG directory. No local copy of the barangay roster is required or downloaded in the background. External sources need internet access. Keep the entire output directory together.

`npm run dev` starts Vite for editing the app shell. Use the compiled server above for generated town pages, fallback and final styles. The production build is static. The suggestion tool saves a draft on the resident’s device and does not send it to a server. To submit a public correction, residents can manually open the GitHub issue form. Never include private information or paste identifying details. Forks should update the issue destination and canonical origin before publishing.

## Run the checks

Use a Chromium binary compatible with the locked Playwright version. On a clean Ubuntu runner install the browser and operating system dependencies once.

```sh
./node_modules/.bin/playwright-core install --with-deps chromium
export CHROMIUM_PATH="$(node --input-type=module -e 'import {chromium} from "playwright-core"; console.log(chromium.executablePath())')"
npm run lint
npm test
npm run test:print
```

An installed Chromium can also be selected with `CHROMIUM_PATH`. Set `WEBKIT_PATH` to a compatible Playwright WebKit launcher to run the optional WebKit check. Inspect skipped tests and record any limits. Print samples and screenshots stay in ignored `test-results/`. Check a physical phone before relying on desktop emulation for touch or device-specific behavior.

| Command                | Result                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm run evidence`     | Validates local evidence and cross-checks the PSA import                                                |
| `npm run build`        | Generates interactive and bilingual resident pages in `dist/` with noindex for review                   |
| `npm run build:live`   | Rebuilds and creates `dist-live/` with production canonical URLs, headers, 404 page, robots and sitemap |
| `npm run build:sample` | Creates only the fictional demo in `dist-sample/`                                                       |
| `npm test`             | Builds the production candidate and sample, then runs unit, route, accessibility and browser checks     |

See the [SEO and resident page guide](docs/SEO.md) for canonical URLs, sitemap validation and future indexing checks.

No command above publishes files. Noindex is a crawler preference. Keep unreleased previews behind access controls.

## Where to edit

| Location                                                                                              | What it controls                                                                 |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `data/guide.json`, `data/community.json`                                                              | Services, offices, sources, dates, municipal scope and 54 barangays              |
| `data/places.json`, `data/council.json`, `data/census.json`                                           | Household counts, empty role slots, census comparisons and historical joins      |
| `src/App.tsx`, `src/routes.ts`, `src/guide.ts`                                                        | Navigation, language, search aliases and direct links                            |
| `src/local.ts`, `src/chapels.ts`, `src/LocalGuide.jsx`, `src/ChapelGuide.jsx`                         | Schools, festivals, parish and chapel records                                    |
| `src/Feature.jsx`, `src/Neighborhood.jsx`, `src/Community.jsx`, `src/Details.jsx`, `src/Officers.jsx` | Profile narratives, service steps, public office details and verification labels |
| `src/Schedule.jsx`, `src/Highlights.jsx`                                                              | Parish notices, Philippine-time boundaries and home highlights                   |
| `town/`, `index.html`, `scripts/fallback.mjs`                                                         | Static profile pages, image sources and the no-JavaScript fallback               |
| `scripts/build.mjs`, `scripts/live.mjs`, `scripts/resident-pages.mjs`                                 | Vite and Preact bundle, static outputs, size limits and live SEO                 |

## Official directory

All 54 profiles link to DILG. The default build needs no roster or credentials. A separate [private review procedure](docs/DIRECTORY.md) describes the optional schema, source checks and the limits on redistribution. Fictional officials appear only in the sample town.

## Participate or adapt

For a correction, see [Contributing](CONTRIBUTING.md) and the [evidence guide](docs/PLAYBOOK.md). For a new municipality, start with [the fictional town](docs/FORK.md). For branch protection, deployment and recovery, read the [release runbook](docs/RELEASE.md). The proposed maintainer and code owner is Kent (@keniksforlife). No other reviewer is designated here.

See [NOTICE.md](NOTICE.md) for the scope of CC0, third-party software, photos and data credits. See [security and privacy](SECURITY.md) before reporting sensitive issues.
