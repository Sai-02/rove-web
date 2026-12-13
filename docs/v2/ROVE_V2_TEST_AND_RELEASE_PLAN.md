# ROVE v2 · Verification and release

[Master plan](ROVE_V2_MASTER_PLAN.md) · [Per-tool cases](ROVE_V2_FEATURE_SPECIFICATIONS.md) · [Architecture](ROVE_V2_TECHNICAL_ARCHITECTURE.md) · [Task IDs](ROVE_V2_IMPLEMENTATION_BACKLOG.md)

## Local verification on 2026-12-13

Windows, Node 24.18.0, production build on loopback, synthetic fixtures.

- Build, TypeScript, lint and npm audit passed. Static inventory checked 24 content pages with initial script tags totaling 178–185 KiB gzip per page.
- Playwright passed 28 tests each on Chrome, WebKit and Firefox. Firefox WebP coverage uses a ZIP download and extracted signature verification. Direct WebP downloads remain unverified there. The suite checks for nonlocal requests, non-GET requests and a canary in HTTP URLs during the tool workflows.
- Chrome axe scan at 360 × 740 in light and dark modes found no violations on home, directory, compressor, QR, JSON, word count, PDF category and privacy pages. This sampled the initial states only.
- Chrome spot check using separate contexts, unique same-origin JS request paths and gzip of the served code. Additional scripts after input measured approximately 5 KiB for compression, 61 KiB for metadata removal, 9 KiB for QR, 177 KiB for image to PDF, 511 KiB for PDF to JPG and 688 KiB for merge including rendering and writing. These are sample sizes, not total network traffic.
- Pending release evidence includes physical devices, manual accessibility, parser stress cases, full performance profiling, license review, production configuration and rollback rehearsal.

## Evidence and ownership

This is a proposed test program. No dependencies were installed, production systems changed or new utilities tested during planning. The repository contains no committed test harness. Earlier development checks of the four converters do not replace CI. The implementation owner attaches sanitized results keyed to commit, lockfile, Node/browser versions, OS/device, viewport, build configuration and enabled IDs. The release owner independently verifies downloaded outputs and rollback.

### F01 first run

1. Preserve tracked edits and untracked files together, including the redesign, theme, privacy copy, grid and flight artwork. Review what is intended for the baseline with the owner. Use an isolated implementation checkout containing that exact tree. Do not run a destructive dependency refresh in a shared workspace.
2. In implementation CI restore the locked dependencies, run npm run lint, local tsc --noEmit, npm run build and npm run start on loopback. Supply approved font access during build, confirm self-hosted assets at runtime. Capture current static route inventory, screenshots, response headers, scripts and failure cases. Separate dev HMR traffic from production evidence.
3. Proposed dev tools after compatibility and license review: Vitest for pure helpers, React Testing Library plus user-event for controls, Playwright for real browser pipelines, axe-core for automated checks. Add test:unit, test:components, test:integration, test:e2e and test:budgets scripts. Use a browser for canvas, worker, clipboard and object URL truth. Do not depend on jsdom codecs. Keep fixtures small and synthetic. CI has no access to real personal files.
4. Gate every change on lint, types, unit/component suites and a production build. Run affected browser paths plus B01–B04 on PRs. Run the complete enabled matrix, device checks, local-network assertions and budget reports before promotion and after dependency updates. Mark any baseline failure explicitly and assign an owner. Block new regressions.

## Test matrix

