# ROVE

ROVE is a technology company building practical tools for everyday digital tasks. This repository contains the company website and its tools directory.

## Local development

Install the locked dependencies with `npm ci`, then run `npm run dev`. Open [localhost:3000](http://localhost:3000). Run `npm run lint` and `npx tsc --noEmit` to check changes. Run `npm run build` to verify production compilation. Next.js fetches the configured Google fonts during compilation.

## V2 verification and configuration

Use Node 24 and the locked packages. Run a production build and start the site with `npm run start -- --hostname 127.0.0.1`. In another terminal run `npm test -- --workers=2`. Playwright needs Chromium installed or CHROME_PATH set to a local Chrome executable. TEST_URL defaults to http://127.0.0.1:3000. The browser suite uses synthetic inputs. Keep this server off public networks.

Run `npm run test:budgets` on the production output for HTML inventory, social previews, metadata uniqueness and compressed initial script limits. For additional engines install the matching Playwright browsers and run `npm test -- --browser=firefox` or `npm test -- --browser=webkit` with CHROME_PATH unset.

Set ROVE_ORIGIN to the approved HTTPS origin without a trailing slash **before building for public search**. Without an origin, robots disallows crawling, metadata requests no indexing and the sitemap is empty. Never set the public origin for previews. Rebuild to change it. Host the static PDF worker with the matching build. Review [release criteria](docs/v2/ROVE_V2_TEST_AND_RELEASE_PLAN.md) before promotion.

The WebP converter offers **Prepare WebP ZIP** for a single WebP up to 32 MiB. If the browser does not save the image directly, prepare and download the ZIP, then extract the image. Firefox automation uses this fallback. Direct saving in Firefox needs separate verification.

## Project context

- [Vision](docs/vision.md) describes the current product direction.
- [Roadmap](docs/roadmap.md) tracks shipped work and open choices.
- [Decision log](docs/decisions.md) records scope, rationale, and implementation context.
- [Principles](docs/principles.md) and [Design system](docs/design-system.md) guide changes.
- [Previous visualizer concepts](docs/visualizers.md) preserve the earlier roadmap for historical context.
