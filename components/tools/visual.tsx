"use client";
import { useState, useRef, useEffect } from "react";
import { dimensions, draw, initial, palette, png, hex, type Adjust } from "@/lib/visual";
import { inspect, size, type Result } from "@/lib/jobs";
import type { Slug } from "@/lib/image-tools";
import { CopyButton, ContinueImage, Download } from "./outputs";
import { Picker } from "./picker";

export default function Visual({ id }: { id: Slug }) {
  const [img, setImg] = useState<ImageBitmap>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const version = useRef(0);
  useEffect(
    () => () => {
      version.current++;
      img?.close();
    },
    [img],
  );
  async function load(files: File[]) {
    const v = ++version.current;
    wait(true);
    fail("");
    try {
      if (files.length !== 1) throw Error("Choose one image.");
      await inspect(files[0]);
      const bitmap = await createImageBitmap(files[0]);
      if (version.current !== v) {
        bitmap.close();
        return;
      }
      size(bitmap.width, bitmap.height);
      setImg(bitmap);
    } catch (e) {
      if (v === version.current) fail(e instanceof Error ? e.message : "Cannot read this image.");
    } finally {
      if (v === version.current) wait(false);
    }
  }
  return img ? (
    <Surface id={id} img={img} clear={() => setImg(undefined)} />
  ) : (
    <>
      <Picker
        accept=".jpg,.jpeg,.png,.webp"
        hint="JPG, PNG or WebP · 20 MiB · 24 MP"
        onPick={load}
      />
      {busy && <p role="status">Preparing image…</p>}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
function Surface({ id, img, clear }: { id: Slug; img: ImageBitmap; clear: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [s, set] = useState({ ...initial, label: id === "image-watermark" ? "© Your name" : "" });
  const [out, save] = useState<Result[]>([]),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const colors = id === "image-palette",
    split = id === "carousel-splitter",
    social = id === "social-image-maker",
    shot = id === "screenshot-studio";
  const [swatches] = useState(() => (colors ? palette(img) : [])),
    [sample, pick] = useState("");
  const [W, H] = dimensions(id, img, s);
  useEffect(() => {
    draw(canvas.current!, id, img, s, true);
  }, [id, img, s]);
  function update(p: Partial<Adjust>) {
    set({ ...s, ...p });
    save([]);
    fail("");
  }
  function range(key: keyof Adjust, label: string, min: number, max: number, suffix = "%") {
    return (
      <label>
        {label} · {s[key]}
        {suffix}
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          value={Number(s[key])}
          onChange={(e) => update({ [key]: +e.target.value })}
        />
      </label>
    );
  }
  async function run() {
    fail("");
    wait(true);
    save([]);
    try {
      if (!s.label.trim() && id === "image-watermark") throw Error("Enter watermark text.");
      if (split && W < s.slices) throw Error("Choose a wider image or fewer slides.");
      size(W, H);
      const original = document.createElement("canvas"),
        results: Result[] = [];
      draw(original, id, img, s, false);
      const n = split ? s.slices : 1;
      const slice = document.createElement("canvas");
      for (let i = 0; i < n; i++) {
        if (split) {
          const left = Math.round((i * W) / n);
          slice.width = Math.round(((i + 1) * W) / n) - left;
          slice.height = H;
          slice.getContext("2d")!.drawImage(original, -left, 0);
        }
        const blob = await png(split ? slice : original);
        if (results.reduce((t, r) => t + r.blob.size, blob.size) > 40 * 1024 * 1024)
          throw Error("Export exceeds 40 MiB. Resize the source first.");
        results.push({
          name: split ? "slide-" + String(i + 1).padStart(2, "0") + ".png" : id + ".png",
          blob,
        });
      }
      if (split) {
        const { zipSync } = await import("fflate");
        const entries: Record<string, Uint8Array> = {};
        for (const r of results) entries[r.name] = new Uint8Array(await r.blob.arrayBuffer());
        results.unshift({
          name: "slides.zip",
          blob: new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], {
            type: "application/zip",
          }),
        });
      }
      save(results);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Export failed. Try a smaller image.");
    } finally {
      wait(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <fieldset disabled={busy} className="panel min-w-0">
        <canvas
          className={"visual-preview checks " + (colors ? "cursor-crosshair" : "")}
          ref={canvas}
          aria-label="Image preview"
          onClick={(e) => {
            if (!colors) return;
            const c = e.currentTarget,
              r = c.getBoundingClientRect();
            pick(
              hex(
                c
                  .getContext("2d")!
                  .getImageData(
                    Math.floor(((e.clientX - r.left) * c.width) / r.width),
                    Math.floor(((e.clientY - r.top) * c.height) / r.height),
                    1,
                    1,
                  ).data,
              ),
            );
          }}
        />
        <div className="spread">
          <p>
            {W} × {H} px
          </p>
          <button type="button" onClick={clear}>
            Change image
          </button>
        </div>
        {colors && (
          <>
            <p>Select a point to sample its color or copy a dominant swatch.</p>
            {!swatches.length && <p>No opaque colors detected.</p>}
            {[...(sample ? [sample] : []), ...swatches].map((v, i) => (
              <div className="controls" key={i}>
                <span className="swatch" style={{ background: v }} />
                <code>{v}</code>
                {sample && i === 0 && "Selected"}
                <CopyButton value={v} />
              </div>
            ))}
          </>
        )}
        {id === "photo-editor" && (
          <>
            <div className="fields">
              {range("brightness", "Brightness", 0, 200)}
              {range("contrast", "Contrast", 0, 200)}
              {range("saturation", "Saturation", 0, 200)}
            </div>
            <div className="controls">
              <button type="button" onClick={() => update({ turn: (s.turn + 90) % 360 })}>
                Rotate 90°
              </button>
              <button
                type="button"
                aria-pressed={s.mirror}
                onClick={() => update({ mirror: !s.mirror })}
              >
                Mirror
              </button>
              <button type="button" onClick={() => update(initial)}>
                Reset
              </button>
            </div>
          </>
        )}
        {split && range("slices", "Slides", 2, 10, "")}
        {shot && (
          <div className="fields">
            {range("padding", "Padding", 0, 30)}
            {range("corner", "Corner radius", 0, 30)}
            <label>
              <input
                type="checkbox"
                checked={s.shadow}
                onChange={(e) => update({ shadow: e.target.checked })}
              />{" "}
              Shadow
            </label>
          </div>
        )}
        {social && (
          <div className="fields">
            <label>
              Size
              <select value={s.preset} onChange={(e) => update({ preset: e.target.value })}>
                <option value="1080x1350">Portrait post · 4:5</option>
                <option value="1080x1080">Square · 1:1</option>
                <option value="1080x1920">Story · 9:16</option>
                <option value="1280x720">Video thumbnail · 16:9</option>
                <option value="1200x630">Link preview</option>
              </select>
            </label>
            <label>
              Framing
              <select value={s.fit} onChange={(e) => update({ fit: e.target.value })}>
                <option>Fill</option>
                <option>Fit</option>
              </select>
            </label>
          </div>
        )}
        {(shot || (social && s.fit === "Fit")) && (
          <div className="fields">
            <label>
              Start color
              <input type="color" value={s.a} onChange={(e) => update({ a: e.target.value })} />
            </label>
            <label>
              End color
              <input type="color" value={s.b} onChange={(e) => update({ b: e.target.value })} />
            </label>
          </div>
        )}
        {(social || id === "image-watermark") && (
          <>
            <label>
              {social ? "Headline (optional)" : "Watermark text"}
              <input
                value={s.label}
                required={!social}
                maxLength={100}
                onChange={(e) => update({ label: e.target.value })}
              />
            </label>
            <div className="fields">
              <label>
                Position
                <select value={s.position} onChange={(e) => update({ position: e.target.value })}>
                  <option>Top</option>
                  <option>Center</option>
                  <option>Bottom</option>
                </select>
              </label>
              <label>
                Text color
                <input
                  type="color"
                  value={s.ink}
                  onChange={(e) => update({ ink: e.target.value })}
                />
              </label>
              {range("scale", "Text size", 1, 18)}
              {range("opacity", "Opacity", 5, 100)}
            </div>
          </>
        )}
        {!colors && (
          <button className="action" type="submit">
            {busy ? "Preparing…" : split ? "Export slides" : "Export PNG"}
          </button>
        )}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {out.length > 0 && (
        <div className="panel">
          {out.map((r) => (
            <div className="controls" key={r.name}>
              <Download {...r} />
              {r.name} · {Math.ceil(r.blob.size / 1024)} KiB
            </div>
          ))}
          {!split && <ContinueImage result={out[0]} id={id} />}
        </div>
      )}
    </form>
  );
}
