# ROVE v2 · Implementation backlog

[Master](ROVE_V2_MASTER_PLAN.md) · [Contracts](ROVE_V2_FEATURE_SPECIFICATIONS.md) · [Architecture](ROVE_V2_TECHNICAL_ARCHITECTURE.md) · [SEO](ROVE_V2_SEO_STRATEGY.md) · [Release gates](ROVE_V2_TEST_AND_RELEASE_PLAN.md)

Start with F01. **P0** blocks its dependent work or public promotion. **P1** is committed functionality for a complete v2, independently releasable when proven. S/M/L/XL follow the [feature definitions](ROVE_V2_FEATURE_SPECIFICATIONS.md). Dependencies refer to completed prerequisites. F01 covers B01–B04, which are contracts rather than additional build tickets.

Every feature item includes the same integration steps. Read its matching feature ID including error, privacy and accessibility requirements. Add a category definition and authored copy under lib/tools/, a named icon in components/tools/grid.tsx and a literal module loader in components/tools/workspace.tsx. Wire through the shared page. Keep unpublished until acceptance. Add tests/unit/<slug>.test.ts or equivalent for its engine and run the named browser spec. Review each dependency against the architecture, include lock and notice changes only if adopted. A bullet separator in the commit line indicates a separate green commit. Preserve the previous four tools throughout.

## Parallel work and integration

- After F02 run F03 and F04 independently. F08 can follow F03 while F05 lands. F06 joins both sides, F07 owns batch controls, F09 owns publication and F10 owns production policy.
- F10 opens I01, I06, P00, S00 and T01. S00 records independent decisions per candidate. A failed XML probe blocks only I05. P00 separates generation from copying. Prefer early compatibility spikes before committing to a parser.
- I01 → I02 → I03 is the image export path. I04, I05 and S01 can proceed after their own prerequisites. P01 and P02 can proceed in parallel after their shared gates. F11 owns page selection. P04 can proceed without a PDF writer or copier. S02 joins the crop and PDF layout paths. Independent G01 and D01 editors can ship early.
- Designate one integrator for package locks, registry, dispatch table, shared CSS and release flags. Land narrow registration diffs after feature-local tests. Do not let independent branches overwrite shared files. Use feature-specific workers for JSON and word count. Avoid implementing a generic text runtime.
- R01 and R02 repeat after every proposed wave with the completed feature IDs as additional dependencies. R03 requires both reports for the same build. No public wave skips the gates. M5 repeats them across all 19. Upgrade the four-tool baseline separately if the security patch is ready sooner.

## F01 · Capture the live baseline

P0 · M · **Depends on** —

Inventory tracked and untracked UI together without staging unrelated work. Add reviewed dev-only browser and unit runners, synthetic fixtures and scripts. Capture current metadata, themes, network, download signatures and sizes.

- **Existing anchors.** package.json, package-lock.json, app/, components/, lib/convert-image.ts, docs/decisions.md
- **Create or extend.** tests/e2e/baseline.spec.ts, tests/fixtures/, tests/unit/convert.test.ts, playwright.config.ts
- **Expected result and acceptance.** All six URLs and a missing slug are asserted. B01–B04 pass against the captured tree. Save known defects as explicit cases.
- **Required tests.** Clean install in isolated implementation CI, lint, typecheck, build, browser drag/picker/download and no egress.
- **Commit boundaries.** test: lock four existing converter contracts

## F02 · Patch and pin the runtime

P0 · M · **Depends on** F01

Review critical framework matches and hosting applicability. Select supported fixed versions, review local Next migration guides and align React, ESLint config and Node. Keep source changes limited to compatibility.

- **Existing anchors.** package.json, package-lock.json, next.config.ts, README.md
- **Create or extend.** runtime version file and CI runtime matrix
- **Expected result and acceptance.** No unresolved applicable critical/high runtime advisories. Record version evidence, host assumptions and a verified safe fallback artifact.
- **Required tests.** F01 suite, full lock audit, build/start, theme hydration, static routes, compare transfer sizes.
- **Commit boundaries.** build: patch Next runtime in isolation

