# ROVE v2 · Discovery, search and measurement

[Master plan](ROVE_V2_MASTER_PLAN.md) · [Feature copy and behavior](ROVE_V2_FEATURE_SPECIFICATIONS.md) · [Release checks](ROVE_V2_TEST_AND_RELEASE_PLAN.md)

## What research supports

A qualitative search and public-page review on 13 December 2026 surfaced the following competing offers. These observations are about visible positioning. They establish neither rankings by market nor measured product performance or proof of competitor privacy. No keyword volumes, forecasts or revenue estimates are available.

| Intent sampled | Public examples | ROVE hypothesis to test |
|---|---|---|
| Compress image to 20 KB, JPG to 50 KB | [Ripify](https://ripify.co/image/compress-to-20kb) targets one size. [Glow](https://glowyou.app/compress-image/) groups presets. | Show sizes on one editor with real byte verification, clear failures and consent before shrinking. |
| Resize image online, change format | [iLoveIMG](https://www.iloveimg.com/help/documentation) organizes multiple image actions. [CloudConvert](https://cloudconvert.com/webp-to-jpg) has a specific direction and a [WebP hub](https://cloudconvert.com/webp-converter). | Lead with the local task, use named directions and visible defaults. One WebP workspace can satisfy both directions initially. |
| Merge PDF online, split PDF, PDF to JPG | [iLovePDF split](https://www.ilovepdf.com/split_pdf), [merge guide](https://www.ilovepdf.com/blog/how-to-merge-pdf-files) and [tool documentation](https://www.ilovepdf.com/help/documentation) distinguish these jobs. | Separate pages for rearranging documents, extracting ranges and rendering pages with DPI. |
| Remove EXIF, prepare passport size photo | [ExifSafe](https://www.exifsafe.com/) and [TryDocsy](https://trydocsy.com/image/passport-photo-maker) market removal and sheet creation. | Demonstrate verified removal scope, exact print geometry and transparent limits. |
| Generate QR code, format JSON, count words | [QR Forge](https://www.qrforge.co/), [JSON Formatter](https://jsonformatter.org/tools) and [WordCounter](https://wordcounter.net/) compete with specialized controls. | Static codes, numeric-token-safe formatting and multilingual counting give users concrete reasons to choose a tool. |

## Route inventory and link graph

All paths are lowercase with no final slash except /. Each proposed page requires working functionality and distinct copy. Title stems and content angles are in the feature specifications. Use the related IDs below in priority order when published.

| Path | Category | Primary intent / title stem | Related IDs |
|---|---|---|---|
| /tools/png-to-jpg | image | PNG to JPG Converter | jpg-to-png, png-to-svg, image-compressor |
| /tools/jpg-to-png | image | JPG to PNG Converter | png-to-jpg, jpeg-to-jpg, webp-converter |
| /tools/jpeg-to-jpg | image | JPEG to JPG Without Re-encoding | jpg-to-png, image-metadata-remover, image-compressor |
| /tools/png-to-svg | image | PNG to SVG Vector Tracer | jpg-to-svg, svg-to-png, png-to-jpg |
| /tools/image-resizer | image | Resize Images by Pixels or Percentage | image-cropper, image-compressor, webp-converter |
| /tools/webp-converter | image | WebP Converter for JPG and PNG | png-to-jpg, jpg-to-png, image-compressor |
| /tools/image-compressor | image | Compress Images to KB or MB | image-resizer, webp-converter, image-metadata-remover |
| /tools/image-cropper | image | Crop Images Online | image-resizer, passport-photo-maker, image-compressor |
| /tools/svg-to-png | image | SVG to PNG Converter | png-to-svg, jpg-to-svg, image-resizer |
| /tools/jpg-to-svg | image | JPG to SVG Vector Tracer | png-to-svg, svg-to-png, image-cropper |
| /tools/image-to-pdf | pdf | Convert Images to PDF | merge-pdf, split-pdf, passport-photo-maker |
| /tools/merge-pdf | pdf | Merge PDF Files Online | split-pdf, image-to-pdf, pdf-to-jpg |
| /tools/split-pdf | pdf | Split PDF and Extract Pages | merge-pdf, pdf-to-jpg, image-to-pdf |
| /tools/pdf-to-jpg | pdf | Convert PDF Pages to JPG | split-pdf, merge-pdf, image-to-pdf |
| /tools/image-metadata-remover | image | Remove EXIF and GPS Metadata | jpeg-to-jpg, image-compressor, image-resizer |
| /tools/passport-photo-maker | image | Passport Size Photo Maker | image-cropper, image-to-pdf, image-resizer |
| /tools/qr-code-generator | general | Free QR Code Generator | json-formatter, word-counter |
| /tools/json-formatter | developer | JSON Formatter and Validator | word-counter, qr-code-generator |
| /tools/word-counter | text | Word and Character Counter | json-formatter, qr-code-generator |

- **/** retains company introduction, interactive showcase, the About anchor and four curated links. Use “Featured” for editorial picks. Only claim popularity if backed by reliable aggregate use. Broaden image-only hero copy when other categories ship. Keep a clear path to /tools.
- **/tools** is the catalog. Render grouped links in initial HTML, add local case-insensitive search over titles, aliases, abbreviations and supported formats. Combine one category filter with the query, show count and empty-state reset, Escape clears search, Tab reaches results in order. Keep focus on controls. Search terms remain in memory, out of URLs and analytics. At 100 tools budget the serialized index, measure filtering and paginate with crawlable links only if necessary.
- **/tools/category/image** and **/tools/category/pdf** become indexable at three or more published entries plus unique decision guidance. Example: choosing between resize, compression and cropping, or split versus render. Defer **/tools/category/developer**, **/tools/category/text** and **/tools/category/general** until each qualifies. Use directory sections and filters meanwhile. Return 404 for unavailable hub paths. No empty categories.
- Keep Tools, About and theme buttons in the shared header. Avoid a mega-menu and persisted recent-tool history. Responsive cards align to one, two and four columns. Breadcrumb Home → Tools → eligible hub → tool. Omit absent hub from both HTML and schema. Link top tasks in a category and surface 2–3 sensible next actions per tool. If only one sensible neighbor exists, use the directory rather than an unrelated promotion. Links never transfer input.
- **/privacy** needs accurate operator and hosting disclosures before publication. Keep /#about. Add /about only for a substantive company page while retaining the anchor for old links. Plan /contact and /terms with owner-supplied details and /cookies where appropriate before monetization. Do not fabricate operators, addresses or compliance statements.

## Publishing contract

1. Require an approved production HTTPS origin in release configuration. Fail production build on an unset or preview origin. Derive metadataBase and canonical URLs there, never from untrusted host headers. Existing async generateMetadata reads only approved definitions. Return a full title exactly once, unique description, canonical, OG title/description/url and locally served branded social image with alt text. Choose an actual 1200×630 asset and verify sharing previews. Root defaults should not overwrite page canonicals.
2. Sample title “Compress Images to KB or MB | ROVE”. Description “Set a maximum size like 20 KB or 50 KB, compare the result and download it. Compression runs in your browser.” H1 “Image Compressor”. Place size presets in the control, add a worked explanation at #target-size and link the resizer when resolution is limiting. No autogenerated size pages. For WebP include explicit headings for JPG to WebP, PNG to WebP, WebP to JPG and WebP to PNG with distinct alpha guidance. Use fragments to focus controls. No extra indexable direction variants until a separate workflow and real demand justify one.
3. Serve the useful editor first, then a short example, supported file types and ceilings, 2–4 task-specific steps, a practical caveat, privacy, optional visible answers and related links. Explain when bytes or metadata survive JPEG renaming. Clearly distinguish PDF pages from embedded image extraction. No generic FAQ padding, manufactured ratings, guarantees or keyword lists. Compare overlap during editorial review against [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies).
4. Emit [BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) for real visible navigation. Organization and WebSite on the homepage only when publisher facts are verified. Optional WebApplication schema only for accurate visible fields. No invented reviews or FAQ rich-result promises. Serialize only trusted catalog content with angle-bracket escaping. Check schema and CSP together.
5. Use app/sitemap.ts and app/robots.ts per installed Next metadata file conventions. Generate one sitemap from published pages including /, /tools, live tools and eligible hubs. At full scope expect 23 core URLs before policy pages. Include lastModified only for actual material revisions. Omit fragments, search states, draft tools, duplicates, redirects and error URLs. Reference absolute sitemap in robots and allow public assets. Canonicalize inert tracking parameters to clean paths, redirect durable aliases individually, use real 404s for unknown slugs. Avoid taking sensitive input via GET. Limit preview access and send noindex on preview responses. Robots alone is not access control.
6. Before launch crawl the built site without JS, compare sitemap paths, internal links, status codes, canonical hosts, titles, descriptions, H1s, images and OG cards. Verify ownership via the authorized Search Console account after deployment. Submit the sitemap, inspect each route type, review exclusions, duplicate canonicals, performance and mobile rendering. Monitor impressions, clicks, CTR and query clusters by page weekly at first. Review changes over comparable 28-day windows, recording publication dates. Group queries by intent before sharing. Avoid conclusions from tiny samples.

Reference [Next metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images), [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Minimal measurement contract

Start with Search Console and available aggregate path counts only after reviewing log retention. Omit user identifiers and query strings. No production event collector in this release. Implement test-only observers for the following potential events at the job boundary. Any future collection requires updated disclosures and an approved privacy review including network identifiers.

| Allowed event | Exact additional properties beyond enum tool_id and event | Meaning |
|---|---|---|
| tool_view | none | Once per visible tool navigation |
| tool_start | none | Explicit run or first meaningful interaction for a live editor |
| tool_success | duration_bucket | One usable terminal result, once per run |
| tool_failure | fault from the closed Fault enum, duration_bucket | Terminal failure without usable output |
| tool_cancel | none | User interruption, separate from failure |
| tool_partial | duration_bucket | Some batch results, once |
| download_click | kind from single or archive | Download intent. Browsers do not reliably confirm a saved file. |

Duration buckets under 1 s, 1–5 s, 5–15 s and over 15 s. For live editors count one session from first nonempty input to first settled result or clear. No per-keystroke events. Drop unknown properties and arbitrary strings at source and receiver. No page URL, referrer, location, file type derived from a file, sizes, filenames, exact counts, free text, QR type, document data, raw errors, stack traces, persistent IDs or fingerprinting. Use short-lived aggregate counters only if approved. Keep repeat usage unmeasured. Terminal counts divided by starts approximate processing success. Clicks per success may exceed one. Never call it a save rate. Use failures to prioritize compatibility, slow buckets for worker improvements and impressions with weak CTR to review intent and titles.

## Revenue readiness

Ship no ads, empty slots, consent vendor, paywalls or affiliate links in v2. Keep one optional layout boundary after editorial content, outside the workspace and primary actions. Future trials should start on informational pages only. Reserve responsive dimensions before rendering, clearly label ads, avoid sticky mobile overlays, disguised controls and shifting download targets. Any third-party runtime sharing the workspace origin requires renewed risk analysis including client-side navigation. Prefer a separate document boundary without ad code on tools. Block release if test inputs reach a third party.

Before applying, review original content, operator transparency, navigability, policy pages, hosting logs, cookie behavior and region-specific consent with qualified advice. Check current [AdSense policy guidance](https://support.google.com/adsense/answer/3394713?hl=en) and [placement policies](https://support.google.com/adsense/answer/1346295?hl=en). Approval is not assumed. Later evaluate an optional ad-free experience, larger local batch workflows within device limits, advanced creator exports or clearly disclosed relevant affiliate resources. Preserve the free core and avoid account requirements for everyday use.
