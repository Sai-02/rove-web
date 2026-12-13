import { size } from "./jobs";
export const initial = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  mirror: false,
  turn: 0,
  a: "#087bea",
  b: "#6adcff",
  padding: 12,
  corner: 4,
  shadow: true,
  label: "",
  position: "Bottom",
  opacity: 80,
  scale: 6,
  ink: "#ffffff",
  preset: "1080x1350",
  fit: "Fill",
  slices: 3,
};
export type Adjust = typeof initial;
export function dimensions(id: string, img: ImageBitmap, s: Adjust) {
  if (id === "social-image-maker") return s.preset.split("x").map(Number);
  let { width: w, height: h } = img;
  if (id === "photo-editor" && s.turn % 180) [w, h] = [h, w];
  const pad = id === "screenshot-studio" ? Math.round((Math.max(w, h) * s.padding) / 100) : 0;
  return [w + 2 * pad, h + 2 * pad];
}
export function draw(
  canvas: HTMLCanvasElement,
  id: string,
  img: ImageBitmap,
  s: Adjust,
  preview: boolean,
) {
  const [W, H] = dimensions(id, img, s);
  const k = preview ? Math.min(1, 1100 / Math.max(W, H)) : 1;
  const w = (canvas.width = Math.max(1, Math.round(W * k))),
    h = (canvas.height = Math.max(1, Math.round(H * k)));
  size(w, h);
  const c = canvas.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.save();
  c.scale(w / W, h / H);
  const social = id === "social-image-maker",
    shot = id === "screenshot-studio",
    photo = id === "photo-editor";
  if (shot || social) {
    const gradient = c.createLinearGradient(0, 0, W, H);
    gradient.addColorStop(0, s.a);
    gradient.addColorStop(1, s.b);
    c.fillStyle = gradient;
    c.fillRect(0, 0, W, H);
    const scale = shot
      ? 1
      : (s.fit === "Fill" ? Math.max : Math.min)(W / img.width, H / img.height);
    const iw = img.width * scale,
      ih = img.height * scale,
      x = (W - iw) / 2,
      y = (H - ih) / 2;
    if (shot) {
      c.save();
      c.beginPath();
      c.roundRect(x, y, iw, ih, (Math.min(iw, ih) * s.corner) / 100);
      if (s.shadow) {
        c.shadowBlur = Math.min(iw, ih) * 0.07 * k;
        c.shadowOffsetY = ih * 0.025 * k;
        c.shadowColor = "#09132b70";
        c.fillStyle = "#fff";
        c.fill();
        c.shadowColor = "transparent";
      }
      c.clip();
    }
    c.drawImage(img, x, y, iw, ih);
    if (shot) c.restore();
  } else {
    c.translate(W / 2, H / 2);
    if (photo) {
      if (s.mirror) c.scale(-1, 1);
      c.rotate((s.turn * Math.PI) / 180);
    }
    c.drawImage(img, -img.width / 2, -img.height / 2);
  }
  c.restore();
  if (photo && (s.brightness !== 100 || s.contrast !== 100 || s.saturation !== 100)) {
    // Process in strips to cap extra memory for large photos.
    for (let y = 0; y < h; y += 256) {
      const strip = c.getImageData(0, y, w, Math.min(256, h - y)),
        d = strip.data;
      for (let i = 0; i < d.length; i += 4) {
        const gray = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
        for (let n = i; n < i + 3; n++)
          d[n] =
            ((((gray + ((d[n] - gray) * s.saturation) / 100) * s.brightness) / 100 - 128) *
              s.contrast) /
              100 +
            128;
      }
      c.putImageData(strip, 0, y);
    }
  }
  if ((id === "image-watermark" || social) && s.label.trim()) {
    c.scale(w / W, h / H);
    const font = Math.min((W * s.scale) / 100, H * 0.2);
    c.font = "bold " + font + "px Arial,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.globalAlpha = s.opacity / 100;
    c.shadowColor = "#000b";
    c.shadowBlur = font * 0.14 * k;
    c.fillStyle = s.ink;
    const y =
      s.position === "Center"
        ? H / 2
        : s.position === "Top"
          ? font * 0.7 + H * 0.05
          : H * 0.95 - font * 0.7;
    c.fillText(s.label.trim(), W / 2, y, W * 0.9);
  }
  if (id === "carousel-splitter" && preview) {
    c.strokeStyle = "white";
    c.lineWidth = 2;
    c.shadowColor = "#000";
    c.shadowBlur = 3;
    c.setLineDash([6, 3]);
    for (let i = 1; i < s.slices; i++) {
      c.beginPath();
      c.moveTo((w * i) / s.slices, 0);
      c.lineTo((w * i) / s.slices, h);
      c.stroke();
    }
  }
}
export function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Could not encode this image."))),
      "image/png",
    ),
  );
}
export function hex(values: Uint8ClampedArray | number[]) {
  return (
    "#" +
    Array.from(values)
      .slice(0, 3)
      .map((x) => Math.round(x).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
export function palette(img: ImageBitmap) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 120;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 120, 120);
  const data = ctx.getImageData(0, 0, 120, 120).data;
  const bins = new Map<number, number[]>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = (data[i] >> 5) * 64 + (data[i + 1] >> 5) * 8 + (data[i + 2] >> 5);
    const v = bins.get(key) ?? [0, 0, 0, 0];
    v[0] += data[i];
    v[1] += data[i + 1];
    v[2] += data[i + 2];
    v[3]++;
    bins.set(key, v);
  }
  return Array.from(bins.values())
    .sort((a, b) => b[3] - a[3])
    .slice(0, 6)
    .map((v) => hex(v.map((x) => x / v[3])));
}