## F03 · Index published definitions

P0 · M · **Depends on** F02

Introduce literal definitions and validation. Adapt the four records to the public projection while old conversion dispatch remains keyed by original ID.

- **Existing anchors.** lib/image-tools.ts, components/tools/grid.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** lib/tools/{schema,registry,public,categories}.ts, tests/unit/registry.test.ts
- **Expected result and acceptance.** Exactly four legacy routes published. Unknown, reserved, duplicate, unpublished and self-linked fixtures fail appropriately. No processor in catalog import graph.
- **Required tests.** Registry invariants, route snapshots, synthetic 100-entry projection.
- **Commit boundaries.** refactor: introduce validated public tool index

## F04 · Bound input and job lifetime

P0 · L · **Depends on** F02

Implement preflight for existing raster headers, orientation, animation, resource estimates, normalized errors, generation invalidation and URL disposal. Preserve bytes for rename.

- **Existing anchors.** lib/convert-image.ts, components/tools/image-converter.tsx
- **Create or extend.** lib/files/{limits,inspect,names}.ts, lib/jobs/{protocol,use-job,use-object-url}.ts
- **Expected result and acceptance.** Empty, impossible and oversized images never reach preview. Invalidated jobs cannot commit. Reset returns URL counters to baseline.
- **Required tests.** Fuzz bounded headers, EXIF 1–8, mixed extensions, mock delayed reads and Strict Mode cleanup.
- **Commit boundaries.** feat: guard raster input and local job lifetimes

## F05 · Extract accessible shared controls

P0 · M · **Depends on** F04

Build controlled single picker, information and output views, common numeric, matte and format inputs, cancel/retry/status and privacy variants. Leave flight artwork in place.

- **Existing anchors.** components/tools/image-converter.tsx, components/ui/button.tsx, components/compare.tsx, app/rove.css
- **Create or extend.** components/tools/{file-picker,previews,job-status,controls,downloads,privacy}.tsx
- **Expected result and acceptance.** A harness supports all job states and keyboard reset, no raw input HTML, correct theme colors and focus return.
- **Required tests.** Component tests, accessibility scan, narrow viewport, long filename, disabled and partial state.
- **Commit boundaries.** refactor: extract local processing controls

## F06 · Migrate four working tools

P0 · L · **Depends on** F03 F05

Pilot B01 with the adapter and shared components, then move B02–B04. Split trace into dedicated worker. Widen declarations narrowly. Retire redundant tables only after parity.

- **Existing anchors.** app/tools/[tool]/page.tsx, lib/image-tools.ts, lib/convert-image.ts, components/tools/image-converter.tsx, types/imagetracerjs.d.ts
- **Create or extend.** components/tools/{tool-page,workspace}.tsx, features/image/{convert,raster,trace}.ts, workers/trace.worker.ts
- **Expected result and acceptance.** All four B contracts pass, no stale object URLs or double validation. Legacy routes retain privacy, metadata and theme behavior. Tracer absent from unrelated loads.
- **Required tests.** Golden file checks, worker timeout, route switch during decode, compare old/new dimensions and MIME.
- **Commit boundaries.** refactor: migrate B01 first • refactor: migrate remaining formats and worker tracing

## F07 · Add serial batch and archive primitives

P1 · L · **Depends on** F05

Add bounded file queue with stable row identity, keyboard reorder, duplicate naming, independent results, serial ZIP output and partial retry. Audit fflate before adding it.

- **Existing anchors.** components/tools/image-converter.tsx, package.json
- **Create or extend.** components/tools/file-list.tsx, lib/files/archive.ts, tests/integration/archive.test.ts
- **Expected result and acceptance.** No accidental overwrite, path traversal or silent omission. Canceled work is released. Excess archives retain individual results.
- **Required tests.** Open ZIP independently, mixed validity, reorder/remove, cap and cancel tests.
- **Commit boundaries.** feat: ordered file queue • feat: bounded local archives

## F08 · Scale discovery and navigation

P1 · M · **Depends on** F03

Add keyboard search, filters, eligible category hubs and a four-item featured projection. Bound related links and expose clear reset. Keep anchor navigation.

