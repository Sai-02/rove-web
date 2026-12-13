import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { join } from "node:path";
const root = ".next/server/app";
const pages = [
  "index",
  "tools",
  "privacy",
  ...readdirSync(join(root, "tools"), { recursive: true })
    .filter((f) => f.endsWith(".html"))
    .map((f) => "tools/" + f.slice(0, -5)),
];
assert.equal(pages.length, 55, "expected 50 tools, 2 categories, home, privacy and directory");
const titles = new Set(),
  descriptions = new Set();
for (const file of pages) {
  const html = readFileSync(join(root, file + ".html"), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1],
    desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), file + " duplicate or missing title");
  assert.ok(desc && !descriptions.has(desc), file + " duplicate or missing description");
  assert.ok(html.includes('property="og:image"'), file + " missing social image");
  titles.add(title);
  descriptions.add(desc);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, file + " expected one h1");
  if (process.env.ROVE_ORIGIN)
    assert.ok(
      html.includes(
        'rel="canonical" href="' +
          process.env.ROVE_ORIGIN +
          "/" +
          (file === "index" ? "" : file.replaceAll("\\", "/")) +
          '"',
      ),
      "Check canonical: " + file,
    );
  const scripts = new Set(
    [...html.matchAll(/<script[^>]+src="\/_next\/(.*?\.js)"/g)].map((m) => m[1]),
  );
  const bytes = [...scripts].reduce(
    (total, p) => total + gzipSync(readFileSync(join(".next", p))).length,
    0,
  );
  assert.ok(
    bytes > 0 && bytes <= (["index", "tools"].includes(file) ? 210 : 240) * 1024,
    file + " initial script budget exceeded",
  );
  console.log(file, Math.ceil(bytes / 1024), "KiB gzip in initial script tags");
}
