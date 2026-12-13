# ROVE v2 · Tool contracts

[Master plan](ROVE_V2_MASTER_PLAN.md) · [Architecture and limits](ROVE_V2_TECHNICAL_ARCHITECTURE.md) · [Intent and links](ROVE_V2_SEO_STRATEGY.md)

## Applies to every entry

B01–B04 are regression contracts covered by F01 and F06. Other IDs map to backlog items. S = confined change, M = shared module plus UI, L = multiple interacting stages, XL = parser or platform uncertainty requiring proof. Each entry inherits all of the following.

- Local processing only. Never transmit or persist inputs, filenames, metadata or results. No remote recovery. Describe limits before starting, expose reset, clear stale results when settings change and clean up on navigation. Keep a successful Blob until removal or replacement. Disable a missing browser capability with a plain-language reason.
- Labeled native inputs, focusable action and keyboard alternative to dragging. Restore focus after removal. Announce useful state changes and errors. Use the same hierarchy in both themes, mobile and desktop. Numerical entries need explicit units and editable alternatives to sliders. Offer manual copy when clipboard access fails.
- Validate before decoding and exporting. Apply the architecture caps. Reject unsupported animations instead of discarding frames. On errors keep safe settings, identify the offending row and suggest a supported format or lower limit. On cancellation invalidate pending work. Batch allows explicit partial results. A single-document operation must finish atomically.
- Each page has an H1 matching its tool name, a unique title below with the ROVE suffix, static instructions, input/output details, privacy explanation, one meaningful limitation and relevant links. Keep editors above long copy. Every acceptance case below also requires the shared [release checks](ROVE_V2_TEST_AND_RELEASE_PLAN.md).

## B01 · PNG to JPG · S

**/tools/png-to-jpg** — Flatten transparency for a JPEG-only form.

- **Interaction.** Choose a PNG, review it on a white or custom color background, convert and compare, then download JPG.
- **Engine and dependencies.** Use the existing convert workspace. Paint an opaque matte before drawing at oriented source dimensions, export JPEG at .92.
- **Controls, privacy and exceptions.** Expose a named color input and hex alternative. Explain alpha loss. Reject unsupported animation and non-PNG content.
- **SEO.** PNG to JPG Converter | ROVE. Choose the background for transparent PNGs.
- **Acceptance.** A transparent patch becomes white by default and approximately the chosen RGB with a custom matte within JPEG tolerance. Dimensions match, MIME is image/jpeg and changing color removes the old link.

## B02 · JPG to PNG · S

**/tools/jpg-to-png** — Get a PNG for editing without another JPEG encoding.

- **Interaction.** Pick JPG or JPEG, preview corrected orientation and download PNG.
- **Engine and dependencies.** Use convert plus native PNG encoder at oriented size. Explain that previously lost detail cannot be restored and output may grow.
- **Controls, privacy and exceptions.** Show both byte counts and announce invalid signatures. Support uppercase suffixes.
- **SEO.** JPG to PNG Converter | ROVE. Explain the size trade-off of converting an existing JPEG.
- **Acceptance.** JPEG and JPG fixtures decode to oriented PNGs with original displayed dimensions. An invalid input yields no result.

## B03 · JPEG to JPG · S

**/tools/jpeg-to-jpg** — Meet a filename extension requirement with no generation loss.

- **Interaction.** Pick JPEG, read the unchanged-content notice and choose Prepare JPG.
- **Engine and dependencies.** Validate signature, dimensions and decodability, then wrap the original bytes in an image/jpeg Blob. Never pass through canvas.
- **Controls, privacy and exceptions.** Keep explicit Prepare wording and state that embedded EXIF and GPS may remain. Offer the metadata tool when available.
- **SEO.** JPEG to JPG Without Re-encoding | ROVE. Explain renaming, metadata retention and unchanged size.
- **Acceptance.** SHA-256 of the saved content matches the input including metadata. A name with multiple dots changes only the final suffix.

## B04 · PNG to SVG · M

**/tools/png-to-svg** — Turn a flat logo into editable paths.

- **Interaction.** Select PNG, choose Low, Medium or High detail, compare the result and save SVG.
- **Engine and dependencies.** Use the existing ImageTracerJS settings in a disposable worker. Limit longest edge to 512 without upscaling. Preserve the 4/8/16 color presets, default 8, viewBox and pathomit 0.
- **Controls, privacy and exceptions.** Label detail and the resolution limit. Inform users that photos lose detail. Reject pathological path counts and blank results with an actionable retry.
- **SEO.** PNG to SVG Vector Tracer | ROVE. Explain vector paths and why simple artwork works best.
- **Acceptance.** A two-color logo yields editable paths, a viewBox, no raster image element or external references. Transparent input renders on the checker. Cancel prevents publication.