- **Existing anchors.** app/page.tsx, app/tools/page.tsx, components/tools/grid.tsx, components/layout/navbar.tsx, app/rove.css
- **Create or extend.** components/tools/directory.tsx, app/tools/category/[category]/page.tsx
- **Expected result and acceptance.** All published tools reachable without JS. Empty hubs 404. No search query transmitted or persisted. At 100 entries filter budget holds.
- **Required tests.** Search aliases, combined filters, zero results, 320 px, no-JS crawl, theme and motion checks.
- **Commit boundaries.** feat: browsable catalog and category hubs

## F09 · Ship static discovery infrastructure

P0 · M · **Depends on** F06 F08

Implement origin validation, canonical tags, breadcrumbs, distinct content, OG, robots and sitemap using one publication index. Include instructions and claims for B01–B04.

- **Existing anchors.** app/layout.tsx, app/page.tsx, app/tools/page.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** lib/seo/{metadata,structured-data}.ts, app/{sitemap,robots}.ts, local OG artwork, tests/e2e/crawl.spec.ts
- **Expected result and acceptance.** Crawl matches eligible catalog without drafts or duplicates. Missing production host fails clearly. Development remains usable.
- **Required tests.** Production HTML and sitemap comparison, schema validator, unknown slug and preview robots.
- **Commit boundaries.** feat: generate metadata and crawlable navigation

## F10 · Prove worker and privacy policy

P0 · L · **Depends on** F06

Establish production worker bundling, script handling for theme and Next, network allowlist tests, diagnostics redaction and baseline chunk checks. Stage restrictive headers and compare static and nonce approaches.

- **Existing anchors.** app/layout.tsx, next.config.ts, components/layout/theme.tsx, package.json
- **Create or extend.** tests/e2e/{network,csp}.spec.ts, tests/budgets/, deployment header configuration as supported
- **Expected result and acceptance.** Theme and trace work with selected policy, no unexpected requests or secret values, no unreviewed script exception. Record CSP enforcement evidence.
- **Required tests.** Production browser network and worker trace, CSP errors, JS-disabled HTML, change route and cancel.
- **Commit boundaries.** test: enforce local-only processing • security: verified response headers

## F11 · Share page selection independently of PDF parsing

P1 · M · **Depends on** F07 F10

Implement one pure page range parser and a keyboard selector that receives a checked page count from either adapter. Apply the P02–P04 grammar, keep group order and convert to zero-based offsets only at the adapter boundary. Support a bounded optional thumbnail provider.

- **Existing anchors.** components/ui/button.tsx, app/rove.css, components/tools/image-converter.tsx
- **Create or extend.** features/pdf/ranges.ts, components/tools/page-selector.tsx, tests/unit/ranges.test.ts
- **Expected result and acceptance.** 1-3,5 over six pages returns two groups of lengths three and one. Duplicates, overlaps and oversized endpoints fail before expansion. The selector imports neither PDF engine.
- **Required tests.** Table and randomized bounds tests, keyboard page toggling, invalid edits, announcement and focus recovery.
- **Commit boundaries.** feat: add shared bounded page selection

## P00 · Prove a browser PDF writer

P0 · XL · **Depends on** F10

Prototype the two writer candidates separately. Check static graph preflight and copying on restricted documents, saving, JPEG/PNG embedding and worker memory. Record the selection and remove unused prototype dependencies.

- **Existing anchors.** package.json, package-lock.json, next.config.ts
- **Create or extend.** features/pdf/{load,write}.ts, workers/pdf-write.worker.ts, tests/integration/pdf-writer.test.ts
- **Expected result and acceptance.** Select one reviewed writer with local generation passing. Mark copying separately allowed only if unsupported graphs are reliably rejected.
- **Required tests.** Read output in independent reader, license and bundle review, corrupt, signed, encrypted and timeout fixtures.
- **Commit boundaries.** build: select a local PDF writer and record capability gates

## S00 · Verify conditional dependency choices

P1 · M · **Depends on** F10

