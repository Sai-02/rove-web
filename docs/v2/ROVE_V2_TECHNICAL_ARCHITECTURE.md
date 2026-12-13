# ROVE v2 · Technical architecture

[Master plan](ROVE_V2_MASTER_PLAN.md) · [Tool contracts](ROVE_V2_FEATURE_SPECIFICATIONS.md) · [Release tests](ROVE_V2_TEST_AND_RELEASE_PLAN.md)

## Boundaries and ownership

Use App Router Server Components for the shell, navigation, metadata and instructions. Pass serializable defaults to a small client workspace. Keep file bytes, settings, entered text and results inside the active tab. The existing root alias is sufficient. Proposed paths below use the existing directories where possible. Create modules only when their first consumer lands.

~~~text
app/
  layout.tsx, page.tsx, globals.css, rove.css
  tools/page.tsx, tools/[tool]/page.tsx
  tools/category/[category]/page.tsx
  sitemap.ts, robots.ts, privacy/page.tsx
components/
  layout/                 current navbar, footer, theme
  ui/                     primitives including existing button
  tools/                  grid, tool-page, workspace, directory, file-picker,
                          file-list, previews, job-status, downloads, controls, privacy
lib/
  tools/                  schema.ts, registry.ts, public.ts, categories.ts
  files/                  inspect.ts, limits.ts, names.ts, archive.ts
  jobs/                   protocol.ts, use-job.ts, use-object-url.ts
  seo/                    metadata.ts, structured-data.ts
features/
  image/                  convert, raster, trace, compression, crop, metadata, svg, print
  pdf/                    load, layout, write, copy, ranges, render
  general/qr/             payload and matrix renderers
  developer/json/         scanner and editor
  text/counter/           segmentation and editor
workers/                  trace.worker.ts, image.worker.ts, pdf-write.worker.ts,
                          svg.worker.ts, metadata.worker.ts, json.worker.ts, text.worker.ts
tests/                    fixtures/, unit/, components/, integration/, e2e/, budgets/
~~~

~~~mermaid
flowchart LR
  R[Curated tool definitions] --> P[Published index]
  P --> H[Homepage and directory]
  P --> S[Params, metadata and sitemap]
  P --> T[Static tool page]
  T --> C[Keyed client workspace]
  C --> U[Chosen UI chunk]
  U --> J[Local job controller]
  J --> E[On demand engine or worker]
  E --> B[Local Blob or text]
  B --> D[Preview, copy or save]
  J --> X[Cancel and dispose]
~~~

## Catalog contract

~~~ts
type Category = "image" | "pdf" | "developer" | "text" | "general"
type Format = "jpeg" | "png" | "webp" | "svg" | "pdf" | "json" | "text" | "zip"
type Workspace = "convert" | "trace" | "compress" | "resize" | "crop" | "webp"
  | "svg-render" | "metadata" | "passport" | "image-pdf" | "merge" | "split"
  | "pdf-jpg" | "qr" | "json" | "counter"
type Capability = "batch" | "archive" | "quality" | "dimensions" | "matte"
  | "order" | "ranges" | "compare" | "clipboard" | "rotate" | "target"
interface Tool {
  id: string
  slug: string
  name: string
  category: Category
  description: string
  icon: string
  accent: "blue" | "green" | "orange" | "violet"
  workspace: Workspace
  input: readonly Format[]
  output: readonly Format[]
  capabilities: readonly Capability[]
  processing: {
    local: true
    limit: "raster" | "batch" | "pdf" | "svg" | "qr" | "json" | "text"
    worker: "required" | "optional" | "none"
  }
  seo: { title: string; description: string; modified?: string }
  aliases: readonly string[]
  related: readonly string[]
  published: boolean
}