## I01 · Image Resizer · M

**/tools/image-resizer** — Fit a pixel or percentage requirement while avoiding distortion.

- **Interaction.** Select a static JPG, PNG or WebP. Switch pixels/percent, edit dimensions, lock ratio by default, or select 800×600, 1280×720 or 1920×1080 bounds. Preview effective dimensions. Choose supported output, quality for lossy and matte if needed.
- **Engine and dependencies.** Use oriented dimensions as source. Locked edits round the derived side once, locked presets contain within bounds. Unlocked stretches with warning. Percent always uses original. High-quality smoothing plus staged reductions for large shrinks within scratch budget. Warn before upscaling.
- **Controls, privacy and exceptions.** Name units and announce computed dimensions on commit. Reject missing, zero, non-finite and unsafe sizes before allocation. Avoid full-size dual previews.
- **SEO.** Resize Images by Pixels or Percentage | ROVE. Show how aspect lock affects exact dimensions.
- **Acceptance.** An oriented 1200×800 display becomes 600×400 at 50% and 800×533 inside 800×600. Unlocked 300×200 exports exactly. Test portrait EXIF, alpha preservation and a rejected huge output.

## I02 · WebP Converter · M

**/tools/webp-converter** — Convert into or out of WebP without choosing the wrong direction.

- **Interaction.** Choose JPG/PNG for WebP, or WebP for JPG/PNG. Show all four supported paths and contextual output choices. Preview matte only when exporting JPEG.
- **Engine and dependencies.** One raster workspace with a direction whitelist. Test decode and actual encoder MIME. Use transparency for WebP/PNG, default .92 for JPEG and .85 for WebP with sliders. PNG has no quality slider.
- **Controls, privacy and exceptions.** Radio/select labels include source and destination. Disable unavailable paths with reason. Reject animated input and silent PNG encoder fallback.
- **SEO.** WebP Converter for JPG and PNG | ROVE. Explain both directions and browser limitations.
- **Acceptance.** All four directions yield correct magic bytes, extensions and dimensions. A transparent patch remains transparent on PNG/WebP and takes the selected matte on JPG. No output when unsupported.

## I03 · Image Compressor · L

**/tools/image-compressor** — Reduce an image to fit an upload limit without a misleading size promise.

- **Interaction.** Add one or up to ten static JPG/JPEG, PNG or WebP files. Choose quality or a maximum of 20/50/100/200/500 KB or custom KB/MB. Choose supported output, matte, and optional resize. Compare preview, actual bytes, dimensions and signed percentage change per row. Download individually or ZIP successes.
- **Engine and dependencies.** Use I01/I02 raster primitives and F07 archive. For lossy targets test high and low quality, bracket and retain best measured passing candidate, see procedure below. For PNG use lossless re-encode, then consented resizing or change format. No artificial PNG quality slider.
- **Controls, privacy and exceptions.** Radio modes and numeric equivalents for sliders. Show progress by file and cancel remaining items. If larger, say so. Offer original when suitable with metadata notice. Reject non-positive targets and flag skipped files independently.
- **SEO.** Compress Images to KB or MB | ROVE. Show the 20 KB and 50 KB workflow and quality limits.
- **Acceptance.** At 50 KB every success is ≤50,000 bytes. An infeasible 0.001 KB target reports infeasible. No shrink without permission. A three-file batch with one invalid item yields two independent files and two correctly named archive entries.

## I04 · Image Cropper · L

**/tools/image-cropper** — Frame an image precisely for a specific aspect ratio.

- **Interaction.** Select a static raster, drag or use numeric x/y/width/height for freeform. Choose 1:1, 4:5, 16:9 or 9:16. Pan and zoom via touch, mouse or buttons. Rotate in 90° steps, reset and export after live preview.
- **Engine and dependencies.** Use react-easy-crop for fixed-ratio gestures if proven. Use a shared rectangle model for numeric and freeform handles. Map preview coordinates to the oriented, rotated full image. Clamp within bounds and round once. Redraw only the small preview during gestures. Export via raster engine.
- **Controls, privacy and exceptions.** Provide keyboard nudges, labeled numeric fields and a visible focus ring. Reset incompatible selections after rotation and announce the change. Reject zero area and unsupported output.
- **SEO.** Crop Images Online | ROVE. Illustrate freeform versus fixed social aspect ratios.
- **Acceptance.** A marked corner survives a known crop after rotation. A 400×500 crop has exact 4:5 output. Freeform keyboard and touch yield identical source rectangles within one pixel. Full-size export is independent of viewport.