Run short isolated probes for crop, XML tokenizer, metadata reader, QR browser mapping and strict JSON scanner. Record per-library evidence with go/no-go. Keep final imports and pins in owning feature commits.

- **Existing anchors.** package.json, package-lock.json, types/imagetracerjs.d.ts
- **Create or extend.** tests/integration/compatibility/, implementation decision records
- **Expected result and acceptance.** Each candidate has a documented browser path, license, maintenance, network, bundle and unsupported-browser decision. No unused runtime imports.
- **Required tests.** Production ESM or worker build as relevant, capability failures, transitive and CSP checks.
- **Commit boundaries.** test: record browser compatibility probes by package

## I01 · Image Resizer

P1 · M · **Depends on** F10

Select a static JPG, PNG or WebP. Switch pixels/percent, edit dimensions, lock ratio by default, or select 800×600, 1280×720 or 1920×1080 bounds. Preview effective dimensions. Choose supported output, quality for lossy and matte if needed. Use oriented dimensions as source. Locked edits round the derived side once, locked presets contain within bounds. Unlocked stretches with warning. Percent always uses original. High-quality smoothing plus staged reductions for large shrinks within scratch budget. Warn before upscaling.

- **Existing anchors.** components/tools/image-converter.tsx, lib/convert-image.ts, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/resize.ts, workers/image.worker.ts, features/image/image-resizer.tsx, tests/e2e/image-resizer.spec.ts
- **Expected result and acceptance.** An oriented 1200×800 display becomes 600×400 at 50% and 800×533 inside 800×600. Unlocked 300×200 exports exactly. Test portrait EXIF, alpha preservation and a rejected huge output.
- **Required tests.** orientation, checker images, staged reduction, percent changes and over-budget surfaces.
- **Commit boundaries.** feat: image-resizer engine and fixtures • feat: image-resizer workspace, content and publication

## I02 · WebP Converter

P1 · M · **Depends on** I01

Choose JPG/PNG for WebP, or WebP for JPG/PNG. Show all four supported paths and contextual output choices. Preview matte only when exporting JPEG. One raster workspace with a direction whitelist. Test decode and actual encoder MIME. Use transparency for WebP/PNG, default .92 for JPEG and .85 for WebP with sliders. PNG has no quality slider.

- **Existing anchors.** lib/convert-image.ts, lib/image-tools.ts, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/webp.ts, features/image/webp-converter.tsx, tests/e2e/webp-converter.spec.ts
- **Expected result and acceptance.** All four directions yield correct magic bytes, extensions and dimensions. A transparent patch remains transparent on PNG/WebP and takes the selected matte on JPG. No output when unsupported.
- **Required tests.** all four directions, feature probes, encoder fallback and alpha.
- **Commit boundaries.** feat: webp-converter engine and fixtures • feat: webp-converter workspace, content and publication

## I03 · Image Compressor

P1 · L · **Depends on** I02 F07

Add one or up to ten static JPG/JPEG, PNG or WebP files. Choose quality or a maximum of 20/50/100/200/500 KB or custom KB/MB. Choose supported output, matte, and optional resize. Compare preview, actual bytes, dimensions and signed percentage change per row. Download individually or ZIP successes. Use I01/I02 raster primitives and F07 archive. For lossy targets test high and low quality, bracket and retain best measured passing candidate, see procedure below. For PNG use lossless re-encode, then consented resizing or change format. No artificial PNG quality slider.

- **Existing anchors.** lib/convert-image.ts, components/tools/image-converter.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/compression.ts, features/image/image-compressor.tsx, tests/e2e/image-compressor.spec.ts
- **Expected result and acceptance.** At 50 KB every success is ≤50,000 bytes. A 1-byte equivalent target reports infeasible. No shrink without permission. A three-file batch with one invalid item yields two independent files and two correctly named archive entries.
- **Required tests.** quality plateaus, infeasible target, resize consent, mixed batch, ZIP content and cancellation.
- **Commit boundaries.** feat: image-compressor engine and fixtures • feat: image-compressor workspace, content and publication

## I04 · Image Cropper

P1 · L · **Depends on** I01 S00