| Layer | Cases | Evidence required |
|---|---|---|
| Unit | Header and chunk bounds, file limits ±1 byte/pixel, names and duplicate suffixes, byte search, scale math, EXIF transforms, range parser, PDF points, CRC, QR escaping, JSON token preservation and locale counting. | Deterministic table and seeded property tests. Reproduce failures using the seed. Include all branches that reject unsafe input. |
| Component | Keyboard choose/drop, reselect identical file, long Unicode names, add/remove/move, format-dependent options, retry, invalid edits, stale results, cancellation, announcements, theme changes and no storage. | Assert focus and accessible name/description, state transitions and no obsolete link. Simulate late callbacks after unmount. |
| Integration | Browser decode → edit → export → independent read. Real module worker and production asset URLs. Out-of-order tasks, termination mid-page, bad MIME fallback, missing local chunks, clipboard denial, URL creation and cleanup. | Assert decoded geometry/content, output magic, declared MIME and safe suffix. Capture peak live resource counts, terminal states and retry success. |
| Browser journey | Home → directory → category/search → tool → example → output → save → reset → related tool. Direct deep link, refresh, back navigation and unknown/draft slug. | Test both file picker and drop, all routes reachable, browser save event and independent file reopen. Do not conflate a clicked anchor with a successful save. |
| Negative | Empty, oversize, truncated, mismatched MIME, animated, uncommon ratios, malformed numbers, encrypted and corrupt documents, unavailable worker, unsupported WebP, blocked storage and failed download. | No unexpected request, unhandled rejection, stale preview, stuck disabled controls or false success. Preserve valid results on save failure. |
| Accessibility | WCAG 2.2 AA baseline, manual and automated checks below. | No unresolved applicable A/AA failures. Attach manual results alongside automated reports. |
| SEO | Built HTTP responses and HTML with JS absent. Test every published path, hub, alias, draft, metadata endpoint and error route. | Canonical/index inventory matches [strategy](ROVE_V2_SEO_STRATEGY.md). No duplicate primary headings, titles, descriptions or broken links. |
| Scale | 100 synthetic definitions, 10 repeated jobs, cancel/restart, route changes under load, maximum supported input and one over. | No linear growth in retained workers or URLs. Guardrails trigger before over-budget allocations. |

### Fixtures and per-feature sign-off

Generate fixtures from authored geometry and strings with provenance, reproducible commands and checksum manifest. Prefer procedural graphics, artificial GPS values, example.invalid URLs, dummy credentials, test PDFs with numbered colored pages and no real identity data. Keep large cases generated at runtime. Include only permissively licensed samples with attribution. Expected values must come from independent calculations/readers, never the same implementation alone.

| ID | Minimum successful assertion | Failure or boundary |
|---|---|---|
| B01 | White and colored transparency matte, opaque output JPEG | Non-PNG, animated PNG and damaged header |
| B02 | PNG orientation and dimensions for JPEG/JPG | Empty or malformed scan, 24 MP boundary |
| B03 | Identical SHA-256 and changed extension, retained metadata warning | Multi-dot, absent extension and conflicting content |
| B04 | Editable SVG paths and viewBox, 4/8/16 settings and 512 edge | Blank, noisy, cancel and timeout |
| I01 | Pixel, percent, lock, unlock, EXIF 1–8, presets | Zero, non-finite, extreme sliver or oversized export |
| I02 | All four WebP directions and alpha behavior | Animated WebP, missing decode or MIME fallback |
| I03 | 20/50/100/200/500 KB, custom units, all passing outputs ≤ target, ZIP names | Encoder plateaus, impossible limit, partial failure and cancel |
| I04 | Touch and keyboard rectangles agree within one source pixel, all ratios and rotations | Bounds after rotate, minimum crop, reset |
| I05 | Pixel dimensions for each scale, checker alpha and flat matte | Rejected XML suite, no requests or live markup |
| I06 | Two-tone and color paths verified independently | JPEG noise, output limit, abort |
| P01 | Reopen ordered PDF, page count, margin and size ±1 pt | Impossible margins, invalid middle row |
| P02 | A/B reorder with preserved page size and rotation | Signature, encryption, actions, corrupt or oversized documents |
| P03 | Counts and names for extract, groups, individual and archive | Overlap, reversed, out-of-range, too many outputs |
| P04 | Letter at 150 DPI = 1275×1650, choose pages and verify JPEG | Worker unavailable, over-budget viewport, cancel and page failure |
| S01 | Independent metadata read before/after, compressed payload hash equality on lossless path | Malformed lengths, ambiguous profiles, orientation needing consent |
| S02 | PDF geometry ±1 pt, PNG density ±1 pixel/meter, print at actual size with ruler ±1 mm | Unsupported backgrounds, zero fit, pagination, low-resolution warning |
| G01 | Independent scan of PNG and SVG for all payload classes, colors and correction levels | Insufficient capacity, unsafe URL scheme, secret clearing |
| D01 | Format/minify round trip with duplicates, exact numbers, escaped and Unicode strings | Invalid syntax location, UTF-8, nesting, token limits, malicious text |
| T01 | Known paragraphs, emoji, combining characters, whitespace, CJK, RTL and IME | Empty, fallback, unsupported clipboard, stale revision and size cap |