## I05 · SVG to PNG · XL

**/tools/svg-to-png** — Rasterize a trusted subset of vector artwork without remote requests.

- **Interaction.** Pick SVG, see a validated preview and derived dimensions. Choose locked or explicit pixels, 1×/2×/4×, transparent or solid background. Show fit behavior and export PNG.
- **Engine and dependencies.** Use the closed SVG pipeline below with the reviewed saxes tokenizer. Resolve absolute pixel dimensions or positive viewBox. If neither supplies a usable size request dimensions. Preserve aspect via centered contain for mismatched ratios. Rasterize reconstructed Blob to bounded canvas.
- **Controls, privacy and exceptions.** Label scale and background, announce unsupported constructs by type without echoing markup. Reject ambiguous dimensions, huge paths, missing geometry, timeout and resource references. Never insert original XML.
- **SEO.** SVG to PNG Converter | ROVE. Publish the exact supported shape and paint subset and scale math.
- **Acceptance.** A 100×60 viewBox at 4× produces 400×240 with requested alpha. Script, DTD, href, CSS, recursive references and oversized geometry fail before preview. Network trace contains no input-directed request.

## I06 · JPG to SVG · M

**/tools/jpg-to-svg** — Trace simple JPEG logos into editable vector shapes.

- **Interaction.** Accept JPG/JPEG. Choose color or monochrome with threshold, adjust detail, compare and export. Explain tracing is approximate for photos and JPEG artifacts may become paths.
- **Engine and dependencies.** Reuse B04 worker and dimensions. Color uses same detail palette. Monochrome maps luminance to two fixed colors before tracing. Use a fixed palette and expose threshold in place of color count. Validate vector output.
- **Controls, privacy and exceptions.** Offer numeric threshold and preview after debounce. Cancel stale renders. Explain blank single-color result or excess output with simpler settings.
- **SEO.** JPG to SVG Vector Tracer | ROVE. Explain JPEG artifacts and monochrome threshold.
- **Acceptance.** A logo creates paths with no embedded bitmap, scripts or external resources. Two-tone mode uses only black and white paint. Threshold shifts a mid-gray region. Cancel and retry work.

## P01 · Image to PDF · L

**/tools/image-to-pdf** — Assemble images into an ordered printable document.

- **Interaction.** Select up to ten static JPG, PNG or WebP images, add/remove/reorder, choose A4, Letter or image-sized paper, portrait/landscape, margins in mm, contain or fill. Preview layout and download one PDF.
- **Engine and dependencies.** Reuse inspected oriented images. Convert mm to points by ×72/25.4. Image-sized uses documented 96 px/in plus margins. Contain centers without clipping. Fill uses centered crop. Flatten onto white, embed freshly encoded images to avoid copying EXIF, release scratch space page by page. Use shared PDF writer.
- **Controls, privacy and exceptions.** Move buttons mirror drag with spoken page position. Show crop warning, reject impossible margins and unreadable items. Do not silently omit a page.
- **SEO.** Convert Images to PDF | ROVE. Compare fit versus fill for scans and photos.
- **Acceptance.** Three colored inputs reordered 3,1,2 reopen as three matching pages. Letter landscape is 792×612 pt. Content respects selected margins within 1 pt. Transparent image and rotated JPEG render correctly.

## P02 · Merge PDF · XL

**/tools/merge-pdf** — Combine documents in the intended order without uploading them.

- **Interaction.** Add 2–10 PDFs. Show per-file and total pages. Reorder by dragging or move buttons, remove and re-add, then merge to one download.
- **Engine and dependencies.** Use the P00 writer selection, approved PDF preflight and page copier. Create a fresh document, append allowed source pages in list order, preserving crop boxes and rotations. Reopen and verify counts. Do not carry source document catalogs.
- **Controls, privacy and exceptions.** Identify the failing row with a fixed reason. Reject encrypted, malformed, signed or unsupported interactive content, limit breaches or fewer than two files. Require explicit removal to continue. No claim to sanitize.
- **SEO.** Merge PDF Files Online | ROVE. Explain document ordering and unsupported structures.
- **Acceptance.** Documents A with two pages and B with one yield B1,A1,A2 after reorder. Independent reader verifies sizes and rotation. Password, signature and corrupt cases produce zero result and allow recovery.