const example = {
  id: "png-to-jpg", slug: "png-to-jpg", name: "PNG to JPG", category: "image",
  description: "Flatten transparent areas onto a color you choose.",
  icon: "photo", accent: "blue", workspace: "convert",
  input: ["png"], output: ["jpeg"], capabilities: ["matte"],
  processing: { local: true, limit: "raster", worker: "optional" },
  seo: { title: "PNG to JPG Converter | ROVE",
    description: "Choose a background and convert a PNG to JPG in your browser." },
  aliases: ["png to jpeg"], related: ["jpg-to-png", "png-to-svg"], published: true
} as const satisfies Tool
~~~

- Author category arrays with literal IDs and satisfies checks. Infer ToolId from the combined readonly tuple. Build separate Maps by ID and slug with validated accessors. Stable ID initially equals slug. Do not infer output extensions from MIME strings. Use an explicit jpeg → jpg mapping. Keep aliases as local search strings.
- Fail CI for duplicates, reserved paths (including category), invalid slugs, bad dates, missing icon/workspace, incomplete content, self-links, missing IDs or inconsistent capabilities. Build public links by filtering unpublished targets and filling from same-category published entries, then curated cross-category choices. Fall back to the directory if there is no suitable published choice. Current entries may reference only declared IDs. Only public content reaches client projections.
- Use a server-only catalog for full descriptions/instructions, metadata and related IDs. Provide only card fields and aliases for directory search. Store icon keys mapped to named Lucide imports. Use four accent classes shared across IDs. Do not import a processor or entire icon namespace from a registry.
- Preserve generateStaticParams, async params, generateMetadata and notFound in app/tools/[tool]/page.tsx. Centralize lookup for both callers. Key the workspace by stable ID. Use top-level explicit dynamic imports in a client dispatcher with one module per workspace, keeping SSR for the initial controls where possible. Browser globals live in handlers/effects. Avoid interpolated imports. Verify actual route chunks because server imports of client components can change splitting. Keep worker engines out of render imports. Disable speculative prefetch on large directory grids if traces show excess requests.
- First migrate PNG to JPG through an adapter around lib/image-tools.ts, keeping the other three on existing components. Then migrate those three together, remove parallel lookup tables once tests pass and leave no permanent dual registry. Split lib/convert-image.ts by responsibility. Keep hooks local. Never pass a File through server props, route state, a server action or a URL. See installed Next guides 01-app/01-getting-started/05-server-and-client-components.md and 01-app/02-guides/lazy-loading.md.

## Shared interface

| Owner | Contract and immediate consumers |
|---|---|
| ToolPage + ToolGrid | Breadcrumb, one H1, short purpose, workspace, limitations, ordered instructions, optional visible FAQ, privacy and up to three explicitly related IDs. Retain /#about. Related cards get an H2 parent. |
| FilePicker + FileList | Native labeled picker with accept hints, keyboard and drop parity, single/multiple, add/remove/retry, size and dimensions, stable row IDs, drag plus move buttons and announcements. Reuse across batch and PDF. |
| Previews | Thumbnail from validated input, file info, transparency checker, original/result values including bytes. Use side-by-side or stacked previews for differing extents, optional range overlay only for aligned images. Render PDF pages on canvas. Never embed raw SVG or PDF. |
| Controls | Fieldset with units, linked dimension inputs, aspect presets, quality with numeric alternative, format and background selects. Text inputs allow intermediate edits, then validate on blur and submit. Keep operation-specific rules with each tool. |
| JobStatus + Downloads | Empty, checking, ready, running, canceled, partial, failed and done states. Per-item status plus total progress where measurable, otherwise indeterminate. Real anchors for Blob downloads, stable sanitized names, ZIP only after successful items. Retain results for retry. |
| Privacy + editor | Keep the shield disclosure. File tools describe local preview/processing. Editors mention memory only and explicit copy. Hide the file picker for text-only tasks. Always offer Clear or Start over. |

