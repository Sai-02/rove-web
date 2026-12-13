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

## Future work

- [ ] Evaluate PDF to PNG as a separate document utility.
See the [decision log](decisions.md) for the rationale and [visualizer concepts](visualizers.md) for the previous product direction.