## P03 · Split PDF · L

**/tools/split-pdf** — Extract selected pages or make several smaller documents.

- **Interaction.** Load one PDF, see count and optional lazy thumbnails. Select Extract, Ranges or Every page. Type one-based selections, review output names, save individually or as ZIP.
- **Engine and dependencies.** Share P02 preflight and copy plus F11 selection. Extract concatenates listed pages into one PDF. Ranges makes one PDF per comma group. Every page creates numbered PDFs. See grammar below. Process one output at a time.
- **Controls, privacy and exceptions.** Expose labeled range text and equivalent page toggles, announce selected count and exact invalid group number. Refuse invalid sets before copying. Bound retained outputs.
- **SEO.** Split PDF and Extract Pages | ROVE. Demonstrate range groups versus one combined selection.
- **Acceptance.** On six pages, 1-3,5 yields one four-page extract or two files of three and one. Every page yields six distinct entries. Invalid, repeated and descending ranges block processing.

## P04 · PDF to JPG · XL

**/tools/pdf-to-jpg** — Export selected complete PDF pages as JPEG images.

- **Interaction.** Select one PDF and All or page ranges. Show visible thumbnails only. Choose 72/150/300 DPI or bounded custom resolution and JPEG quality. Review projected pixels and download pages individually or ZIP.
- **Engine and dependencies.** Load PDF.js worker locally and use F11 selection. Use getViewport with scale DPI/72 and page rotation. Render one canvas on white at a time, encode JPEG, release page resources. This rasterizes pages rather than extracting embedded pictures.
- **Controls, privacy and exceptions.** Provide numbered labels and range alternative, announced progress and cancel. Offer lower DPI above pixel cap. Block encrypted, invalid or unsupported rendering, missing worker or assets. Clearly mark incomplete groups.
- **SEO.** Convert PDF Pages to JPG | ROVE. Explain resolution, limits and full-page rasterization.
- **Acceptance.** US Letter at 150 DPI yields 1275×1650. A rotated page swaps dimensions. Selecting 2,4 gives two correctly numbered JPEGs. Cancel stops subsequent renders and an unavailable worker never falls back to remote conversion.

## S01 · Image Metadata Remover · XL

**/tools/image-metadata-remover** — See what a photo may disclose and remove supported embedded metadata.

- **Interaction.** Select a JPEG or PNG. Show detected groups, camera/device and GPS presence, with exact values collapsed. Review removal and retained categories, preview cleaned copy and download after verification.
- **Engine and dependencies.** Use ExifReader locally on bounded bytes plus the segment/chunk policy below. Prefer byte-preserving scan or IDAT copy. If orientation requires transforming pixels, offer an explicit normalized re-encode or stop. Independently re-inspect output.
- **Controls, privacy and exceptions.** Use a readable table with text status. Mask location by default, never use maps or remote lookup. Show no-tags, uncertain parsing and partial coverage distinctly. Never promise anonymity.
- **SEO.** Remove EXIF and GPS Metadata | ROVE. List precisely what is removed and retained by format.
- **Acceptance.** Seeded EXIF GPS, device tags, IPTC, XMP and PNG text disappear as specified. Verify unchanged compressed payload hash where possible and correct orientation after opt-in. Refuse corrupt lengths. Hidden pixel content and filenames are outside scope.

## S02 · Passport Photo Maker · L

**/tools/passport-photo-maker** — Prepare measured portrait prints and repeated copies.

- **Interaction.** Pick photo, choose custom mm or inches or generic 35×45 mm and 2×2 in, position and crop, set DPI (default 300), choose copies, sheet size A4, Letter or 4×6 in, margins and gutters. Preview print layout and export a single PNG or sheet PDF.
- **Engine and dependencies.** Reuse I04 editor and P01 layout. Lock physical ratio. Compute pixels by round(mm × DPI / 25.4). Encode checked PNG pHYs pixels per meter and CRC for density. Use exact PDF point boxes independent of DPI. Tile from usable dimensions, paginate overflow. Matte affects transparent areas only.
- **Controls, privacy and exceptions.** Provide numeric positioning and zoom. Warn on low effective resolution, printer scaling and opaque backgrounds. Never promise acceptance or offer automatic background replacement. Generic sizes only.
- **SEO.** Passport Size Photo Maker | ROVE. Explain DPI and actual-size printing. Link to official requirements only after verification.
- **Acceptance.** 35×45 mm at 300 DPI gives 413×531 px with density within rounding tolerance. 2×2 in is 600². A measured 100%-scale print and independent PDF inspection confirm spacing and count. An oversized cell blocks export.