Use the existing .wrap, .intro, .action, .tile and semantic foreground/card tokens. Scope new editor rules. Keep the four-card homepage, short nav and current typography. On small screens stack controls before output, use readable values instead of hover tooltips, expose move and zoom buttons, and avoid fixed actions that obscure focus. Preserve a useful initial description with JS disabled and explain why processing needs JS.

## File and worker lifecycle

~~~ts
type Fault = "empty" | "type" | "invalid" | "limit" | "unsupported" | "encrypted"
  | "timeout" | "encode" | "canceled" | "unavailable"
type RequestFor<T> = { id: number; kind: "run"; input: T } | { id: number; kind: "cancel" }
type ReplyFor<T> =
  | { id: number; kind: "progress"; completed: number; total?: number }
  | { id: number; kind: "result"; output: T }
  | { id: number; kind: "failed"; code: Fault }
~~~

~~~mermaid
sequenceDiagram
  participant UI
  participant Job
  participant Worker
  UI->>Job: Select or edit, invalidate previous generation
  Job->>Job: Check limits and headers
  Job->>Worker: Typed options and transferable bytes
  Worker-->>Job: Completed units
  alt Current job
    Worker-->>Job: Blob or text result
    Job-->>UI: Live preview and download
  else Replaced or canceled
    Job->>Worker: Cancel or terminate
    Job-->>UI: Release resources and restore controls
  end
~~~

1. Scope one controller per workspace. For changes/removal increment a generation ID immediately, abort listeners and cancel old work. Check ID after every asynchronous operation, including input reads, validation and imports. Invalidate downloads on option changes. Prevent stale completion from overwriting a new error. Keep the original File for retries.
2. Reject empty and oversized input first. Check content against supported signatures and structure. Extensions and accept are hints. Accept correctly identified data with a misleading extension only when the decoded type is allowed, surface the detected type and correct the download suffix. Read headers in bounded slices. Inspect PNG IHDR and animation chunks, JPEG markers/SOF and EXIF orientation, and WebP RIFF chunks and animation flags. Validate lengths, dimensions, multiplication and offsets. Reject unsupported animation explicitly. Treat missing dimensions as unsupported before preview. Verify decoded dimensions against oriented expectations.
3. Decode once per running job with orientation applied exactly once. Use createImageBitmap with from-image behavior verified against EXIF 1–8. Fallback to tested HTMLImageElement decode only after inspection. Reuse a small preview for editing. Apply crop/rotation before resize, matte before lossy opaque encoding. Canvas encode must return the expected MIME and valid signature. Probe WebP by actual round trip. [Canvas encoding behavior](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) includes fallback behavior and default DPI.
4. For CPU-bound jobs create a same-origin module worker with a literal new URL relative to import.meta.url. Transfer standalone ArrayBuffers or ImageBitmaps, respecting detached ownership. A File may be structured-cloned and read inside the worker. Return Blobs or plain data. Start serially, no global pool. Prefer OffscreenCanvas when tested. Native raster fallback yields between steps. Trace, complex XML, metadata parsing, heavy text, PDF copying and rendering require isolation. Disable affected work if unavailable. Keep small native operations usable.
5. Cancel between units via signal, directly cancel PDF renders, then terminate a non-yielding worker and recreate on retry. Main-thread native encodes may complete in the background, discard stale output. Clear timers, buffers, canvas dimensions, ImageBitmaps, obsolete URLs and document tasks in finally/effect cleanup. Create URLs in the owning UI effect, revoke when replaced, cleared or unmounted, never immediately on click. No persistence of inputs, outputs or filenames. Honor the 40 MiB single output ceiling for new file jobs. If a legacy export exceeds the new batch budget, keep its existing single-download behavior subject to available working memory. Browser-managed downloads remain under user control.
6. For ZIP use stored entries for already compressed data and serial chunk emission. Reject unsafe path segments, controls and reserved filenames, cap lengths and deduplicate case-insensitively. Use page-001.jpg style names. Include only successful items with a visible count. Refuse ZIP above budget and retain individual downloads. No incoming archive support.

