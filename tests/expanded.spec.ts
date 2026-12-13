import { test, expect, type Page } from "@playwright/test";
import { tools } from "../lib/image-tools";
import { PDFDocument, PDFName } from "pdf-lib";
import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";
const additions = tools.slice(19);
async function download(page: Page, selector = "a[download]") {
  await expect(page.locator(selector).first()).toBeVisible();
  const done = page.waitForEvent("download");
  await page.locator(selector).first().click();
  return readFileSync(await (await done).path());
}
async function picture(page: Page) {
  const buffer = Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 500;
      c.height = 400;
      const g = c.getContext("2d")!;
      g.fillStyle = "#ff0000";
      g.fillRect(0, 0, 500, 400);
      return c.toDataURL().split(",")[1];
    }),
    "base64",
  );
  return { name: "canary.png", mimeType: "image/png", buffer };
}
async function movie(page: Page) {
  return Buffer.from(
    await page.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 120;
      c.height = 90;
      const stream = c.captureStream(10);
      const rec = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8" });
      const blobs: Blob[] = [];
      rec.ondataavailable = (e) => blobs.push(e.data);
      const done = new Promise<void>((resolve) => {
        rec.onstop = () => resolve();
      });
      rec.start(150);
      for (let i = 0; i < 30 && (i < 6 || !blobs.length); i++) {
        c.getContext("2d")!.fillRect(i, 0, 10, 90);
        await new Promise((r) => setTimeout(r, 80));
      }
      rec.stop();
      await done;
      return Array.from(new Uint8Array(await new Blob(blobs).arrayBuffer()));
    }),
  );
}
async function documentFile() {
  const pdf = await PDFDocument.create();
  pdf.addPage([144, 190]).drawText("Test", { x: 10, y: 100, size: 12 });
  pdf.addPage([152, 200]);
  return { name: "canary.pdf", mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) };
}
test("homepage, stories and collections", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Stay curious.");
  for (const cover of await page.locator(".cover").all()) {
    await cover.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await page.getByRole("link", { name: "Explore Rove Tools" }).click();
  await page.getByRole("button", { name: "Studios" }).click();
  await expect(page.locator(".toolcard")).toHaveCount(7);
  await page.getByRole("button", { name: "Workflows" }).click();
  await expect(page.locator(".toolcard")).toHaveCount(6);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("searchbox")).toBeFocused();
});
for (const t of additions)
  test(t.slug, async ({ page, browserName }) => {
    const { slug, workspace } = t;
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (req) => {
      if (
        req.url().startsWith("http") &&
        (!req.url().startsWith("http://127.0.0.1:") ||
          req.method() !== "GET" ||
          req.url().includes("canary"))
      )
        errors.push(req.url());
    });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/tools/" + slug);
    await expect(page.getByRole("heading", { name: t.name, exact: true })).toBeVisible();
    const form = page.locator(".converter");
    const pick = page.locator("input[type=file]");
    const result = page.locator("textarea[readonly]");
    const submit = page.locator("button[type=submit]");
    if (workspace === "visual") {
      await pick.setInputFiles(await picture(page));
      await expect(page.locator(".visual-preview")).toBeVisible();
      if (slug === "image-palette") await expect(form).toContainText("#FF0000");
      else {
        if (slug === "photo-editor") await page.getByText("Rotate 90°").click();
        await submit.click();
        const data = await download(page);
        if (slug === "carousel-splitter") {
          const zip = unzipSync(data);
          expect(Object.keys(zip)).toHaveLength(3);
          expect(Buffer.from(zip["slide-01.png"]).readUInt32BE(16)).toBe(167);
        } else {
          expect(data.subarray(1, 4).toString()).toBe("PNG");
          expect(data.readUInt32BE(16)).toBe(
            slug === "social-image-maker"
              ? 1080
              : slug === "photo-editor"
                ? 400
                : slug === "screenshot-studio"
                  ? 620
                  : 500,
          );
          if (slug === "screenshot-studio") {
            await form.getByRole("link", { name: "Image Resizer" }).click();
            await expect(page).toHaveURL(/image-resizer$/);
            await expect(page.getByLabel("Width (px)")).toHaveValue("620");
          }
        }
      }
    } else if (workspace === "files") {
      const app = slug === "application-photo";
      await pick.setInputFiles(app ? await picture(page) : await documentFile());
      if (slug === "pdf-studio") {
        await page.getByText("Down", { exact: true }).first().click();
        await page.getByText("Rotate", { exact: true }).first().click();
      }
      if (slug === "pdf-editor") await page.getByLabel("Text to add").fill("Sample");
      await submit.click();
      const data = await download(page);
      if (app) {
        expect(data.length).toBeLessThanOrEqual(50000);
        expect(data.readUInt16BE(0)).toBe(0xffd8);
      } else if (slug === "pdf-to-text") expect(data.toString()).toContain("Test");
      else if (slug === "pdf-to-png") expect(data.subarray(1, 4).toString()).toBe("PNG");
      else {
        const doc = await PDFDocument.load(data);
        expect(doc.getPageCount()).toBe(2);
        if (slug === "pdf-studio") {
          expect(doc.getPage(0).getRotation().angle).toBe(90);
          expect(doc.getPage(0).getWidth()).toBe(152);
        }
      }
    } else if (workspace === "archive") {
      const f = await picture(page);
      await pick.setInputFiles(f);
      if (slug === "zip-creator") {
        await page.getByText("Create ZIP", { exact: true }).click();
        expect(
          Buffer.from(unzipSync(await download(page))["canary.png"]).equals(f.buffer),
        ).toBeTruthy();
      } else {
        await page.getByText("Inspect file", { exact: true }).click();
        await expect(result).toHaveValue(/PNG[\s\S]*SHA-256/);
      }
    } else if (workspace === "writing") {
      const box = page.locator("textarea").first();
      if (slug === "csv-studio") {
        await box.fill('city,visits\n"Mumbai, India",4\nLondon,2');
        await page.getByLabel("Filter rows").fill("Mumbai");
        expect(JSON.parse((await download(page, 'a[download="table.json"]')).toString())).toEqual([
          { city: "Mumbai, India", visits: "4" },
        ]);
      } else if (slug === "markdown-editor") {
        await box.fill("# canary\n![no](https://example.invalid/canary)");
        await expect(page.locator(".markdown-preview h2")).toHaveText("canary");
        await expect(page.locator(".markdown-preview img")).toHaveCount(0);
      } else if (slug === "diff-checker") {
        await box.fill("old");
        await page.getByLabel("Revised").fill("new");
        await expect(result).toHaveValue("- old\n+ new");
      } else if (slug === "regex-tester") {
        await box.fill("canary17");
        await page.getByLabel("Pattern").fill("[0-9]+");
        await page.getByText("Run test").click();
        await expect(result).toHaveValue(/Index 6/);
      } else if (slug === "base64-converter") {
        await box.fill("canary ✓");
        await expect(result).toHaveValue(Buffer.from("canary ✓").toString("base64"));
      } else if (slug === "url-toolkit") {
        await box.fill("https://example.org/?id=1&utm_medium=canary");
        await expect(result).toHaveValue("https://example.org/?id=1");
      } else {
        await box.fill(" hi  canary \n\n");
        await expect(result).toHaveValue("hi canary");
      }
    } else if (workspace === "quick") {
      if (slug === "timestamp-converter") {
        await page.getByLabel("Unix timestamp").fill("0");
        await expect(form.locator("output")).toContainText("1970-01-01");
      } else if (slug === "unit-converter") {
        await page.getByLabel("Value").fill("10");
        await expect(form.locator("output")).toContainText("6.2137");
      } else if (slug === "aspect-ratio") {
        await page.getByLabel("Target width").fill("640");
        await expect(form.locator("output")).toContainText("640 × 360");
      } else {
        await form.locator(".action").click();
        const value = await result.inputValue();
        if (slug === "uuid-generator") expect(value.split("\n")).toHaveLength(5);
        else expect(value.length).toBe(20);
      }
    } else if (workspace === "design") {
      await form.locator("input:not([type])").first().fill("#000000");
      await expect(form).toContainText(
        slug === "color-picker"
          ? "rgb(0, 0, 0)"
          : slug === "gradient-generator"
            ? "linear-gradient(120deg, #000000"
            : "21.00:1",
      );
    } else if (workspace === "invoice") {
      await page.getByLabel("From").fill("Seller");
      await page.getByLabel("Bill to").fill("Buyer");
      await page.getByLabel("Description").fill("Design");
      await page.getByLabel("Unit price").fill("25.90");
      await page.getByLabel("Quantity").fill("2");
      await page.getByLabel("Tax (%)").fill("10");
      await expect(form.locator("output")).toContainText("56.98");
      await page.evaluate(() => {
        window.print = () => (document.body.dataset.printed = "true");
      });
      await submit.click();
      await expect(page.locator("body")).toHaveAttribute("data-printed", "true");
    } else if (workspace === "video") {
      if (browserName === "chromium") {
        await pick.setInputFiles({
          name: "canary.webm",
          mimeType: "video/webm",
          buffer: await movie(page),
        });
        await page.getByText("Capture frame").click();
        expect((await download(page)).readUInt32BE(16)).toBe(120);
      } else {
        await pick.setInputFiles(await picture(page));
        await expect(form.locator("[role=alert]")).toBeVisible();
      }
    } else throw Error("Missing exercise for " + slug);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBeTruthy();
  });