Select a static raster, drag or use numeric x/y/width/height for freeform. Choose 1:1, 4:5, 16:9 or 9:16. Pan and zoom via touch, mouse or buttons. Rotate in 90° steps, reset and export after live preview. Use react-easy-crop for fixed-ratio gestures if proven. Use a shared rectangle model for numeric and freeform handles. Map preview coordinates to the oriented, rotated full image. Clamp within bounds and round once. Redraw only the small preview during gestures. Export via raster engine.

- **Existing anchors.** components/compare.tsx, app/rove.css, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/{crop.ts,crop-editor.tsx}, features/image/image-cropper.tsx, tests/e2e/image-cropper.spec.ts
- **Expected result and acceptance.** A marked corner survives a known crop after rotation. A 400×500 crop has exact 4:5 output. Freeform keyboard and touch yield identical source rectangles within one pixel. Full-size export is independent of viewport.
- **Required tests.** marked corners at 0/90/180/270°, keyboard geometry, mobile pinch and reset.
- **Commit boundaries.** feat: image-cropper engine and fixtures • feat: image-cropper workspace, content and publication

## I05 · SVG to PNG

P1 · XL · **Depends on** I01 S00

Pick SVG, see a validated preview and derived dimensions. Choose locked or explicit pixels, 1×/2×/4×, transparent or solid background. Show fit behavior and export PNG. Use the closed SVG pipeline below. Resolve absolute pixel dimensions or positive viewBox. If neither supplies a usable size request dimensions. Preserve aspect via centered contain for mismatched ratios. Rasterize reconstructed Blob to bounded canvas.

- **Existing anchors.** lib/convert-image.ts, next.config.ts, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/svg.ts, workers/svg.worker.ts, features/image/svg-to-png.tsx, tests/e2e/svg-to-png.spec.ts
- **Expected result and acceptance.** A 100×60 viewBox at 4× produces 400×240 with requested alpha. Script, DTD, href, CSS, recursive references and oversized geometry fail before preview. Network trace contains no input-directed request.
- **Required tests.** closed grammar rejection suite, no external access, geometry caps and valid scaled output.
- **Commit boundaries.** feat: svg-to-png engine and fixtures • feat: svg-to-png workspace, content and publication

## I06 · JPG to SVG

P1 · M · **Depends on** F10

Accept JPG/JPEG. Choose color or monochrome with threshold, adjust detail, compare and export. Explain tracing is approximate for photos and JPEG artifacts may become paths. Reuse B04 worker and dimensions. Color uses same detail palette. Monochrome maps luminance to two fixed colors before tracing. Use a fixed palette and expose threshold in place of color count. Validate vector output.

- **Existing anchors.** types/imagetracerjs.d.ts, lib/convert-image.ts, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/jpg-trace.ts, features/image/jpg-to-svg.tsx, tests/e2e/jpg-to-svg.spec.ts
- **Expected result and acceptance.** A logo creates paths with no embedded bitmap, scripts or external resources. Two-tone mode uses only black and white paint. Threshold shifts a mid-gray region. Cancel and retry work.
- **Required tests.** monochrome thresholds, path-only output, noise limits and B04 regression.
- **Commit boundaries.** feat: jpg-to-svg engine and fixtures • feat: jpg-to-svg workspace, content and publication

## P01 · Image to PDF

P1 · L · **Depends on** P00 F07 I01

Select up to ten static JPG, PNG or WebP images, add/remove/reorder, choose A4, Letter or image-sized paper, portrait/landscape, margins in mm, contain or fill. Preview layout and download one PDF. Reuse inspected oriented images. Convert mm to points by ×72/25.4. Image-sized uses documented 96 px/in plus margins. Contain centers without clipping. Fill uses centered crop. Flatten onto white, embed freshly encoded images to avoid copying EXIF, release scratch space page by page. Use shared PDF writer.

