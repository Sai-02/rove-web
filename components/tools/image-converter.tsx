"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { canvasFallback } from "@/lib/canvas";
import { useEffectEvent } from "react";
import { ContinueImage, takeFile } from "./outputs";
import { PdfControls } from "./pdf-controls";
import { PreciseCrop } from "./precise-crop";
import Crop from "react-easy-crop";
import { ImagePlus, ArrowUp, ArrowDown, X } from "lucide-react";
import { lookup, type Slug } from "@/lib/image-tools";
import { defaults, inspect, type Result, type Settings } from "@/lib/jobs";

type Item = {
  file: File;
  url: string;
  width: number;
  height: number;
  format: string;
  tags?: string[];
  count?: number;
};
type Output = Result & { url: string };
function release(list: { url: string }[]) {
  for (const item of list) {
    if (item.url) URL.revokeObjectURL(item.url);
  }
}
export default function Files({ id }: { id: Slug }) {
  const passport = id === "passport-photo-maker",
    application = id === "application-photo",
    crop = application || passport || id === "image-cropper",
    resize = id === "image-resizer",
    compress = id === "image-compressor",
    webp = id === "webp-converter",
    svg = id === "svg-to-png",
    trace = id === "jpg-to-svg" || id === "png-to-svg",
    meta = id === "image-metadata-remover",
    images = id === "image-to-pdf",
    merge = id === "merge-pdf",
    split = id === "split-pdf",
    jpg = id === "pdf-to-jpg",
    png = id === "pdf-to-png",
    text = id === "pdf-to-text",
    rebuild = id === "compress-pdf",
    organize = id === "pdf-studio",
    editPdf = id === "pdf-editor",
    render = jpg || png || text || rebuild,
    pdf = merge || split || render || organize || editPdf,
    { multiple: multi, accept, submit } = lookup(id)!;
  const [items, setItems] = useState<Item[]>([]),
    [out, setOut] = useState<Output[]>([]),
    [settings, setSettings] = useState<Settings>({
      ...defaults,
      mode: application ? "Target" : split ? "Extract" : trace ? "Color" : "Quality",
      dpi: passport ? 300 : rebuild ? 110 : 150,
      quality: rebuild ? 70 : 85,
    }),
    [status, setStatus] = useState(""),
    [error, setError] = useState(""),
    [pan, setPan] = useState({ x: 0, y: 0 }),
    [zoom, setZoom] = useState(1);
  const ref = useRef({
    files: [] as Item[],
    results: [] as Output[],
    controller: new AbortController(),
  });
  useEffect(() => {
    const state = ref.current;
    return () => {
      state.controller.abort();
      release(state.files);
      release(state.results);
    };
  }, []);
  const [exact, setExact] = useState(false);
  const first = items[0],
    busy = !!status;
  function reset() {
    ref.current.controller.abort();
    release(ref.current.results);
    ref.current.results = [];
    setOut([]);
    setError("");
    setStatus("");
  }
  function update(p: Partial<Settings>) {
    reset();
    setSettings({ ...settings, ...p });
  }
  function change(next: Item[]) {
    reset();
    release(items.filter((x) => !next.includes(x)));
    ref.current.files = next;
    setItems(next);
  }
  function start() {
    reset();
    const controller = new AbortController();
    ref.current.controller = controller;
    return controller.signal;
  }
  function fail(e: unknown) {
    setError(e instanceof Error ? e.message : "Unable to process. Try another file.");
    setStatus("");
  }
  const acceptTransfer = useEffectEvent(() => {
    const file = takeFile(id);
    if (file) void add([file]);
  });
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) acceptTransfer();
    });
    return () => {
      active = false;
    };
  }, []);
  async function add(list: FileList | File[] | null) {
    if (!list?.length || busy) return;
    const signal = start(),
      pending: Item[] = [];
    const timeout = setTimeout(() => {
      if (!signal.aborted) {
        reset();
        setError("File validation timed out.");
      }
    }, 30000);
    setStatus("Checking files…");
    try {
      if (
        items.length + list.length > (multi ? 10 : 1) ||
        [...items.map((i) => i.file), ...list].reduce((n, f) => n + f.size, 0) > 41943040
      )
        throw Error(multi ? "Choose up to 10 files totaling 40 MiB." : "Choose one file.");
      for (const file of Array.from(list)) {
        signal.throwIfAborted();
        if (svg && file.size > 1048576) throw Error("Maximum SVG size is 1 MiB.");
        if (!file.size || file.size > 20971520) throw Error("Choose a nonempty file up to 20 MiB.");
        const item: Item = { file, url: "", width: 0, height: 0, format: "" };
        if (pdf) {
          if (!(await file.slice(0, 5).text()).startsWith("%PDF-"))
            throw Error("Choose a valid PDF.");
          await (
            await import("@/lib/render")
          ).renderPdf(
            file,
            settings,
            signal,
            () => {},
            (n) => (item.count = n),
            (blob) => {
              if (!signal.aborted) item.url = URL.createObjectURL(blob);
            },
          );
        } else if (!svg) {
          try {
            item.format = await inspect(file);
          } catch (e) {
            if (compress) {
              setError("Skipped unsupported image. Check type and size.");
              continue;
            }
            throw e;
          }
          if (!accept.includes("." + item.format)) throw Error("Choose " + accept);
          const bitmap = await createImageBitmap(file);
          let preview: Blob = file;
          try {
            if (!crop) {
              const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(bitmap.width * scale));
              canvas.height = Math.max(1, Math.round(bitmap.height * scale));
              canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
              preview = await new Promise<Blob>((resolve, reject) =>
                canvas.toBlob((b) => (b ? resolve(b) : reject(Error("Preview failed.")))),
              );
            }
            item.width = bitmap.width;
            item.height = bitmap.height;
          } finally {
            bitmap.close();
          }
          signal.throwIfAborted();
          if (meta)
            item.tags = await new Promise<string[]>((resolve, reject) => {
              const worker = new Worker(new URL("../../lib/tags.worker.ts", import.meta.url), {
                type: "module",
              });
              const finish = (tags?: string[]) => {
                clearTimeout(timer);
                worker.terminate();
                if (tags) resolve(tags);
                else reject(Error("Unable to read metadata safely."));
              };
              const timer = setTimeout(() => finish(), 15000);
              signal.addEventListener("abort", () => finish(), { once: true });
              worker.onerror = () => finish();
              worker.onmessage = (e) => finish(e.data);
              worker.postMessage(file);
            });
          signal.throwIfAborted();
          item.url = URL.createObjectURL(preview);
          if (!multi) {
            setExact(false);
            setPan({ x: 0, y: 0 });
            setZoom(1);
            setSettings({
              ...settings,
              width: item.width,
              height: item.height,
              rotation: 0,
              format: webp ? (item.format === "webp" ? "jpg" : "webp") : "Original",
              rect: defaults.rect,
            });
          }
        }
        pending.push(item);
      }
      signal.throwIfAborted();
      if ([...items, ...pending].reduce((total, item) => total + (item.count || 0), 0) > 100)
        throw Error("Maximum 100 pages.");
      if (organize)
        setSettings({
          ...settings,
          order: Array.from({ length: pending[0].count! }, (_, page) => ({ page, turn: 0 })),
        });
      ref.current.files = [...items, ...pending];
      setItems(ref.current.files);
      setStatus("");
    } catch (e) {
      release(pending);
      if (!signal.aborted)
        fail(
          pdf
            ? Error("Cannot open this PDF. Check encryption, structure and the 100-page limit.")
            : e,
        );
    } finally {
      clearTimeout(timeout);
    }
  }
  async function run() {
    const signal = start();
    setStatus("Processing…");
    const state = ref.current;
    function emit(r: Result) {
      signal.throwIfAborted();
      if (state.results.reduce((n, x) => n + x.blob.size, r.blob.size) > 41943040)
        throw Error("Outputs exceed 40 MiB. Try fewer pages or smaller images.");
      state.results = [
        ...state.results,
        {
          ...r,
          url: URL.createObjectURL(r.blob),
        },
      ];
      setOut(state.results);
    }
    const timeout = setTimeout(() => {
      if (!signal.aborted) {
        reset();
        setError("Operation timed out. Try a smaller file.");
      }
    }, 90000);
    try {
      if (split || editPdf || render) {
        const { pages } = await import("@/lib/jobs");
        pages(settings.range, first.count!);
      }
      signal.throwIfAborted();
      if (render)
        await (
          await import("@/lib/render")
        ).renderPdf(first.file, settings, signal, emit, () => {}, undefined, id);
      else
        await new Promise<void>((resolve, reject) => {
          const worker = new Worker(new URL("../../lib/process.worker.ts", import.meta.url), {
            type: "module",
          });
          function end(e?: unknown) {
            worker.terminate();
            if (e) reject(e);
            else resolve();
          }
          signal.addEventListener("abort", () => end(), { once: true });
          worker.onerror = () =>
            end(Error("Local worker unavailable. Reload or try another browser."));
          let draw: ReturnType<typeof canvasFallback> | undefined;
          worker.onmessage = async ({ data }) => {
            if (signal.aborted) return;
            try {
              if (data.canvasRequest) {
                draw ??= canvasFallback();
                const canvasReply = await draw(data.canvasRequest);
                if (!signal.aborted) worker.postMessage({ canvasReply });
              } else if (data.error) end(Error(data.error));
              else if (data.warning) setError((v) => v + " " + data.warning);
              else if (data.progress) setStatus(data.progress);
              else if (data.svg) {
                worker.terminate();
                const blob = await (await import("@/lib/render")).renderSvg(data.svg, settings);
                emit({ blob, name: "converted.png" });
                end();
              } else if (data.blob) emit(data);
              else if (data.done && !svg) end();
            } catch (e) {
              end(e);
            }
          };
          worker.postMessage({ id, files: items.map((t) => t.file), s: settings });
        });
      if (!signal.aborted) setStatus("");
    } catch (e) {
      if (!signal.aborted) {
        if (!compress) reset();
        fail(e);
      }
    } finally {
      clearTimeout(timeout);
    }
  }
  async function zip() {
    const signal = ref.current.controller.signal;
    setStatus("Preparing ZIP…");
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        const worker = new Worker(new URL("../../lib/archive.worker.ts", import.meta.url), {
          type: "module",
        });
        const finish = (value?: Blob) => {
          clearTimeout(timer);
          worker.terminate();
          if (value) resolve(value);
          else reject(Error("Could not prepare the archive. Use individual downloads."));
        };
        const timer = setTimeout(() => finish(), 30000);
        signal.addEventListener("abort", () => finish(), { once: true });
        worker.onmessage = (e) => finish(e.data);
        worker.onerror = () => finish();
        worker.postMessage(out.map(({ name, blob }) => ({ name, blob })));
      });
      signal.throwIfAborted();
      const result = { blob, url: URL.createObjectURL(blob), name: "rove.zip" };
      ref.current.results = [...out, result];
      setOut(ref.current.results);
      setStatus("");
    } catch (e) {
      if (!signal.aborted) fail(e);
    }
  }
  const field = (
    k: keyof Settings,
    label: string,
    min = 1,
    max = 16384,
    step: number | "any" = 1,
  ) => (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        required
        value={settings[k] === 0 && min > 0 ? "" : String(settings[k])}
        onChange={(e) => {
          const x = +e.target.value;
          const p: Partial<Settings> = { [k]: x };
          if (resize && settings.lock && k === "width")
            p.height = Math.max(1, Math.round((x * first.height) / first.width));
          if (resize && settings.lock && k === "height")
            p.width = Math.max(1, Math.round((x * first.width) / first.height));
          update(p);
        }}
      />
    </label>
  );
  const select = (k: keyof Settings, label: string, options: string[]) => (
    <label>
      {label}
      <select
        value={String(settings[k])}
        onChange={(e) =>
          update({
            [k]: typeof settings[k] === "number" ? +e.target.value : e.target.value,
            ...(k === "mode" && e.target.value === "Every page" ? { range: "" } : {}),
          })
        }
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  const check = (k: keyof Settings, label: string) => (
    <label>
      <input
        type="checkbox"
        checked={!!settings[k]}
        onChange={(e) => update({ [k]: e.target.checked })}
      />{" "}
      {label}
    </label>
  );
  const matte = (
    <label>
      Background
      <input type="color" value={settings.bg} onChange={(e) => update({ bg: e.target.value })} />
    </label>
  );
  const aspect = application
    ? settings.outputWidth / settings.outputHeight
    : passport
      ? settings.photoW / settings.photoH
      : settings.ratio === "Free"
        ? settings.width / Math.max(settings.height, 1)
        : Number(settings.ratio.split(":")[0]) / Number(settings.ratio.split(":")[1]);
  const onCrop = useCallback(
    (_: unknown, r: Settings["rect"]) => setSettings((old) => ({ ...old, rect: r })),
    [],
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && first) void run();
      }}
    >
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        {(!first || multi) && (
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void add(e.dataTransfer.files);
            }}
          >
            <ImagePlus size={36} className="text-[var(--ink)]" />
            <strong>
              Drop {pdf ? (multi ? "PDFs" : "your PDF") : multi ? "images" : "your image"} here
            </strong>
            <span className="action">Choose {multi ? "files" : "file"}</span>
            <span className="text-sm">
              {accept.replaceAll(".", "").replaceAll(",", ", ").toUpperCase()} · {svg ? 1 : 20} MiB{" "}
              {multi ? "each · up to 10 files, 40 MiB total" : ""}
              {pdf ? " · 100 pages" : svg ? " · basic shapes only" : " · 24 MP"}
            </span>
            <input
              className="sr-only"
              type="file"
              multiple={multi}
              accept={accept}
              onChange={(e) => {
                void add(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
        {items.map((item, i) => {
          function reorder(j: number) {
            const next = items.slice();
            next.splice(j, 0, ...next.splice(i, 1));
            change(next);
          }
          return (
            <div
              key={i}
              className="row"
              draggable={multi}
              onDragStart={(e) => e.dataTransfer.setData("application/rove", String(i))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const j = e.dataTransfer.getData("application/rove");
                if (j && items[+j]) {
                  const next = items.slice();
                  next.splice(i, 0, ...next.splice(+j, 1));
                  change(next);
                }
              }}
            >
              {item.url && <Thumb src={item.url} small={multi || crop} />}
              <div className="min-w-0 flex-1 truncate">
                {item.file.name}
                <p>
                  {item.count
                    ? item.count + " pages"
                    : item.width
                      ? item.width + " × " + item.height
                      : ""}{" "}
                  · {Math.ceil(item.file.size / 1024)} KiB
                </p>
              </div>
              {multi && (
                <>
                  <button
                    type="button"
                    disabled={!i}
                    aria-label="Move up"
                    onClick={() => reorder(i - 1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={i === items.length - 1}
                    onClick={() => reorder(i + 1)}
                  >
                    <ArrowDown />
                  </button>
                </>
              )}
              <button
                type="button"
                aria-label="Remove"
                onClick={() => change(items.filter((x) => x !== item))}
              >
                <X />
              </button>
            </div>
          );
        })}
        {first && (
          <div className="panel">
            {meta && (
              <>
                <details>
                  <summary>Camera and location · {first.tags?.length || 0} detected fields</summary>
                  {first.tags?.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </details>
                {check("normalize", "Re-encode to normalize orientation (may change quality)")}
              </>
            )}
            {(organize || editPdf) && (
              <PdfControls settings={settings} update={update} editor={editPdf} />
            )}
            {rebuild && (
              <p>
                For scanned pages only. This flattens the document into pictures and removes
                selectable text, links, annotations and accessibility information. Keep your
                original. The result can be larger.
              </p>
            )}
            {crop && !application && !passport && (
              <label>
                <input
                  type="checkbox"
                  checked={exact}
                  onChange={(e) => {
                    setExact(e.target.checked);
                    setPan({ x: 0, y: 0 });
                    setZoom(1);
                    update({
                      rotation: 0,
                      ratio: "Free",
                      width: first.width,
                      height: first.height,
                      rect: { x: 0, y: 0, width: first.width, height: first.height },
                    });
                  }}
                />{" "}
                Enter exact pixel coordinates
              </label>
            )}
            {exact && (
              <PreciseCrop
                src={first.url}
                width={first.width}
                height={first.height}
                rect={settings.rect}
                onChange={(rect) => update({ rect })}
              />
            )}
            {crop && !exact && (
              <>
                <div className="relative h-72 overflow-hidden rounded-xl bg-black">
                  <Crop
                    image={first.url}
                    crop={pan}
                    zoom={zoom}
                    rotation={settings.rotation}
                    aspect={Number.isFinite(aspect) && aspect > 0 ? aspect : 1}
                    onCropChange={(p) => {
                      setPan(p);
                      if (out.length) reset();
                    }}
                    onZoomChange={(z) => {
                      setZoom(z);
                      if (out.length) reset();
                    }}
                    onCropComplete={onCrop}
                  />
                </div>
                <label>
                  Zoom
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(e) => {
                      setZoom(+e.target.value);
                      reset();
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPan({ x: 0, y: 0 });
                    update({ rotation: (settings.rotation + 90) % 360 });
                  }}
                >
                  Rotate 90°
                </button>
                <div className="filters">
                  {[
                    [0, -5],
                    [0, 5],
                    [-5, 0],
                    [5, 0],
                  ].map(([x, y], i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => {
                        reset();
                        setPan({ x: pan.x + x, y: pan.y + y });
                      }}
                    >
                      {["Move up", "Move down", "Move left", "Move right"][i]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPan({ x: 0, y: 0 });
                      setZoom(1);
                      update({
                        rotation: 0,
                        ratio: "Free",
                        width: first.width,
                        height: first.height,
                      });
                    }}
                  >
                    Reset crop
                  </button>
                </div>
                <p>
                  Selection · {settings.rect.width} × {settings.rect.height} px
                </p>
              </>
            )}
            <div className="fields">
              {resize && (
                <>
                  {select("unit", "Resize by", ["Pixels", "Percent"])}
                  {settings.unit === "Pixels"
                    ? check("lock", "Lock aspect ratio")
                    : field("percent", "Percent", 1, 1000, "any")}
                </>
              )}
              {application && (
                <>
                  {field("outputWidth", "Width (px)")}
                  {field("outputHeight", "Height (px)")}
                  {field("target", "Maximum size (KB)", 1, 20000)}
                </>
              )}
              {crop &&
                !application &&
                !exact &&
                !passport &&
                select("ratio", "Aspect ratio", ["Free", "1:1", "4:5", "16:9", "9:16"])}
              {svg && (
                <>
                  {select("scale", "Scale", ["1", "2", "4", "Custom"])}
                  {check("transparent", "Transparent")}
                </>
              )}
              {((resize && settings.unit === "Pixels") ||
                (crop && !application && !exact && !passport && settings.ratio === "Free") ||
                (svg && settings.scale === "Custom")) && (
                <>
                  {field("width", crop ? "Ratio width" : "Width (px)")}
                  {field("height", crop ? "Ratio height" : "Height (px)")}
                </>
              )}
              {compress && select("mode", "Compression", ["Quality", "Target"])}
              {compress && settings.mode === "Target" && (
                <>
                  {field("target", "Maximum size", 0.001, 500000, "any")}
                  {select("measure", "Units", ["KB", "MB"])}
                  {check("resize", "Allow smaller dimensions")}
                </>
              )}
              {(compress || resize || webp || id === "image-cropper") &&
                select(
                  "format",
                  "Output",
                  webp
                    ? first.format === "webp"
                      ? ["jpg", "png"]
                      : ["webp"]
                    : ["Original", "jpg", "png", "webp"],
                )}
              {(id === "png-to-jpg" ||
                settings.format === "jpg" ||
                passport ||
                (svg && !settings.transparent)) &&
                matte}
              {(jpg ||
                rebuild ||
                ((resize || compress || webp || id === "image-cropper") &&
                  settings.mode !== "Target" &&
                  settings.format !== "png" &&
                  (settings.format !== "Original" || items.some((i) => i.format !== "png")))) && (
                <div>
                  {field("quality", "Lossy quality (%)", 1, 100)}
                  <input
                    aria-label="Quality slider"
                    type="range"
                    min={1}
                    max={100}
                    value={settings.quality}
                    onChange={(e) => update({ quality: +e.target.value })}
                  />
                </div>
              )}
              {trace && (
                <>
                  {select("mode", "Mode", ["Color", "Monochrome"])}
                  {settings.mode === "Color"
                    ? select("detail", "Colors", ["4", "8", "16"])
                    : field("threshold", "Threshold", 0, 255)}
                </>
              )}
              {split && select("mode", "Output", ["Extract", "Ranges", "Every page"])}
              {(jpg || png || text || editPdf || (split && settings.mode !== "Every page")) && (
                <label>
                  Pages (blank for all)
                  <input
                    placeholder="1-3,5"
                    value={settings.range}
                    onChange={(e) => update({ range: e.target.value })}
                  />
                </label>
              )}
              {(passport || jpg || png || rebuild) && field("dpi", "DPI", 30, 600)}
              {passport && (
                <>
                  {select("physical", "Units", ["mm", "in"])}
                  {field("photoW", "Photo width", 0.1, 300, "any")}
                  {field("photoH", "Photo height", 0.1, 300, "any")}
                  {field("copies", "Copies", 1, 100)}
                  {field("gap", "Gap (mm)", 0, 100, "any")}
                </>
              )}
              {(passport || images) && (
                <>
                  {select(
                    "paper",
                    "Paper",
                    passport ? ["A4", "Letter", "4×6"] : ["A4", "Letter", "4×6", "Image"],
                  )}
                  {check("landscape", "Landscape")}
                  {field("margin", "Margin (mm)", 0, 100, "any")}
                  {images && select("fit", "Image fit", ["Fit", "Fill"])}
                </>
              )}
            </div>
            <div className="filters">
              {compress &&
                settings.mode === "Target" &&
                [20, 50, 100, 200, 500].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => update({ target: n, measure: "KB" })}
                  >
                    {n} KB
                  </button>
                ))}
              {passport && (
                <>
                  <button
                    type="button"
                    onClick={() => update({ physical: "mm", photoW: 35, photoH: 45 })}
                  >
                    35 × 45 mm
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ physical: "in", photoW: 2, photoH: 2 })}
                  >
                    2 × 2 in
                  </button>
                </>
              )}
              {resize &&
                [
                  [800, 600],
                  [1280, 720],
                  [1920, 1080],
                ].map(([w, h]) => (
                  <button
                    type="button"
                    key={w}
                    onClick={() => {
                      const k = Math.min(w / first.width, h / first.height);
                      update({
                        unit: "Pixels",
                        width: settings.lock ? Math.round(first.width * k) : w,
                        height: settings.lock ? Math.round(first.height * k) : h,
                      });
                    }}
                  >
                    {w} × {h}
                  </button>
                ))}
            </div>
            <button
              className="action"
              disabled={(merge && items.length < 2) || (crop && !settings.rect.width)}
              type="submit"
            >
              {submit}
            </button>
          </div>
        )}
      </fieldset>
      <p role="status">{status || (out.length ? out.length + " ready" : "")}</p>
      {busy && (
        <button type="button" onClick={reset}>
          Cancel
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {out.map((r) => (
        <div key={r.url} className="panel">
          {r.blob.type.startsWith("image/") && <Thumb src={r.url} />}
          <p>{r.name}</p>
          <p>{r.info}</p>
          <a className="action" download={r.name} href={r.url}>
            Download {r.name.split(".").at(-1)?.toUpperCase()} · {Math.ceil(r.blob.size / 1024)} KiB
          </a>
          {!busy && <ContinueImage id={id} result={r} />}
        </div>
      ))}
      <div className="filters">
        {out.length > 1 &&
          !out.some((r) => r.name === "rove.zip") &&
          out.reduce((n, r) => n + r.blob.size, 0) > 33554432 && (
            <p>ZIP limit is 32 MiB. Download each file separately.</p>
          )}
        {!busy &&
          (out.length > 1 || out[0]?.blob.type === "image/webp") &&
          !out.some((r) => r.name === "rove.zip") &&
          out.reduce((n, r) => n + r.blob.size, 0) <= 33554432 && (
            <button type="button" onClick={zip}>
              {out.length === 1 ? "Prepare WebP ZIP" : "Prepare ZIP"}
            </button>
          )}
        {first && (
          <button type="button" onClick={() => change([])}>
            Clear all
          </button>
        )}
      </div>
    </form>
  );
}
function Thumb({ src, small = false }: { src: string; small?: boolean }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element -- Local Blob */
    <img
      loading="lazy"
      alt="Image preview"
      className={
        "checks mx-auto rounded-lg object-contain " + (small ? "size-14" : "max-h-52 max-w-full")
      }
      src={src}
    />
  );
}