## G01 · QR Code Generator · M

**/tools/qr-code-generator** — Generate a static scannable code privately.

- **Interaction.** Choose URL, plain text, Wi-Fi, email or phone. Fill only relevant fields. Choose foreground/background, output size and L/M/Q/H correction. Generate, preview, download PNG or SVG, clear.
- **Engine and dependencies.** Use the qrcode browser matrix. Validate HTTP(S) URLs without fetching. Build encoded mailto and tel payloads. Escape Wi-Fi delimiters and backslashes, support WPA/WEP/open and hidden network field. Preserve plain text exactly. Draw integer modules, four-module quiet zone and centered padding. Generate geometry-only SVG.
- **Controls, privacy and exceptions.** Never store, log or show secrets in URL, alt text or filename. Mask password, turn off autocomplete where possible and explain a code contains the credential. Use labeled hex fields. Warn on weak contrast. Refuse over-capacity payload or undersized export.
- **SEO.** Free QR Code Generator | ROVE. Explain static Wi-Fi and URL codes and why scanning reveals the payload.
- **Acceptance.** Independent decoder round-trips all five types including escaped Wi-Fi and Unicode, all correction levels and both outputs. Size is exact, margins intact. Switching type clears sensitive values and old links. No URL preview request.

## D01 · JSON Formatter and Validator · L

**/tools/json-formatter** — Validate and format data without sending it to a service or altering numbers.

- **Interaction.** Paste or open a UTF-8 JSON file. Choose validate, format with 2/4 spaces or tabs, or minify. Highlight first error with line/column, copy output explicitly or download .json. Optional small read-only tree.
- **Engine and dependencies.** Use the approved jsonc-parser strict scanner and grammar validation in a worker. Preserve the original strings, numeric tokens, key order and duplicate members. Change only whitespace between tokens. Avoid lossy parse/stringify. See strictness contract below.
- **Controls, privacy and exceptions.** Label both editors. Provide jump-to-error and text diagnostics without reflecting payloads into HTML or logs. Clear both panes on reset. Report UTF-8 decoding failure, empty input, limits and clipboard denial.
- **SEO.** JSON Formatter and Validator | ROVE. Explain validation, lossless numeric formatting and minifying.
- **Acceptance.** A 20-digit integer, exponent, negative zero, escaped Unicode and duplicate keys survive minification and reformatting unchanged as tokens. Comments and trailing commas fail with positions. Large valid input cancels promptly.

## T01 · Word and Character Counter · M

**/tools/word-counter** — Count multilingual writing and estimate delivery time.

- **Interaction.** Type or paste, see words, characters with and without whitespace, sentences, paragraphs and reading/speaking duration. Choose language where helpful. Copy or clear text.
- **Engine and dependencies.** Segment graphemes and sentences with Intl.Segmenter and words with isWordLike. Exclude whitespace-only graphemes. Normalize line endings for counting only. Count nonblank blocks separated by blank lines. Estimate seconds at 200 reading and 130 speaking words/minute. Debounce and offload large edits.
- **Controls, privacy and exceptions.** Announce only a short settled summary, never every keystroke. Respect composition events and RTL. Disclose approximate fallback and language dependence. No draft storage, raw analytics or automatic copy.
- **SEO.** Word and Character Counter | ROVE. Explain whitespace, grapheme handling and estimated speaking time.
- **Acceptance.** Empty input yields zero throughout. A family emoji counts as one grapheme with Segmenter. Two blocks separated by a blank line count as two. A 200-word sample reads as 1 min. Test CJK, combining marks, nonbreaking spaces, clear and clipboard failure.

## Processing decisions and examples

### I03 · Maximum size is an upper bound

