# ROVE decision log

Record material product, design, and technical decisions here with the date, rationale, and affected routes or files. Update the vision or roadmap when a decision changes the current direction. Preserve previous context when it explains a change.

## 2026-12-06 — Company site and tools directory

- **Product direction.** ROVE is a technology company. The homepage introduces the company and leads visitors to its tools. The React Hooks Visualizer preview and learning-platform pitch were retired. Earlier visualizer ideas are preserved in [visualizers.md](visualizers.md).
- **Release scope.** This release establishes the directory. PDF to PNG is an example under Tool ideas, with no interactive control or detail route. Utility selection, implementation, and file handling are open decisions.
- **Routes and navigation.** `/` is the company homepage. The About link points to `/#about`. The homepage CTA, Tools section, header, and footer lead to `/tools`. The previous Explore and About links pointed to routes that returned 404. Generic social links were removed pending official destinations.
- **Design and rendering.** The site keeps the dark editorial palette and existing typography. A visible Tools panel replaces the visualizer mockup. Both pages use Next.js App Router Server Components. The shared header uses direct links that fit on mobile, and core copy and navigation work without client-side animations.
- **Repository map.** `app/layout.tsx` defines site metadata, fonts, and the shared shell. `app/page.tsx` is the homepage, `app/tools/page.tsx` is the directory, and `components/layout/` holds the header and footer.

## 2026-12-06 — Homepage visual refinement

The homepage pairs a company introduction with a compact PDF-to-PNG diagram. The diagram shows a concrete example of the product direction and is captioned as a concept because the directory has no live utilities. The split layout stacks on small screens. A cool blue accent highlights the primary directory link and the conversion concept against the existing dark palette. The Tools section provides a secondary route into the directory.

## 2026-12-06 — Browser-based image tools

- The directory lists four live tools. Each has its own route under /tools and reuses the same conversion interface. The homepage now features PNG to SVG.
- Image files stay on the device. Canvas handles raster conversions, with a configurable background and white default for PNG to JPG. JPEG to JPG preserves the original bytes and changes the extension.
- PNG to SVG uses ImageTracerJS to generate editable vector paths. The detail selector changes the color count, and the tracing image is limited to 512 pixels on its longest edge to bound processing time. The tool is intended for logos and flat illustrations.
- The interface limits files to 20 MB and images to 24 megapixels, checks the input signature, and creates temporary object URLs for previews and downloads. PDF conversion remains outside this release.

## 2026-12-13 — Website redesign and appearance preferences

- The homepage pairs a centered editorial headline with file artwork and an interactive pixel and vector example to demonstrate tracing. The About anchor leads to the company description. The home and directory pages share four direct tool links so visitors can start without searching.
- The root layout and header support light, dark and system appearance. System is the default. Read the saved preference before paint to avoid a flash. Only the theme preference is stored. The shared visual rules live in app/rove.css.
- Tool pages offer drag and drop alongside a keyboard-accessible file picker, selected file preview and related tools. Existing local processing, limits and output formats remain unchanged.

## 2026-12-13 — Image privacy messaging

The homepage and directory highlight that images are never uploaded. Each converter explains local previews and processing beside the file picker. This promise covers image files and filenames. Next.js pre-renders pages and the browser still requests site assets, including the SVG tracing library. Review this copy before adding any server-based tools or changing file handling.

## 2026-12-13 — V2 catalog and local workspaces

