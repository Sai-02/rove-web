import { PDFDocument, PDFName, PDFDict, PDFArray, PDFRef, PDFRawStream } from "pdf-lib";
import { pages, type Settings } from "./jobs";
function check(doc: PDFDocument) {
  const objects = doc.context.enumerateIndirectObjects();
  if (objects.length > 50000) throw Error("Too many PDF objects.");
  let visited = 0;
  function scan(o: unknown, d: number) {
    if (++visited > 250000 || d > 64) throw Error("PDF too complex.");
    if (o instanceof PDFRef) return;
    if (o instanceof PDFRawStream) scan(o.dict, d + 1);
    if (o instanceof PDFArray) for (const item of o.asArray()) scan(item, d + 1);
    if (o instanceof PDFDict)
      for (const [key, value] of o.entries()) {
        if (
          /^(Annots|AA|OpenAction|JS|JavaScript|AcroForm|XFA|EmbeddedFiles|EF|Launch|RichMedia|Sig|URI|SubmitForm|GoToR|Filespec|Action|ByteRange|Encrypt)$/.test(
            key.decodeText(),
          ) ||
          (value instanceof PDFName &&
            /^(Action|Sig|Filespec|JavaScript|EmbeddedFile)$/.test(value.decodeText()))
        )
          throw Error("Only plain static PDFs without forms, links or signatures are supported.");
        scan(value, d + 1);
      }
  }
  for (const [, obj] of objects) scan(obj, 0);
}
export async function copy(files: File[], s: Settings, merge: boolean) {
  const docs: PDFDocument[] = [];
  let total = 0;
  for (const f of files) {
    const doc = await PDFDocument.load(await f.arrayBuffer(), {
      throwOnInvalidObject: true,
      updateMetadata: false,
    });
    check(doc);
    total += doc.getPageCount();
    if (total > 100) throw Error("Maximum 100 pages.");
    docs.push(doc);
  }
  const groups = pages(merge ? "" : s.range, total);
  const sets =
    merge || s.mode === "Extract"
      ? [groups.flat()]
      : s.mode === "Every page"
        ? groups.flat().map((i) => [i])
        : groups;
  for (const [i, indices] of sets.entries()) {
    const dst = await PDFDocument.create();
    for (const doc of docs) {
      const selected = await dst.copyPages(doc, merge ? doc.getPageIndices() : indices);
      for (const p of selected) dst.addPage(p);
    }
    postMessage({
      blob: new Blob([new Uint8Array(await dst.save())], { type: "application/pdf" }),
      name: merge ? "merged.pdf" : "selection-" + (i + 1) + ".pdf",
      info: dst.getPageCount() + " pages",
    });
  }
}
export async function sheet(images: Blob[], s: Settings, passport: boolean) {
  const doc = await PDFDocument.create(),
    pt = 72 / 25.4,
    m = s.margin * pt,
    g = s.gap * pt;
  if (m < 0 || g < 0 || !Number.isInteger(s.copies) || s.copies < 1 || s.copies > 100)
    throw Error("Check copies and margins.");
  for (const blob of images) {
    const img = await doc.embedJpg(await blob.arrayBuffer());
    let [w, h] =
      s.paper === "Letter"
        ? [612, 792]
        : s.paper === "4×6"
          ? [288, 432]
          : s.paper === "Image"
            ? [img.width * 0.75 + 2 * m, img.height * 0.75 + 2 * m]
            : [210 * pt, 297 * pt];
    if (s.landscape) [w, h] = [h, w];
    const a = w - 2 * m,
      b = h - 2 * m;
    if (Math.min(a, b) <= 0) throw Error("Reduce margins.");
    if (passport) {
      const u = s.physical === "mm" ? pt : 72,
        x = u * s.photoW,
        y = u * s.photoH;
      const cols = Math.floor((a + g) / (x + g)),
        rows = Math.floor((b + g) / (y + g));
      if (cols < 1 || rows < 1) throw Error("Photo does not fit this sheet.");
      for (let i = 0; i < s.copies; i++) {
        const pos = i % (cols * rows);
        const page = pos === 0 ? doc.addPage([w, h]) : doc.getPage(doc.getPageCount() - 1);
        page.drawImage(img, {
          x: m + (pos % cols) * (x + g),
          y: h - m - y - Math.floor(pos / cols) * (y + g),
          width: x,
          height: y,
        });
      }
    } else {
      const k = Math.min(a / img.width, b / img.height),
        x = img.width * k,
        y = img.height * k;
      doc.addPage([w, h]).drawImage(img, { x: (w - x) / 2, y: (h - y) / 2, width: x, height: y });
    }
  }
  return new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
}