## Compatibility and accessibility

- Desktop: current and previous major Chrome, Edge, Firefox and Safari at release. Automate Chromium, Firefox and WebKit on CI. Test actual Safari on macOS and iOS, since WebKit automation does not fully simulate iPhone downloads or memory behavior. Include Windows keyboard and file naming checks.
- Mobile: real 4 GB or lower Android Chrome and an older supported iPhone plus a current iPhone. Test portrait/landscape, touch-only, keyboard open, background/resume, share/save, limited memory and a slow connection. Record exact versions. Exercise 320, 360, 390, 768, 1024 and 1440 CSS px widths. Test dark, light, OS preference changes, forced colors, reduced motion, 200% text and 400% zoom. No page-wide horizontal scroll. Constrain necessary code/canvas scrolling to labeled regions.
- Keyboard-only from nav to saved result and reset. Focus must remain visible, unobscured and recoverable on removal and errors. Test move controls, crop numeric alternatives, slider steps, disclosure, editable units and copy feedback. Prefer 44 px tap targets and meet the applicable 24 CSS px minimum or spacing exceptions. Check contrast at least 4.5:1 for normal text, 3:1 for large text and applicable UI boundaries. Avoid color-only instructions. Provide pause or stop decorative drift after a short entrance. Respect reduced motion.
- Test NVDA with Firefox and VoiceOver with Safari. Ensure live announcements are short, focus lands on the first actionable error, QR secrets never enter descriptions, status is intelligible without seeing thumbnails and validation messages are associated. Review against [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Disable capabilities one by one: workers, canvas encoding, WebP, clipboard, Intl.Segmenter, storage, SVG rasterization and PDF worker assets. Offer tested local fallbacks or a reason and available alternative. No-JS pages retain useful copy and links. Decline server fallback.

## Security and privacy gates

- Run the production site on an isolated test origin with synthetic canaries in file bytes, filenames, EXIF, JSON, Wi-Fi, QR URLs and text. Capture requests from frames, workers, beacon, WebSocket and resource loads including redirects. Allow only known first-party GET/HEAD static paths, expected page navigation and browser-local Blob reads. Verify no input-derived URL, headers, bodies, logs, prefetch, error message or analytics fields. Deny external traffic. Repeat offline after loading required chunks. An unavailable lazy module gets an honest retry message.
- Verify storage before/after run, navigation, reset and reload. Only the allowed theme preference should be written by ROVE. Check cookies, session storage, IndexedDB, caches, query strings and history. Check report artifacts for secrets and suppress sensitive screenshots or traces. Verify cleanup on stale async completion and Strict Mode.
- SVG: bounded synthetic DTD, entity, href, CSS, event, nested SVG, unsupported namespaces, huge transforms and path complexity cases must reject without fetching. Validate generated markup independently. Raster: malformed length, enormous declared pixels, invalid EXIF offsets, APNG and WebP animation. PDF: invalid xref, password, huge page boxes, excessive objects, compressed references, cyclic graphs and attachments. Use bounded fixtures and fail-fast test timers in isolated processes. Never launch untrusted content in a live DOM.
- Test CSP in staging then enforcement with exact production HTML, static chunk hashes, pre-paint theme, same-origin workers and PDF assets. Confirm package integrity, transitive review, notices, approved header configuration and high/critical advisory disposition. No unassessed high or critical issue at promotion.

## Performance gates

Existing local .next/server/app HTML artifact sampled during planning, build freshness unknown. Summing gzip of unique external script src files gave 190,424 bytes for /, 189,801 for /tools and 192,954 for /tools/png-to-svg. This excludes inline script, late chunks, CSS and network overhead. Recapture at F01 and after patching. Proposed budgets below are goals, not results.

| Metric | Initial gate | Measurement |
|---|---|---|
| Field experience | LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75 by device class when enough data exists | [Web Vitals](https://web.dev/articles/vitals), public CrUX or Search Console. Record unavailable data honestly. |
| Lab loading | Median LCP ≤2.5 s, CLS ≤0.1 and total blocking time ≤200 ms | Five cold production runs per route family on fixed mobile profile, 4× CPU slowdown, 1.6 Mbps down and 150 ms RTT. Treat blocking time as a lab signal only. |
| Initial JS | Gzip ≤210 KiB home/directory and ≤240 KiB tool before activation, including imported initial UI chunks | Build manifest plus cold browser request trace through idle without interaction. Investigate >10% regression per route. No heavy engines on home, catalog or unrelated tools. |
| Incremental lazy code | Per activation ≤100 KiB gzip for non-PDF helper family, ≤400 KiB PDF writer, ≤1.5 MiB PDF renderer with worker JS | Measure worker and JS requests. List optional font/codec assets separately and cap additional requests at 3 MiB per sample. If exceeded, trim or obtain a recorded exception before publication. |
| Interaction | Filter 100 tools in <100 ms, progress acknowledgment <200 ms, cancel visible <250 ms, stop worker within 1 s | Measure p95 over 20 trials on reference devices. No processing-attributable main thread task >100 ms on normal 4 MP image, 10-page text PDF and 100 KiB text fixtures. |
| Resource use | Respect architecture limits. Zero owned URLs, workers, pending tasks and canvases after reset. Retained JS heap after ten cycles within 10% or 5 MiB of warm idle, whichever is larger | Instrument resources, use repeatable GC-assisted snapshots in test Chromium only. Check browser process/GPU memory separately on devices. No crash or reload at supported limits. |

If devices exceed limits, reduce concurrency, shrink preview surfaces or lower the published limit for that capability. Document any changed legacy support before release. Keep a slow-device retry example. No hidden retries to external services.

## Deployment, rollback and definition of done

1. Confirm owner, host, supported Node, canonical origin, response header control, asset paths and privacy disclosures. Review diffs including generated metadata. Pin lockfile and release commit. Record hashes, enabled ID list, build environment, dependency notices and rollback target. Never use a known vulnerable build as fallback.
2. Stage the immutable production artifact privately with indexing disabled. Run clean checks, all applicable cases, crawl, CSP, local-only trace, keyboard and device gates. Test copy, save and actual file reopening in independent viewers. Confirm asset availability after refresh and code splitting on direct routes.
3. Rehearse recovery in staging. Disable a failing new ID at build time and regenerate pages, directory, related links, sitemap and metadata together. If necessary switch the whole deployment to a prior verified patched artifact. Preserve previous immutable chunks and version-matched PDF workers for open tabs. Invalidate stale HTML and metadata caches. Smoke-test the legacy four and confirm affected entries disappeared. No data migrations required.
4. With separate operational authorization promote a small cohort or one tool wave atomically. Verify public robots and canonical origin, homepage, 404, tool routes, actual worker MIME, privacy headers and sample downloads. Submit sitemap when ownership is verified. Observe aggregate availability and errors without inspecting user data.
5. Roll back immediately on any content egress, active content execution, wrong or silently incomplete output, worker version mismatch, repeated device crashes or broken legacy flow. Halt further waves on budget/accessibility regression. Preserve sanitized diagnostics, assign incident owner, patch, rerun affected gates and communicate material privacy incidents through the operator.
6. Done requires passing contracts for every enabled ID, reviewed content and licenses, no unresolved safety or release blockers, accessible controls, resource evidence, verified recovery and current documentation. Mark a partial cohort honestly. Full v2 requires all 19 IDs in the production-ready manifest.
