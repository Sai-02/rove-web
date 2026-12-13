import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { unzipSync } from "fflate";
test("SVG references and active content are refused", async ({ page }) => {
  await page.goto("/tools/svg-to-png");
  let sent = false;
  await page.route("https://example.invalid/**", (route) => {
    sent = true;
    return route.abort();
  });
  await page.locator("input[type=file]").setInputFiles({
    name: "test.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg width="20" height="20"><image href="https://example.invalid/file"/></svg>',
    ),
  });
  await page.locator("button[type=submit]").click();
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
  expect(sent).toBe(false);
});
test("split, verify archive contents and reject duplicate ranges", async ({ page }) => {
  await page.goto("/tools/split-pdf");
  const d = await PDFDocument.create();
  for (const w of [100, 200, 300]) d.addPage([w, 400]);
  await page.locator("input[type=file]").setInputFiles({
    name: "sample.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await d.save()),
  });
  await page.getByRole("combobox", { name: "Output" }).selectOption("Ranges");
  const input = page.getByPlaceholder("1-3,5");
  await input.fill("2,2");
  await page.locator("button[type=submit]").click();
  await expect(page.locator("main [role=alert]")).toContainText("duplicate");
  await input.fill("3,1-2");
  await page.locator("button[type=submit]").click();
  await page.getByText("Prepare ZIP").click();
  const download = page.waitForEvent("download");
  await page.locator('a[download="rove.zip"]').click();
  const data = await (await download).path();
  const zip = unzipSync((await import("node:fs")).readFileSync(data));
  expect((await PDFDocument.load(zip["selection-1.pdf"])).getPage(0).getWidth()).toBe(300);
  expect((await PDFDocument.load(zip["selection-2.pdf"])).getPageCount()).toBe(2);
});
test("byte limit and no misleading success", async ({ page }) => {
  await page.goto("/tools/image-compressor");
  const buffer = Buffer.from(
    await page.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]),
    "base64",
  );
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "x.png", mimeType: "image/png", buffer });
  await page.getByRole("combobox", { name: "Compression" }).selectOption("Target");
  await page.getByLabel("Maximum size").fill("0.001");
  await page.locator("button[type=submit]").click();
  await expect(page.locator("main [role=alert]")).toContainText("unreachable");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.getByRole("button", { name: "50 KB" }).click();
  await page.locator("button[type=submit]").click();
  await expect(page.locator("a[download]")).toBeVisible();
});
test("invalid JSON is never executed and wide integers survive", async ({ page }) => {
  await page.goto("/tools/json-formatter");
  const box = page.locator("textarea").first();
  await box.fill('{"a":1,}');
  await expect(page.locator("main [role=alert]")).toContainText("line 1");
  await box.fill('{"a":123456789012345678901234}');
  await expect(page.locator("textarea[readonly]")).toHaveValue(/123456789012345678901234/);
});

test("JPEG comment removed without modifying pixels", async ({ page }) => {
  await page.goto("/tools/image-metadata-remover");
  const jpeg = Buffer.from(
    await page.evaluate(
      () => document.createElement("canvas").toDataURL("image/jpeg").split(",")[1],
    ),
    "base64",
  );
  const tag = Buffer.from("canary-comment");
  const input = Buffer.concat([
    jpeg.subarray(0, 2),
    Buffer.from([255, 254, 0, tag.length + 2]),
    tag,
    jpeg.subarray(2),
  ]);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "private.jpg", mimeType: "image/jpeg", buffer: input });
  await page.locator("button[type=submit]").click();
  const download = page.waitForEvent("download");
  await page.locator("a[download]").click();
  const output = (await import("node:fs")).readFileSync(await (await download).path());
  expect(output.equals(jpeg)).toBe(true);
});
test("exact pixel crop", async ({ page }) => {
  await page.goto("/tools/image-cropper");
  const buffer = Buffer.from(
    await page.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]),
    "base64",
  );
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "image.png", mimeType: "image/png", buffer });
  await page.getByLabel("Enter exact pixel coordinates").check();
  await page.getByLabel("Width (px)", { exact: true }).fill("81");
  await page.getByLabel("Height (px)", { exact: true }).fill("55");
  await page.locator("button[type=submit]").click();
  const event = page.waitForEvent("download");
  await page.locator("a[download]").click();
  const result = (await import("node:fs")).readFileSync(await (await event).path());
  expect([result.readUInt32BE(16), result.readUInt32BE(20)]).toEqual([81, 55]);
});
test("reject an unsupported file without retaining output", async ({ page }) => {
  await page.goto("/tools/png-to-jpg");
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "image.png", mimeType: "image/png", buffer: Buffer.from("bad") });
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
});
test("dark preference, private text and navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "dark theme" }).click();
  await page.goto("/tools/word-counter");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.locator("textarea").fill("private_canary");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.locator("textarea")).toHaveValue("");
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    "private_canary",
  );
});