## Starting limits and performance

Proposed guardrails, subject to [measurement](ROVE_V2_TEST_AND_RELEASE_PLAN.md). Enforce before expensive work and again at actual output. Display exact units. One MiB = 1,048,576 bytes. File size alone cannot bound decoded memory.

| Work | Proposed first limits and fallback |
|---|---|
| Raster | Preserve 20 MiB per file and 24,000,000 input pixels. Check output too. Start with 8,192 px per edge on new raster surfaces, probe lower platform limits. A legacy long image gets a tested path or an explicit capability error. Limit orientation/header scans to 1 MiB and bounded marker counts. Trace at 512 px maximum edge. |
| Batch | 10 images and 40 MiB total input. One decode at a time. Retain only thumbnails up to 320 px and result Blobs. Cap retained outputs at 40 MiB and ZIP payload at 32 MiB. Offer separate batches. |
| SVG | 1 MiB UTF-8, 2,000 elements, depth 24, 25,000 path segments, bounded numeric coordinates and 12 MP output. Reject over-budget tracing output before DOM preview, proposed 4 MiB. |
| PDF | 10 input documents, 20 MiB each, 40 MiB total, 100 pages combined, up to 100 selected outputs, 12 MP per viewport, three thumbnail canvases up to 256 px. Parse one source at a time where possible. Start with a 50,000 visited-object limit, depth 64 and 64 MiB decoded stream budget per copied PDF. Enforce within the parser before expansion or reject unsupported compressed structures. If a library cannot enforce these limits, hold copying pending a bounded implementation. Cap final Blob at 40 MiB, offer ranges for larger work. Limits cannot bound every decompression case. |
| Text | JSON 2 MiB UTF-8, depth 128, 200k tokens, formatted output 8 MiB. Word count 1 MiB UTF-8. QR initial raw bound 4 KiB plus exact encoder capacity check. |
| Time and memory | Initial 15 s per worker operation or page without progress and 90 s total job ceiling. Throttle announcements. Use estimated live RGBA bytes (width × height × 4 per surface), encoded data, scratch copies and worker allocations. Target 192 MiB working allocation for ordinary jobs, 128 MiB conservative path on constrained devices. Release intermediates early. A single 24 MP RGBA buffer costs about 92 MiB. Avoid doubling it for preview. Offer smaller export or reject before over-allocation. |

No reliable universal heap signal. Feature-test bounded canvases and use conservative defaults if device hints are absent. A worker protects responsiveness, not the whole renderer from memory exhaustion. Extremely compressed documents, very large photos, unsupported codecs and arbitrary SVG are outside guaranteed local processing. Fail closed, never upload for recovery.

## Dependency review

Snapshot from public npm registry metadata on 2026-12-13. Dates below are publication dates of the sampled versions. Sizes are rounded unpacked package KiB including docs and builds, **not transferred bundle sizes**. Release recency and declared entry points are signals only. No candidate was installed or benchmarked. The npm bulk advisory query for these sampled direct versions returned matches for Next 16.2.9, none for the listed processing candidates. This check does not establish safety or cover the complete dependency tree.

