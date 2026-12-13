import { expect, test } from "@playwright/test";
import { tools } from "../lib/image-tools";
import { PDFDocument } from "pdf-lib";
import { pages } from "../lib/jobs";
test("directory and selection", async ({ page }) => {
  expect(new Set(tools.map((t) => t.slug)).size).toBe(50);
  expect(pages("1-3,5", 5)).toEqual([[0, 1, 2], [4]]);
  expect(() => pages("2-4,4", 5)).toThrow();
  await page.goto("/tools");
  await expect(page.locator(".toolcard")).toHaveCount(50);
  await page.getByRole("searchbox").fill("compressor");
  await expect(page.locator(".toolcard")).toHaveCount(1);
});
for (const { slug, name } of tools.filter(
  (t) =>
    t.workspace === "editor" ||
    (t.workspace === "files" &&
      ![
        "application-photo",
        "pdf-studio",
        "pdf-editor",
        "pdf-to-png",
        "pdf-to-text",
        "compress-pdf",
      ].includes(t.slug)),
))
  test(slug, async ({ page, browserName }) => {
    const leaks: string[] = [];
    page.on("request", (r) => {
      if (
        r.url().startsWith("http") &&
        (!r.url().startsWith("http://127.0.0.1:") ||
          r.method() !== "GET" ||
          r.url().includes("canary"))
      )
        leaks.push(r.url());
    });
    page.on("pageerror", (e) => console.log(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 160));
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tools/" + slug);
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await page.waitForTimeout(350);
    if (slug === "word-counter" || slug === "json-formatter" || slug === "qr-code-generator") {
      await page
        .locator("textarea")
        .first()
        .fill(
          slug === "word-counter"
            ? "hello canary"
            : slug === "qr-code-generator"
              ? "https://example.invalid/canary"
              : '{"canary":12345678901234567890}',
        );
      if (slug === "word-counter") await expect(page.locator("output")).toContainText("2 words");
      else await expect(page.locator("a[download]").first()).toBeVisible();
    } else {
      const pdf = ["merge-pdf", "split-pdf", "pdf-to-jpg"].includes(slug);
      const jpeg = /^(jpg|jpeg)-/.test(slug);
      const svg = slug === "svg-to-png",
        mimeType = pdf
          ? "application/pdf"
          : svg
            ? "image/svg+xml"
            : jpeg
              ? "image/jpeg"
              : "image/png";
      const doc = await PDFDocument.create();
      doc.addPage([100, 160]);
      doc.addPage([120, 160]);
      const buffer = pdf
        ? Buffer.from(await doc.save())
        : svg
          ? Buffer.from(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><rect width="20" height="20" fill="blue"/></svg>',
            )
          : Buffer.from(
              await page.evaluate((type) => {
                const c = document.createElement("canvas");
                c.width = 160;
                c.height = 120;
                c.getContext("2d")!.fillRect(0, 0, 100, 100);
                return c.toDataURL(type).split(",")[1];
              }, mimeType),
              "base64",
            );
      const f = {
        name: "canary." + (pdf ? "pdf" : svg ? "svg" : jpeg ? "jpeg" : "png"),
        mimeType,
        buffer,
      };
      await page
        .locator("input[type=file]")
        .setInputFiles(slug === "merge-pdf" ? [f, { ...f, name: "b.pdf" }] : [f]);
      try {
        const submit = page.locator("button[type=submit]");
        await expect(submit).toBeEnabled();
        if (slug.includes("crop") || slug.includes("passport")) await page.waitForTimeout(700);
        await submit.click();
        const archive = slug === "webp-converter" && browserName === "firefox";
        if (archive) await page.getByRole("button", { name: "Prepare WebP ZIP" }).click();
        const link = archive
          ? page.locator('a[download="rove.zip"]')
          : page.locator("a[download]").first();
        await expect(link).toBeVisible();
        const event = page.waitForEvent("download");
        await link.click();
        const download = await event;
        const bytes = (await import("node:fs")).readFileSync(await download.path());
        expect(bytes.length).toBeGreaterThan(0);
        if (slug === "webp-converter") {
          const entries = archive
            ? (await import("fflate")).unzipSync(bytes)
            : { [download.suggestedFilename()]: bytes };
          expect(Object.keys(entries)).toEqual([expect.stringMatching(/\.webp$/i)]);
          const image = Buffer.from(Object.values(entries)[0]);
          expect(image.subarray(0, 4).toString()).toBe("RIFF");
          expect(image.subarray(8, 12).toString()).toBe("WEBP");
        }
        if (slug === "jpeg-to-jpg") expect(bytes.equals(buffer)).toBe(true);
        if (slug.endsWith("svg")) expect(bytes.toString()).toContain("<path");
        if (slug.endsWith("pdf"))
          expect((await PDFDocument.load(bytes)).getPageCount()).toBe(
            slug === "merge-pdf" ? 4 : slug === "split-pdf" ? 2 : 1,
          );
        if (slug.endsWith("jpg")) expect(bytes.readUInt16BE(0)).toBe(0xffd8);
        if (slug.endsWith("png")) expect(bytes.subarray(1, 4).toString()).toBe("PNG");
      } catch (e) {
        console.log((await page.locator("main").innerText()).slice(0, 440));
        throw e;
      }
    }
    expect(leaks).toEqual([]);
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBeTruthy();
  });