- **Existing anchors.** components/tools/image-converter.tsx, lib/convert-image.ts, app/tools/[tool]/page.tsx
- **Create or extend.** features/pdf/{layout,image-pages}.ts, features/pdf/image-to-pdf.tsx, tests/e2e/image-to-pdf.spec.ts
- **Expected result and acceptance.** Three colored inputs reordered 3,1,2 reopen as three matching pages. Letter landscape is 792×612 pt. Content respects selected margins within 1 pt. Transparent image and rotated JPEG render correctly.
- **Required tests.** paper points, margins, orientation, order and mixed inputs in independent PDF reader.
- **Commit boundaries.** feat: image-to-pdf engine and fixtures • feat: image-to-pdf workspace, content and publication

## P02 · Merge PDF

P1 · XL · **Depends on** P00 F07

Add 2–10 PDFs. Show per-file and total pages. Reorder by dragging or move buttons, remove and re-add, then merge to one download. Use approved PDF preflight and page copier. Create a fresh document, append allowed source pages in list order, preserving crop boxes and rotations. Reopen and verify counts. Do not carry source document catalogs.

- **Existing anchors.** lib/image-tools.ts, package.json, app/tools/[tool]/page.tsx
- **Create or extend.** features/pdf/{preflight,copy}.ts, features/pdf/merge-pdf.tsx, tests/e2e/merge-pdf.spec.ts
- **Expected result and acceptance.** Documents A with two pages and B with one yield B1,A1,A2 after reorder. Independent reader verifies sizes and rotation. Password, signature and corrupt cases produce zero result and allow recovery.
- **Required tests.** page graph gates, rotation, unsupported actions, password rejection and reopened order.
- **Commit boundaries.** feat: merge-pdf engine and fixtures • feat: merge-pdf workspace, content and publication

## P03 · Split PDF

P1 · L · **Depends on** P02 F11

Load one PDF, see count and optional lazy thumbnails. Select Extract, Ranges or Every page. Type one-based selections, review output names, save individually or as ZIP. Share P02 preflight and copy. Extract concatenates listed pages into one PDF. Ranges makes one PDF per comma group. Every page creates numbered PDFs. See grammar below. Process one output at a time.

- **Existing anchors.** components/tools/grid.tsx, package.json, app/tools/[tool]/page.tsx
- **Create or extend.** features/pdf/split.ts, features/pdf/split-pdf.tsx, tests/e2e/split-pdf.spec.ts
- **Expected result and acceptance.** On six pages, 1-3,5 yields one four-page extract or two files of three and one. Every page yields six distinct entries. Invalid, repeated and descending ranges block processing.
- **Required tests.** invalid grammar, range order and every-page archive contents.
- **Commit boundaries.** feat: split-pdf engine and fixtures • feat: split-pdf workspace, content and publication

## P04 · PDF to JPG

P1 · XL · **Depends on** F11

Select one PDF and All or page ranges. Show visible thumbnails only. Choose 72/150/300 DPI or bounded custom resolution and JPEG quality. Review projected pixels and download pages individually or ZIP. Load PDF.js worker locally. Use getViewport with scale DPI/72 and page rotation. Render one canvas on white at a time, encode JPEG, release page resources. This rasterizes pages rather than extracting embedded pictures.

- **Existing anchors.** next.config.ts, package.json, app/tools/[tool]/page.tsx
- **Create or extend.** features/pdf/{render,worker-source}.ts, features/pdf/pdf-to-jpg.tsx, tests/e2e/pdf-to-jpg.spec.ts
- **Expected result and acceptance.** US Letter at 150 DPI yields 1275×1650. A rotated page swaps dimensions. Selecting 2,4 gives two correctly numbered JPEGs. Cancel stops subsequent renders and an unavailable worker never falls back to remote conversion.
- **Required tests.** real PDF worker and fonts, selected pages, rotated viewport, DPI, cancellation and memory.
- **Commit boundaries.** feat: pdf-to-jpg engine and fixtures • feat: pdf-to-jpg workspace, content and publication

## S01 · Image Metadata Remover

P1 · XL · **Depends on** I01 S00

Select a JPEG or PNG. Show detected groups, camera/device and GPS presence, with exact values collapsed. Review removal and retained categories, preview cleaned copy and download after verification. Use ExifReader locally on bounded bytes plus the segment/chunk policy below. Prefer byte-preserving scan or IDAT copy. If orientation requires transforming pixels, offer an explicit normalized re-encode or stop. Independently re-inspect output.

