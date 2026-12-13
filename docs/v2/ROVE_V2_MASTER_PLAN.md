# ROVE v2 · Release blueprint

Planning snapshot · 13 December 2026 · working tree at 9d9ef5b plus local changes. All recommendations, thresholds, routes beyond the current six pages and task IDs are proposals. No application change is authorized by this plan.

## Executive decision

Keep the Next.js App Router site and its four live tools. Turn the existing image list into a typed catalog of 19 tools across five categories. Keep discoverable text in pre-rendered HTML. Open local workspaces only for the requested task and load expensive processing code only when needed. Grow one complete workflow at a time. Start with an executable baseline and a separate framework security update, then migrate one existing converter before introducing new formats.

**Free. Fast. Private.** A visitor can find a tool without signing in, understand its limits before selecting a file, correct mistakes and retrieve a useful result without sending the input to ROVE. No file service, account, database, paid API, ad scripts or mandatory telemetry. “Local” refers to processing. The browser still requests pages, scripts, fonts and workers. Some first uses require a connection. No guarantee of offline operation, anonymity, document sanitization or official photo acceptance.

## Reading order

1. [Technical architecture](ROVE_V2_TECHNICAL_ARCHITECTURE.md) defines boundaries, dependency evidence, resource limits and data handling.
2. [Feature specifications](ROVE_V2_FEATURE_SPECIFICATIONS.md) define behaviors, algorithms, accessible controls and per-tool acceptance cases.
3. [SEO strategy](ROVE_V2_SEO_STRATEGY.md) owns slugs, intent, links, launch content, measurement and future revenue constraints.
4. [Implementation backlog](ROVE_V2_IMPLEMENTATION_BACKLOG.md) owns task IDs, dependencies and commit boundaries. Start with F01.
5. [Test and release plan](ROVE_V2_TEST_AND_RELEASE_PLAN.md) defines the release gates for every increment.

## Repository assessment

