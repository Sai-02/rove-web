import { pages, size, type Settings, type Result } from "./jobs";
export async function renderPdf(
  file: File,
  s: Settings,
  signal: AbortSignal,
  emit: (r: Result) => void,
  count: (n: number) => void,
  preview?: (b: Blob) => void,
) {
  const pdf = await import("pdfjs-dist");
  signal.throwIfAborted();
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
  const data = await file.arrayBuffer();
  signal.throwIfAborted();
  const task = pdf.getDocument({
    data,
    stopAtErrors: true,
    enableXfa: false,
    useWasm: false,
    maxImageSize: 24000000,
  });
  const abort = () => {
    void task.destroy();
  };
  signal.addEventListener("abort", abort);
  try {
    const doc = await task.promise;
    if (doc.numPages > 100) throw Error("Maximum 100 pages.");
    count(doc.numPages);
    if (preview) {
      const p = await doc.getPage(1),
        base = p.getViewport({ scale: 1 }),
        canvas = document.createElement("canvas");
      const viewport = p.getViewport({ scale: 220 / Math.max(base.width, base.height) });
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      await p.render({ canvas, viewport, annotationMode: 0, background: "white" }).promise;
      const thumbnail = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
      p.cleanup();
      if (thumbnail) preview(thumbnail);
      return;
    }
    for (const i of pages(s.range, doc.numPages).flat()) {
      signal.throwIfAborted();
      const p = await doc.getPage(i + 1),
        viewport = p.getViewport({ scale: s.dpi / 72 });
      const canvas = document.createElement("canvas");
      const w = Math.round(viewport.width),
        h = Math.round(viewport.height);
      size(w, h, 12000000);
      canvas.width = w;
      canvas.height = h;
      await p.render({ canvas, viewport, annotationMode: 0, background: "white" }).promise;
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(Error("JPEG export failed."))),
          "image/jpeg",
          s.quality / 100,
        ),
      );
      emit({ blob, name: "page-" + String(i + 1).padStart(3, "0") + ".jpg", info: w + " × " + h });
      p.cleanup();
      canvas.width = canvas.height = 0;
    }
  } finally {
    signal.removeEventListener("abort", abort);
    await task.destroy();
  }
}
export async function renderSvg({ blob, w, h }: { blob: Blob; w: number; h: number }, s: Settings) {
  const width = s.scale === "Custom" ? s.width : w * Number(s.scale),
    height = s.scale === "Custom" ? s.height : h * Number(s.scale);
  size(width, height, 12000000);
  const img = new Image(),
    url = URL.createObjectURL(blob);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    if (!s.transparent) {
      ctx.fillStyle = s.bg;
      ctx.fillRect(0, 0, width, height);
    }
    const k = Math.min(width / w, height / h);
    ctx.drawImage(img, (width - w * k) / 2, (height - h * k) / 2, w * k, h * k);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error("Export failed."))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