test("PDF Studio refuses nonempty annotations", async ({ page }) => {
  const pdf = await PDFDocument.create();
  const p = pdf.addPage([300, 300]);
  const note = pdf.context.register(
    pdf.context.obj({ Type: "Annot", Subtype: "Text", Rect: [1, 1, 10, 10] }),
  );
  p.node.set(PDFName.of("Annots"), pdf.context.obj([note]));
  await page.goto("/tools/pdf-studio");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "note.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await pdf.save()),
    });
  await page.getByRole("button", { name: "Save PDF" }).click();
  await expect(page.locator("main [role=alert]")).toContainText("plain static PDFs");
  await expect(page.locator("a[download]")).toHaveCount(0);
});
test("invalid inputs clear Base64 results and clipboard actions", async ({ page }) => {
  await page.goto("/tools/base64-converter");
  const input = page.locator("textarea").first();
  await input.fill("example");
  await expect(page.locator("a[download]")).toBeVisible();
  await page.getByRole("combobox").selectOption("Decode");
  await input.fill("*");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await expect(page.locator("main [role=alert]")).toBeVisible();
});
test("invalid regular expression can be corrected", async ({ page }) => {
  await page.goto("/tools/regex-tester");
  await page.getByLabel("Test text").fill("Sample");
  await page.getByLabel("Pattern").fill("[");
  await page.getByText("Run test").click();
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await page.getByLabel("Pattern").fill("S");
  await page.getByText("Run test").click();
  await expect(page.locator("textarea[readonly]")).toHaveValue(/Index 0/);
});
