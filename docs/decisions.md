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