- **Existing anchors.** lib/convert-image.ts, components/tools/image-converter.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/{metadata,strip}.ts, workers/metadata.worker.ts, features/image/image-metadata-remover.tsx, tests/e2e/image-metadata-remover.spec.ts
- **Expected result and acceptance.** Seeded EXIF GPS, device tags, IPTC, XMP and PNG text disappear as specified. Verify unchanged compressed payload hash where possible and correct orientation after opt-in. Refuse corrupt lengths. Hidden pixel content and filenames are outside scope.
- **Required tests.** independent metadata dump, entropy hash, GPS masking, HEIC refusal and orientation.
- **Commit boundaries.** feat: image-metadata-remover engine and fixtures • feat: image-metadata-remover workspace, content and publication

## S02 · Passport Photo Maker

P1 · L · **Depends on** I04 P01

Pick photo, choose custom mm or inches or generic 35×45 mm and 2×2 in, position and crop, set DPI (default 300), choose copies, sheet size A4, Letter or 4×6 in, margins and gutters. Preview print layout and export a single PNG or sheet PDF. Reuse I04 editor and P01 layout. Lock physical ratio. Compute pixels by round(mm × DPI / 25.4). Encode checked PNG pHYs pixels per meter and CRC for density. Use exact PDF point boxes independent of DPI. Tile from usable dimensions, paginate overflow. Matte affects transparent areas only.

- **Existing anchors.** app/rove.css, components/compare.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** features/image/{print,density}.ts, features/image/passport-photo-maker.tsx, tests/e2e/passport-photo-maker.spec.ts
- **Expected result and acceptance.** 35×45 mm at 300 DPI gives 413×531 px with density within rounding tolerance. 2×2 in is 600². A measured 100%-scale print and independent PDF inspection confirm spacing and count. An oversized cell blocks export.
- **Required tests.** paper measurement, density chunks, cell pagination, clipping and unsupported auto-background.
- **Commit boundaries.** feat: passport-photo-maker engine and fixtures • feat: passport-photo-maker workspace, content and publication

## G01 · QR Code Generator

P1 · M · **Depends on** S00

Choose URL, plain text, Wi-Fi, email or phone. Fill only relevant fields. Choose foreground/background, output size and L/M/Q/H correction. Generate, preview, download PNG or SVG, clear. Use qrcode browser matrix. Validate HTTP(S) URLs without fetching. Build encoded mailto and tel payloads. Escape Wi-Fi delimiters and backslashes, support WPA/WEP/open and hidden network field. Preserve plain text exactly. Draw integer modules, four-module quiet zone and centered padding. Generate geometry-only SVG.

- **Existing anchors.** components/ui/button.tsx, app/rove.css, app/tools/[tool]/page.tsx
- **Create or extend.** features/general/qr/{payload,matrix}.ts, features/general/qr-code-generator.tsx, tests/e2e/qr-code-generator.spec.ts
- **Expected result and acceptance.** Independent decoder round-trips all five types including escaped Wi-Fi and Unicode, all correction levels and both outputs. Size is exact, margins intact. Switching type clears sensitive values and old links. No URL preview request.
- **Required tests.** independent scan of five payloads, escaping, capacity, palette contrast, no egress.
- **Commit boundaries.** feat: qr-code-generator engine and fixtures • feat: qr-code-generator workspace, content and publication

## D01 · JSON Formatter and Validator

P1 · L · **Depends on** S00

Paste or open a UTF-8 JSON file. Choose validate, format with 2/4 spaces or tabs, or minify. Highlight first error with line/column, copy output explicitly or download .json. Optional small read-only tree. Use strict scanner and grammar validation in a worker. Preserve the original strings, numeric tokens, key order and duplicate members. Change only whitespace between tokens. Avoid lossy parse/stringify. See strictness contract below.