- Kept root App Router paths and the existing four slugs. lib/image-tools.ts now owns content, file filters, workspace choice and search navigation for 19 utilities. Image and PDF have dedicated category pages. Search and filters stay local. One WebP route covers four directions and one compressor provides the size presets.
- Next 16.5.1 and React 19.3.1 replace the previous versions after the advisory review. The pinned lockfile and Playwright tests support repeatable builds. Review advisories again at promotion.
- components/tools/workspace.tsx loads the file or text editor. File jobs use disposable module workers, bounded image headers, local Blob downloads and explicit cancellation. lib/process.worker.ts uses OffscreenCanvas and the existing ImageTracerJS. The UI uses react-easy-crop for framing, with ratio, keyboard and rotation controls. lib/archive.worker.ts uses fflate for ZIP creation. No account, file backend, analytics or ads.
- pdf-lib supplies generation and page copying. PDF.js supplies page counts, first-page previews and rendering with a version-matched worker route. Reject detected interactive or protected PDFs. Page copying is not a sanitizer. Before public release validate parser resource ceilings, complex fonts and document fidelity independently. The current caps do not guarantee a bound on all compressed content.
- SVG input uses saxes and a restrictive static shape subset. ExifReader reads selected tags in a worker. JPEG and PNG cleanup targets known metadata segments and preserves compressed payloads when possible. Color information may remain. Print sizes are generic without government acceptance claims.
- QR uses qrcode locally. JSON uses a strict jsonc-parser scan preserving number tokens. Text counts use Intl.Segmenter when available. Browser workers and modern codecs are required for some features. No cloud fallback.
- app/privacy, app/robots.ts, app/sitemap.ts and lib/seo.ts describe local processing and gate indexing on ROVE_ORIGIN. Confirm operator identity, hosting behavior, domain and policies before release. No production service was provisioned.
- Offer the existing local ZIP workflow for a single WebP result within the archive size limit. Playwright Firefox on Windows showed the preview but did not report completion of the direct WebP download. Retain direct saving for browsers that support it. The Firefox regression checks the archive contents, and Chromium and WebKit check the direct WebP bytes. Direct Firefox saving still needs manual verification.

## 2026-12-13 — Rove 50 and the company homepage

- **Positioning.** The company leads with “Rove. Stay curious.” and the technology behind everyday life. Keep discovery, explainers and About on the homepage, with a separate /tools product. This allows editorial and utility usage to develop independently. No ads, analytics, fees, account or publication changes.
- **Content.** app/page.tsx, components/stories.tsx and app/editorial.css present three topics visible on the supplied Instagram screenshot. Each short adaptation links to supporting material. The verified destination supplied by the owner is the profile, so avoid inventing post IDs or treating drafts as live. Serve the [illustrations](artwork.md) locally to avoid loading Instagram scripts. Keep the interactive raster comparison as a practical bridge to tracing. Updated the shared navigation and social preview.
- **Scope.** [Rove 50](ROVE_50.md) includes the 19 existing tools and 31 additions. Use public popularity signals, creator needs and feasible local processing. Studios and Workflows are curated directory filters. The 50 utilities share lib/image-tools.ts, dynamic tool routes, dedicated editors and related links. Keep V2 planning files as historical snapshots.
- **Files.** lib/render.ts and lib/pdf-worker.ts support text extraction without OCR, PNG rendering, page management, overlays and raster rebuilding of scanned PDFs. Empty annotation arrays are valid for plain page copies. Continue rejecting nonempty annotations, protected or interactive inputs for page copying and editing. Rebuilding is lossy and can increase size. Image tools use bounded canvas operations. Selected raster outputs pass to compatible tools by explicit in-tab navigation via components/tools/outputs.tsx. A single pending file is cleared on consumption or after a 30-second timer. No URLs, cookies or web storage carry the data.
- **Runtime.** Load the new workspaces on demand. Papa Parse handles CSV, react-markdown previews text without embedded HTML or remote resources and diff compares lines with limits. Regex runs in a disposable worker. Generated identifiers and passwords use Web Crypto. Video frame capture uses local browser codecs. Invoices use the browser print dialog, with no persistence. The privacy page reflects the new handoff and external links.
- **Release checks.** tests/expanded.spec.ts exercises the new jobs with synthetic inputs, including download checks and private-input network assertions. tests/check-build.mjs checks 55 public HTML pages under the existing script budgets. Continue the outstanding manual release checks in the roadmap before public deployment.