| Area | Evidence from the checked-out tree | Implication |
|---|---|---|
| Runtime | Root package.json and package-lock.json pin Next 16.2.9, React and react-dom 19.2.4. Strict TypeScript 5.9.3, ES2017 target, DOM and esnext libs, bundler resolution, @/* maps to the root in tsconfig.json. Next declares Node >=20.9.0. | Preserve root layout and alias. Pin an actively supported Node 24 line in CI after checking selected build tooling. |
| Routes | app/layout.tsx wraps app/page.tsx, app/tools/page.tsx and app/tools/[tool]/page.tsx. The last awaits params, checks Object.hasOwn through isImageToolId, calls notFound, generates static params and metadata and keys ImageConverter by slug. No API routes, server actions for files, proxy, auth, database or src directory found. | Retain all six public URLs and the unknown-slug response. Static generation is compatible with local interaction. No need to convert the site to a client-only application. |
| Product | [Vision](../vision.md), [roadmap](../roadmap.md) and [decisions](../decisions.md) supersede the retired visualizer ideas. PDF to PNG is a possible later idea. This brief requests PDF to JPG. | Preserve the company homepage and /#about anchor. Keep PDF to PNG outside the 19. Record the expansion in those documents when approved for implementation. |
| Visual baseline | Local changes include app/rove.css, components/art.tsx, components/compare.tsx, public/flight.svg, components/layout/theme.tsx and components/tools/grid.tsx. app/globals.css maps Tailwind 4.3.1 variables, shadcn and tw-animate-css. rove.css adds shared variables, indigo actions, rounded tiles, responsive grids and reduced motion. | Capture the working tree including untracked assets before refactoring. Scoped tool styles should avoid the broad h1/p selectors and duplicate .dark tokens competing across stylesheets. Extend existing tokens. |
| Shell and UI | components/layout/navbar.tsx and footer.tsx share Brand. app/layout.tsx loads Geist, Geist Mono and Instrument Serif via next/font and applies rove-theme before paint. Theme reads matchMedia and localStorage, persists only the preference, follows system changes. components/ui/button.tsx wraps Base UI with CVA and lib/utils.ts cn (clsx + tailwind-merge). Most actions use .action directly. Lucide supplies icons. | Keep the layout, native controls, light/dark/system, keyboard states, logo and artwork. Consolidate action styles when extracting a repeated control. Check initial theme when storage fails and under CSP. |
| Catalog | lib/image-tools.ts maps four literal keys to title, description, input and output. components/tools/grid.tsx has a separate icon map and excludes only the current tool. app/page.tsx and the directory render the entire list. | An unbounded grid would put 99 unrelated links on a tool page. Use curated IDs, category indexes and small static projections. |
| Processing | components/tools/image-converter.tsx is a client form with choose/drop, busy fieldset, options, status/alert, local object URLs and a download attribute. lib/convert-image.ts validates 20 × 1024² bytes and a short PNG/JPEG signature, decodes via createImageBitmap, checks 24 MP, draws to canvas and checks output MIME. JPEG rename preserves bytes. PNG flattening defaults to white at JPEG quality .92. SVG lazily loads imagetracerjs 1.2.6 with types/imagetracerjs.d.ts, longest edge 512, 4/8/16 colors, pathomit 0. | Reuse algorithms and behavior. Inspect dimensions before decoding or showing the original. Current preview precedes pixel check, submit repeats validation, source URLs are duplicated, tracing is synchronous after import. A late choose promise can allocate an orphan URL. Make cleanup and stale job handling explicit. |
| Accessibility | Labels, native picker, role=status and role=alert, pressed theme buttons, focus styles and a range comparison exist. Current comparison is specific to flight.svg. No automated evidence of WCAG compliance. | Keep alternatives to drop, add focus restoration when the picker disappears, announce progress, test small controls and long filenames. Bound continuous hero motion or offer pause. Reuse the comparison interaction only where geometry matches. |
| SEO | Root metadata uses title, description and authors. Directory and tool pages have titles and descriptions. app/favicon.ico exists. No canonical origin, OG configuration, sitemap, robots, structured data or category pages found. | Add metadata from the same published set as routing. Check the favicon and share artwork for brand consistency. |
| Build and testing | package scripts dev/build/start/lint. eslint.config.mjs, .prettierrc and postcss.config.mjs configure ESLint 9, Prettier and Tailwind. README mentions tsc --noEmit and font fetching. next.config.ts is effectively empty. No checked-in CI, host config, test suites or direct test runners found. | Previous interactive checks are useful context but cannot protect migration. Reproduce from a clean captured baseline with font access. Host, CDN, CI and production domain remain unconfirmed. |
| Legacy | hooks/use-mounted.ts, types/index.ts article/visualizer types, content/README.md, styles/README.md and public starter SVGs reflect earlier plans. framer-motion is declared but the current hero uses CSS. | Avoid importing these into a new framework. Confirm references before any separately scoped cleanup. |

**Release risk today.** The npm advisory query matched critical ranges for the installed framework. See [dependency review](ROVE_V2_TECHNICAL_ARCHITECTURE.md#dependency-review). Exposure depends on host and enabled paths. Prioritize an isolated patch before expanding parsers. No evidence here establishes an exploited production system.

## Product scope and delivery

| Increment | User outcome and dependency | Exit decision |
|---|---|---|
| M0 · foundation | Freeze four workflows, patch runtime, introduce the registry, shared file lifecycle, directory, SEO and guardrails. | Identical legacy output contracts and URLs, working privacy and theme checks, measured bundle baseline. |
| M1 · images | Resizer and WebP establish export controls. Compressor adds byte targeting and batch. Cropper feeds later print work. Reuse tracing for JPG. Gate SVG input independently. | Six new tools, ten total. An unsafe SVG reader remains unpublished without blocking other images. |
| M2 · PDF | Select writer and renderer independently. Image to PDF establishes layout. Merge and split share ordered page copying. PDF to JPG reuses selection, JPEG and ZIP. | Four additions, fourteen total. Reject unsupported documents before producing partial copies. |
| M3 · specialized | Metadata removal builds on inspection and orientation. Passport sheets require crop, raster export and PDF layout. | Two additions, sixteen total. Verify removal claims and physical measurements independently. |
| M4 · other categories | QR, JSON and word count use the tool shell with independent editors. Begin after M0 in parallel where useful. | Nineteen tools, including twelve image tools, four PDF tools, one each in developer, text and general. Image to PDF belongs to PDF. |
| M5 · readiness | Recheck performance, accessibility, input handling, privacy, content, deployment and rollback at catalog scale. | Release only approved entries. The full milestone requires all nineteen passing. |

Counts assume sequential publication. The backlog permits earlier independent releases. Work on PDF worker compatibility and SVG safety can start during M1. The person integrating the registry owns route collisions and link validation. Feature work belongs in separate modules and test fixtures.

## Trade-offs and scope control

- Favor privacy, correctness and maintainability in that order. When local operation fails, lower a documented limit, offer smaller inputs or disable the feature. Never silently substitute remote processing.
- Share the file queue, validators, encoders, layout math and result lifecycle. Give crop, QR and text their own interaction models. Add abstractions at a second real use, except for safety contracts.
- One WebP workspace covers four directions. One compressor covers size presets. Preserve dedicated legacy pages with distinct defaults. Search and five category filters replace long navigation menus.
- Scope estimates are relative engineering risk. Word count and format reuse are S–M. Interactive crop, print, JSON, QR and batch compression are M–L. PDF parsing/rendering, lossless metadata removal and safe SVG ingestion are XL. No time, ranking or revenue estimates are implied.
- If capacity is constrained, defer optional tree view, arbitrary rotation, PDF thumbnail enhancements and extra print layouts before weakening file safety, accessibility or correctness.

## Go/no-go and decisions still needed

Require the [release checklist](ROVE_V2_TEST_AND_RELEASE_PLAN.md), privacy network tests, usable keyboard paths, reviewed dependency notices, valid outputs in independent readers and a tested rollback for each promoted group. If gates fail, leave entries out of all public surfaces. Keep the pre-existing utilities independently deployable.

Resolve before public indexing: canonical HTTPS host, hosting/header controls and an owner for Search Console. Resolve before public policy copy: operator identity, contact channel, hosting log behavior and target jurisdictions. Resolve via tests: mobile limits, patched framework compatibility, renderer asset requirements and supported static document subset. Generic print dimensions are assumed. No government-specific presets, ad integration, visitor identifiers or tracking endpoint are in scope.

At implementation time update docs/decisions.md, docs/roadmap.md, docs/vision.md and the affected design guidance as decisions land. This planning pass changes only the six documents here.