- **Existing anchors.** components/ui/button.tsx, app/rove.css, app/tools/[tool]/page.tsx
- **Create or extend.** features/developer/json/format.ts, workers/json.worker.ts, features/developer/json-formatter.tsx, tests/e2e/json-formatter.spec.ts
- **Expected result and acceptance.** A 20-digit integer, exponent, negative zero, escaped Unicode and duplicate keys survive minification and reformatting unchanged as tokens. Comments and trailing commas fail with positions. Large valid input cancels promptly.
- **Required tests.** grammar and token round trip, exact diagnostics, invalid UTF-8, cancellation and malicious literals.
- **Commit boundaries.** feat: json-formatter engine and fixtures • feat: json-formatter workspace, content and publication

## T01 · Word and Character Counter

P1 · M · **Depends on** F10

Type or paste, see words, characters with and without whitespace, sentences, paragraphs and reading/speaking duration. Choose language where helpful. Copy or clear text. Segment graphemes and sentences with Intl.Segmenter and words with isWordLike. Exclude whitespace-only graphemes. Normalize line endings for counting only. Count nonblank blocks separated by blank lines. Estimate seconds at 200 reading and 130 speaking words/minute. Debounce and offload large edits.

- **Existing anchors.** app/rove.css, components/ui/button.tsx, app/tools/[tool]/page.tsx
- **Create or extend.** features/text/counter/segment.ts, workers/text.worker.ts, features/text/word-counter.tsx, tests/e2e/word-counter.spec.ts
- **Expected result and acceptance.** Empty input yields zero throughout. A family emoji counts as one grapheme with Segmenter. Two blocks separated by a blank line count as two. A 200-word sample reads as 1 min. Test CJK, combining marks, nonbreaking spaces, clear and clipboard failure.
- **Required tests.** graphemes, locale variation, IME, fallback, whitespace, estimates and clipboard denial.
- **Commit boundaries.** feat: word-counter engine and fixtures • feat: word-counter workspace, content and publication

## R01 · Validate release candidates

P0 · L · **Depends on** F09 F10

Run the full release matrix per enabled group. Compare route chunks, mobile memory, worker cleanup, keyboard, browser compatibility and themes. Fix common regressions in isolated commits.

- **Existing anchors.** app/rove.css, app/globals.css, package.json
- **Create or extend.** tests/e2e/{a11y,mobile,stress}.spec.ts, tests/budgets/report
- **Expected result and acceptance.** Budget evidence and independent output verification for each enabled route, no unresolved blockers.
- **Required tests.** Run all relevant cases from the test plan, including 100-entry seed and release artifact traces.
- **Commit boundaries.** test: certify release matrix by milestone

## R02 · Review trust and publishing

P0 · M · **Depends on** F09 F10

Confirm owner and hosting disclosures. Update docs and truthful local-only copy for all published tools. Check links, content, ad exclusion and disabled analytics.

- **Existing anchors.** docs/decisions.md, docs/vision.md, docs/roadmap.md, docs/design-system.md, components/layout/footer.tsx
- **Create or extend.** app/privacy/page.tsx, tests/e2e/privacy.spec.ts
- **Expected result and acceptance.** Policy matches actual logs and network traces. No anonymous placeholders, broken links, duplicate metadata or inactive controls.
- **Required tests.** Review copy, output samples, no-JS crawl, schema checks and sensitive payload traces.
- **Commit boundaries.** docs: approve scope and disclosures • feat: publish accurate privacy information

## R03 · Stage, rehearse recovery and promote

P0 · M · **Depends on** R01 R02

Use the selected host to stage the exact candidate, retain safe previous artifacts, rehearse rollback and verify published manifests. Promote only with separate operational authorization.

- **Existing anchors.** README.md, next.config.ts, package.json
- **Create or extend.** release runbook and artifact manifest
- **Expected result and acceptance.** Staging health and rollback pass. Each wave records the enabled IDs. Final v2 needs I01–I06, P01–P04, S01–S02, G01, D01, T01 and B01–B04 passing.
- **Required tests.** Production smoke script against staging, asset cache swap, robots and canonical review, manual save and rollback check.
- **Commit boundaries.** ops: record versioned release and recovery procedure