1. Convert decimal KB/MB to whole bytes by flooring ×1,000 or ×1,000,000. Require a finite positive result. Compare actual bytes, not rounded labels. At or below the target with unchanged format/settings offer the original explicitly, including the metadata caveat.
2. Quality mode encodes once. Target mode starts at quality .95 and a visible minimum .40 for JPEG/WebP. If needed run up to six bisection probes, then two nearby samples around the best candidate. Keep the highest tested passing quality at the largest attempted dimensions. Some encoders quantize quality or give non-monotonic sizes. Bound attempts and verify the final Blob. Never claim an optimum.
3. If no acceptable candidate fits, show smallest measured bytes and offer an explicit resize or format change. With resize enabled, try up to three smaller dimensions scaled by min(.9, .95 × sqrt(target / measured)), preserving aspect and respecting a visible minimum long edge (default 320, never upscale). Always redraw from the source. Stop on unchanged size, timeout or cancellation. PNG uses one lossless attempt per size. Report infeasible targets without labeling a larger result as success.
4. Show reduction as 100 × (original − result) / original, including increases. Test mocked encoder plateaus and non-monotonic results alongside real codecs. Never promise the same compressed size across browsers.

### I05 · Static SVG subset

Require well-formed UTF-8 XML with a single SVG root, explicit namespace and bounded positive dimensions. Reject DTDs, processing instructions except the XML declaration, entity declarations, network references, nested documents, unknown namespaces and unknown constructs. Use a streaming XML tokenizer in a disposable worker. Accept only svg, g, path, rect, circle, ellipse, line, polygon and polyline. Permit validated viewBox/size, finite geometry, bounded affine transforms and explicit flat fill/stroke/opacity with a narrow color grammar. Limit accumulated transforms, numeric magnitudes, segment counts and nesting. Reject style, CSS, href, url(), text/fonts, scripts, events, foreignObject, image, use, animation, filters, masks and embedded data. Do not silently drop unsupported artwork. Reconstruct a new static document from typed nodes and verified paths. Rasterize in image context with a deadline. Test a corpus of namespace, encoding and reference variants. If an isolation test fails, keep this tool unpublished.

### P02–P04 · PDF subset and selection

- Inspect in an isolated parser with document and object budgets. Reject encryption including empty-password encryption, invalid structure and out-of-policy features. For copying accept validated plain static page graphs only. Reject signatures, active actions, JavaScript, forms, annotations, attachments, multimedia, linked files and unsupported references reachable from pages or catalog. Require a bounded graph walk with cycle detection, including indirect and compressed objects. Header or string scanning alone cannot prove this. Fail closed on parser repairs or ambiguity. Copying can lose outlines, tags and document metadata. Warn before export. Never describe output as sanitized.
- Use one-based ASCII positive integers and inclusive ascending ranges separated by commas. Whitespace around delimiters is allowed. Preserve group order. Reject empty groups, duplicates, overlaps, invalid endpoints and out-of-bounds indices before expanding. Normalize to zero-based indices only inside adapters. Paginate thumbnails separately from selection. Never silently truncate an all-pages request.
- Layout sheets use floor((usable span + gutter) / (cell span + gutter)) per axis after margins. Reject negative margins, impossible fits and zero copies. Cap copies at 100 and pages at the PDF limit. Build previews from the same point coordinates as final output.

### S01 · Removal policy

First release covers static JPEG and PNG only. Parse segment and chunk structure with strict lengths, CRC where applicable, bounded counts and end markers. Discard trailing unrelated data or refuse ambiguous streams. For JPEG remove EXIF/XMP APP1, IPTC/Photoshop APP13 and COM. Retain validated structural markers and image coding data. For PNG strip eXIf, tEXt, zTXt, iTXt and tIME. Preserve necessary palette, transparency and image data. List any retained color profiles, density or required application markers. Reject ambiguous unknown private chunks, thumbnails or inconsistent profiles unless explicitly handled. Avoid decompressing unneeded metadata. For nontrivial EXIF orientation, strip only after explicit pixel normalization or refuse. Check the output container plus independent metadata reader, including coordinates and embedded previews. Never expose a failed verification as clean. A changed filename or visible text in pixels needs separate user action.

### D01 and T01 · Text integrity

Validate strict JSON including a single root and valid primitives. Reject comments, unescaped controls, extra tokens, invalid numbers, malformed escapes and trailing commas. Allow one file BOM with a notice. Validate depth/token/output budgets incrementally. Use token offsets for errors, report one-based line and UTF-16 column with CRLF counted as one newline. Warn on duplicate decoded keys without merging them. Never execute input or merge keys into application state. Tree view is optional below 64 KiB with bounded expansion. Copy and download the actual displayed output.

Use [Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/Segmenter) with an explicit language choice or browser locale. Where absent, label counts approximate, use code points, whitespace-delimited tokens and conservative sentence boundaries. Keep original text for copy. Ignore stale worker results by revision. Do not compare dictionary-dependent counts across engines without recording locale and engine.