| Package and evidence | Version · date · license · KiB | Recommendation and proof required |
|---|---|---|
| [imagetracerjs](https://registry.npmjs.org/imagetracerjs/1.2.6) | 1.2.6 · 2020-05-18 · Unlicense · 3,102 | Already pinned. Old UMD module exports to workers, but some helpers use DOM. Test only imagedataToSVG in a worker with offline fixtures. Enforce size/time limits and validate generated vector subset. |
| [react-easy-crop](https://github.com/ValentinH/react-easy-crop) | 6.2.5 · 2026-11-09 · MIT · 275 | React peer >=16.4 covers 19 in range. Lazy-load for gestures, use packaged CSS with injection disabled. Test keyboard, mobile and whether adjustable freeform works. Provide independent numeric freeform rectangle editor. Avoid custom multi-touch math. |
| [browser-image-compression](https://registry.npmjs.org/browser-image-compression/2.0.2) | 2.0.2 · 2023-03-06 · MIT · 843 | Skip. Existing canvas engine gives direct control over byte bounds, format, cancellation and resize consent without extra worker/bootstrap dependencies. |
| [fflate](https://github.com/101arrowz/fflate/blob/master/docs/classes/ZipPassThrough.md) vs [JSZip](https://registry.npmjs.org/jszip/3.10.2) | 0.8.4 · 2026-12-07 · MIT · 816 vs 3.10.2 · 2026-09-08 · MIT or GPL-3.0-or-later · 677 | Prefer fflate browser ESM ZipPassThrough and named imports. No runtime deps declared. Test stored entries in built-in OS extractors. JSZip is viable for simple small archives but pulls stream helpers. Use one. |
| [pdf-lib](https://pdf-lib.js.org/docs/api/classes/pdfdocument) vs [Cantoo fork](https://registry.npmjs.org/@cantoo%2fpdf-lib/2.11.1) | 1.17.1 · 2021-11-06 · MIT · 19,005 vs 2.11.1 · 2026-09-15 · MIT · 25,685 | Compare one writer behind load/copy/embed/save. Favor maintained fork if compatibility, transitive review and worker tests pass. Original has older release and familiar API. Fork adds HTML/color dependencies and broad ranges. Pin one only. Require robust unsupported-feature detection before arbitrary imports. If neither passes, ship generated PDFs only and hold copying. |
| [pdfjs-dist](https://registry.npmjs.org/pdfjs-dist/6.5.438) | 6.5.438 · 2026-11-01 · Apache-2.0 · 36,735 | ESM build with worker, Node engine >=22.13.0 or >=24 as declared. Only PDF preview/rendering requires this. Verify browser API support and version-matched assets. Review [PDF.js advisory](https://github.com/advisories/GHSA-hq66-cqwq-w95j) and later patches. Avoid viewer scripting entirely. |
| [ExifReader](https://github.com/mattiasw/ExifReader/blob/main/README.md) | 4.58.0 · 2026-12-09 · MPL-2.0 · 1,927 | Prefer isolated ArrayBuffer-based selected tag reading if notices and source availability obligations are addressed. Exclude URL loading, embedded thumbnails, XML and decompression when unnecessary. Check worker build. This only reads tags. |
| [exifr](https://registry.npmjs.org/exifr/7.1.3) and [piexifjs](https://registry.npmjs.org/piexifjs/1.0.6) | 7.1.3 · 2021-08-05 · MIT · 1,261 and 1.0.6 · 2019-06-21 · MIT · 83 | exifr ESM is a lower-dependency alternative for EXIF reads. Older piexifjs binary-string approach alone cannot cover other metadata families. Prefer tested, bounded container stripping with independent verification. |
| [saxes](https://registry.npmjs.org/saxes/6.0.0) | 6.0.0 · 2021-11-07 · ISC · 160 | Conditional worker-only XML tokenizer with xmlchars. Old release. Prove browser bundling and reject all DTDs. Never rely on a parser as sanitizer. Native DOM parsing lacks worker support in typical targets. |
| [qrcode](https://github.com/soldair/node-qrcode) | 1.5.4 · 2024-08-05 · MIT · 132 | Browser mapping with CommonJS. Use matrix creation only. Ensure CLI, fs and server PNG paths absent from chunks. Test independent decoders, Unicode and capacity. |
| [jsonc-parser](https://registry.npmjs.org/jsonc-parser/3.3.1) | 3.3.1 · 2024-06-24 · MIT · 208 | Conditional named ESM scanner/visitor in worker. Enforce strict JSON grammar, preserve token spelling. Never enable comments or trailing commas. Compare with native validation. |

Before merging each addition inspect release history, provenance, advisories and changelog again, select reviewed versions and commit lockfile in the owning task. Audit the resolved production tree and dev tools, verify integrity, license and redistributable assets, include notices and isolate optional code. No remote CDN or post-install worker fetching in user sessions. Remove rejected dependencies. Bench compressed network delta and peak memory against the release gates.

**Runtime update.** [Windows server advisory](https://github.com/advisories/GHSA-p293-qw3h-jr36), [SVG optimizer advisory](https://github.com/advisories/GHSA-2464-fhr4-w9xw) and [image response advisory](https://github.com/advisories/GHSA-vcvr-r3jv-pc5j) include the pinned release in reported ranges. Confirm actual host and enabled features. The query for sampled 16.5.1 returned no matches. Recheck at execution, choose an actively supported patched 16.x with compatible React, react-dom and eslint-config-next, read its bundled guides, rebuild and retest separately. No assumption that any single advisory fix covers all dependencies.

## Security and private processing

- Treat DOM rendering and parsing as separate boundaries. Never use raw HTML, eval, remote fonts referenced by user files, live PDF embeds or original SVG object URLs. Display names, metadata, JSON and text as React text nodes. Use fixed errors without input excerpts in logs. JSON-LD uses controlled catalog values with less-than characters escaped. Avoid sharing payloads in query strings, clipboard writes without action, persistent caches, service workers, crash reports or console messages.
- SVG input must pass the closed grammar in I05. Rebuild from typed numbers and safe paint values, then rasterize only reconstructed markup in image context. [SVG image restrictions](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image) are defense in depth. No raw fallback. Validate generated tracing and QR output separately against the generated shapes.
- For PDFs, supply bytes only. Package the same-version PDF.js module worker via a literal module URL or a versioned local build copy. Check content type and path under the real host. F11 supplies page selection with no parsing dependency. P04 uses its renderer for counts and validation independently of the P00 writer. Serve required bundled cmaps/fonts/codec assets from fixed same-origin paths. Reject unrecognized resource IDs, avoid input-controlled requests. Set restrictive PDF.js options supported by the selected version, including disabling eval, XFA, automatic URL loading and unnecessary decoders. No viewer, forms, annotation links or document JS. Test the actual worker, fail if a fake worker takes over. Cancel render tasks and destroy loading tasks. Treat copied PDF objects as untrusted even after successful load. Do not claim cleaning or signature preservation. See [PDF.js guidance](https://github.com/mozilla/pdf.js/wiki/Frequently-Asked-Questions).
- Client processing reduces disclosure to servers. Any same-origin third-party script can still access inputs. Keep analytics, session replay and ad scripts out of workspaces. No request may vary with personal content. Suppress spellcheck, autocomplete and autocorrect on sensitive editors where supported. Browser clipboard, downloads, extensions and OS services remain outside ROVE control.
- Start production CSP in report-only on a synthetic staging site without sending raw violation reports to third parties. Baseline default-src 'self', object-src 'none', base-uri 'none', frame-ancestors 'none', form-action 'none', connect-src 'self', img-src 'self' blob:, font-src 'self', worker-src 'self', script-src 'self' plus verified hashes. Use self-hosted styles with narrowly reviewed style attributes for crop transforms and existing UI. No broad script unsafe-inline or unsafe-eval. Verify Next bootstrap/RSC scripts and the inline theme initializer. Prefer per-output static hashes when the host can keep HTML and headers atomic. If impractical, test per-request nonce rendering with caching impacts before changing static generation. [Next CSP guidance](https://nextjs.org/docs/app/guides/content-security-policy). Keep development HMR exceptions separate. Verify PDF codec/WASM requirements before granting any new source. Use no-referrer, nosniff and deny unneeded camera, microphone and location permissions. CSP cannot replace network tests.
- Cleanup means releasing references, never a promise of secure memory erasure. If a parser cannot be bounded or a worker cannot run, display a specific limitation and retain the safe parts of the site.
