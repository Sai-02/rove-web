# Roadmap

## Current foundation

- [x] Introduce ROVE as a technology company on the homepage.
- [x] Add a homepage Tools section and a dedicated directory at `/tools`.
- [x] Retire the React Hooks Visualizer preview from the public site.

## Image tools

- [x] Release PNG to JPG, JPG to PNG, JPEG to JPG, and PNG to SVG.
- [x] Keep processing on-device and provide previews and local downloads.

## V2 local implementation

- [x] Expand the catalog to 19 tools with category filtering, search, instructions and related links.
- [x] Add image resizing, cropping, compression, WebP, SVG rendering, JPG tracing, metadata removal and photo print layouts.
- [x] Add PDF generation, merging, splitting and JPEG rendering for supported documents.
- [x] Add local QR generation, JSON formatting and multilingual text counts.
- [x] Add a production browser regression suite with generated fixtures.
- [ ] Certify parser limits, accessibility and performance across real mobile devices and supported browsers.
- [ ] Verify the production origin, publisher details, hosting policy and release/rollback procedure before public launch.

See [implementation scope](decisions.md) and the [V2 release plan](v2/ROVE_V2_TEST_AND_RELEASE_PLAN.md).

## Rove 50 · local implementation

- [x] Introduce the company through the Stay curious homepage and curated Instagram topics. Keep the interactive comparison and make the tools directory directly accessible.
- [x] Add 31 workspaces including PDF to PNG. See the [catalog and build plan](ROVE_50.md).
- [x] Add Studios and Workflows filters, keyboard search and direct handoff of supported image results.
- [x] Extend the browser suite and production page checks to cover the expanded catalog.

## Future work

- [ ] Review story artwork and add verified Instagram post links when available.
- [ ] Validate demand and repeat use with feedback before expanding the catalog or monetizing.
- [ ] Complete V2 release checks with special attention to large file processing, video codecs, print layout and mobile memory.

See the [decision log](decisions.md) for the rationale and [visualizer concepts](visualizers.md) for the previous product direction.
