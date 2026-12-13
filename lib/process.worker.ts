import { inspect, size, type Settings } from "./jobs";
import type { Slug } from "./image-tools";
import { density } from "./convert-image";
import { paint } from "./canvas";
// Jobs are serial. Keep at most one outstanding canvas request per worker.
function localCanvas<T>(request: unknown) {
  return new Promise<T>((resolve) => {
    self.addEventListener("message", (e) => resolve((e as MessageEvent).data.canvasReply), {
      once: true,
    });
    postMessage({ canvasRequest: request });
  });
}
async function processFiles(id: Slug, files: File[], s: Settings) {
  if (id === "pdf-studio" || id === "pdf-editor")
    return (await import("./pdf-worker")).edit(files[0], s, id === "pdf-editor");
  if (id === "merge-pdf" || id === "split-pdf")
    return (await import("./pdf-worker")).copy(files, s, id === "merge-pdf");
  if (id === "svg-to-png") {
    postMessage({ svg: await (await import("./svg")).safeSvg(files[0]) });
    return;
  }
  const application = id === "application-photo",
    passport = id === "passport-photo-maker",
    pdf = id === "image-to-pdf",
    compress = id === "image-compressor";
  const images: Blob[] = [];
  for (const [index, file] of files.entries()) {
    postMessage({ progress: "Processing image " + (index + 1) + " of " + files.length });
    const name =
      (files.length > 1 ? index + 1 + "-" : "") +
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^\p{L}\p{N}._ -]/gu, "_")
        .slice(0, 100);
    try {
      const original = await inspect(file);
      const source = await createImageBitmap(file);
      try {
        if (id === "jpeg-to-jpg") {
          postMessage({ blob: new Blob([file], { type: "image/jpeg" }), name: name + ".jpg" });
          continue;
        }
        const fmt =
          application || id === "png-to-jpg"
            ? "jpg"
            : id === "jpg-to-png"
              ? "png"
              : passport
                ? "png"
                : pdf
                  ? "jpg"
                  : s.format === "Original"
                    ? original
                    : s.format;
        let w = source.width,
          h = source.height;
        size(w, h);
        const swap = s.rotation % 180 !== 0;
        const W = swap ? h : w,
          H = swap ? w : h;
        let r = { x: 0, y: 0, width: W, height: H };
        if (id === "image-resizer") {
          w = s.unit === "Pixels" ? s.width : Math.max(1, Math.round((w * s.percent) / 100));
          h = s.unit === "Pixels" ? s.height : Math.max(1, Math.round((h * s.percent) / 100));
        }
        if (application || id === "image-cropper" || passport) {
          r = s.rect;
          w = r.width;
          h = r.height;
          if (!w || !h || r.x < 0 || r.y < 0 || r.x + w > W + 1 || r.y + h > H + 1)
            throw Error("Choose a crop within the image.");
          if (application) {
            w = s.outputWidth;
            h = s.outputHeight;
            if (Math.abs(r.width - (w / h) * r.height) > 1 + w / h)
              throw Error("Wait for the crop to update.");
          }
          if (passport) {
            const k = s.dpi / (s.physical === "mm" ? 25.4 : 1);
            w = Math.round(s.photoW * k);
            h = Math.round(s.photoH * k);
          }
        }
        if (pdf && s.fit === "Fill" && s.paper !== "Image") {
          const [a, b] =
            s.paper === "A4" ? [210, 297] : s.paper === "Letter" ? [215.9, 279.4] : [101.6, 152.4];
          const ratio =
            ((s.landscape ? b : a) - 2 * s.margin) / ((s.landscape ? a : b) - 2 * s.margin);
          w = Math.round(Math.min(W, H * ratio));
          h = Math.round(w / ratio);
          r = { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h };
        }
        if (id === "jpg-to-svg" || id === "png-to-svg") {
          const k = Math.min(1, 512 / Math.max(w, h));
          w = Math.max(1, Math.round(w * k));
          h = Math.max(1, Math.round(h * k));
        }
        size(w, h);
        const canvas =
          typeof OffscreenCanvas === "function" &&
          typeof OffscreenCanvas.prototype.convertToBlob === "function"
            ? new OffscreenCanvas(1, 1)
            : null;
        const draw = async () => {
          const frame = {
            width: w,
            height: h,
            rotation: s.rotation,
            rect: r,
            matte: fmt === "jpg" || passport ? s.bg : undefined,
          };
          if (canvas) paint(canvas, source, frame);
          else await localCanvas({ frame, file });
        };
        await draw();
        const encode = async (q: number, type = fmt) => {
          const mime = "image/" + (type === "jpg" ? "jpeg" : type);
          const blob = canvas
            ? await canvas.convertToBlob({ type: mime, quality: q })
            : await localCanvas<Blob>({ mime, quality: q });
          if (blob.type !== mime) throw Error("This browser cannot export that format.");
          return blob;
        };
        if (id === "jpg-to-svg" || id === "png-to-svg") {
          const pixels = canvas
              ? canvas.getContext("2d")!.getImageData(0, 0, w, h)
              : await localCanvas<ImageData>({}),
            d = pixels.data;
          if (s.mode === "Monochrome")
            for (let i = 0; i < d.length; i += 4) {
              const x = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114 >= s.threshold ? 255 : 0;
              d[i] = d[i + 1] = d[i + 2] = x;
            }
          const tracer = (await import("imagetracerjs")).default;
          const svg = tracer.imagedataToSVG(pixels, {
            numberofcolors: s.mode === "Monochrome" ? 2 : s.detail,
            pathomit: 0,
            viewbox: true,
          });
          if (svg.length > 4194304 || !svg.includes("<path"))
            throw Error("Try a simpler image or lower detail.");
          postMessage({ blob: new Blob([svg], { type: "image/svg+xml" }), name: name + ".svg" });
          continue;
        }
        let result: Blob;
        if (id === "image-metadata-remover") {
          const { strip, readTags } = await import("./metadata");
          if (
            !s.normalize &&
            (await readTags(file)).some(
              (t) =>
                t.startsWith("Orientation") && !/top-left|normal|horizontal \(normal\)/i.test(t),
            )
          )
            throw Error("Enable re-encoding to preserve orientation.");
          result = s.normalize ? await encode(0.97) : await strip(file, original === "jpg");
          if ((await readTags(result)).length) throw Error("Tags remain. Try re-encoding.");
          const check = await createImageBitmap(
            new Blob([await result.arrayBuffer()], { type: result.type }),
          );
          check.close();
        } else if ((compress || application) && s.mode === "Target") {
          const target = Math.floor(s.target * (s.measure === "KB" ? 1000 : 1000000));
          if (target <= 0) throw Error("Enter a positive target.");
          let best: Blob | undefined,
            min = Infinity;
          for (let round = 0; round < (s.resize ? 4 : 1); round++) {
            let lo = 0.4,
              hi = 0.95;
            for (let i = 0; i < (fmt === "png" ? 1 : 9); i++) {
              const q = i === 0 ? hi : i === 1 ? lo : (lo + hi) / 2;
              const candidate = await encode(q);
              min = Math.min(min, candidate.size);
              if (candidate.size <= target) {
                best = candidate;
                lo = q;
                if (i === 0) break;
              } else if (i > 0) hi = q;
            }
            if (best || Math.max(w, h) <= 320) break;
            const k = Math.max(320 / Math.max(w, h), Math.min(0.9, 0.95 * Math.sqrt(target / min)));
            w = Math.max(1, Math.round(w * k));
            h = Math.max(1, Math.round(h * k));
            await draw();
          }
          if (!best)
            throw Error(
              "Target unreachable. Smallest attempt " +
                min +
                " bytes. Increase the target or allow resizing.",
            );
          result = best;
        } else result = await encode(id === "png-to-jpg" ? 0.92 : s.quality / 100);
        if (pdf || passport) {
          images.push(pdf ? result : await encode(0.97, "jpg"));
          if (images.reduce((total, b) => total + b.size, 0) > 41943040)
            throw Error("Images too large for one PDF.");
        }
        if (!pdf)
          postMessage({
            blob: passport ? await density(result, s.dpi) : result,
            name: name + "-rove." + fmt,
            info:
              w +
              " × " +
              h +
              " · " +
              file.size +
              " → " +
              result.size +
              " bytes" +
              (compress
                ? " · " +
                  Math.abs(Math.round(100 * (1 - result.size / file.size))) +
                  (result.size > file.size ? "% larger" : "% reduction")
                : ""),
          });
      } finally {
        source.close();
      }
    } catch (e) {
      if (!compress) throw e;
      postMessage({
        warning:
          "Image " + (index + 1) + ": " + (e instanceof Error ? e.message : "Cannot process"),
      });
    }
  }
  if (pdf || passport)
    postMessage({
      blob: await (await import("./pdf-worker")).sheet(images, s, passport),
      name: passport ? "print.pdf" : "images.pdf",
    });
}
self.onmessage = async ({ data }) => {
  if (!data.id) return;
  const { id, files, s } = data;
  try {
    await processFiles(id, files, s);
    postMessage({ done: true });
  } catch (e) {
    postMessage({
      error:
        (id === "pdf-editor" || id === "pdf-studio") && e instanceof Error
          ? e.message
          : id.includes("pdf")
            ? "Cannot process this PDF. Check limits, page ranges, encryption and document structure."
            : e instanceof Error
              ? e.message
              : "Cannot process this file.",
    });
  }
};
