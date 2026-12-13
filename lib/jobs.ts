export const defaults = {
  width: 800,
  height: 600,
  percent: 50,
  ratio: "Free",
  unit: "Pixels",
  lock: true,
  quality: 85,
  target: 50,
  measure: "KB",
  mode: "Quality",
  resize: false,
  format: "Original",
  bg: "#ffffff",
  transparent: true,
  scale: "1",
  detail: 8,
  threshold: 128,
  rotation: 0,
  rect: { x: 0, y: 0, width: 0, height: 0 },
  dpi: 150,
  paper: "A4",
  landscape: false,
  margin: 10,
  gap: 3,
  copies: 6,
  fit: "Fit",
  range: "",
  photoW: 35,
  photoH: 45,
  physical: "mm",
  normalize: false,
  label: "",
  placement: "Center",
  fontSize: 18,
  opacity: 65,
  numbers: true,
  order: [] as { page: number; turn: number }[],
  outputWidth: 400,
  outputHeight: 500,
};
export type Settings = typeof defaults;
export type Result = { blob: Blob; name: string; info?: string };
export function size(w: number, h: number, max = 24000000) {
  if (
    !Number.isSafeInteger(w) ||
    !Number.isSafeInteger(h) ||
    Math.min(w, h) < 1 ||
    Math.max(w, h) > 16384 ||
    w * h > max
  )
    throw Error("Dimensions exceed the supported image size.");
}
export function pages(s: string, count: number) {
  if (count < 1 || count > 100) throw Error("Choose a document with 1–100 pages.");
  if (!s.trim()) return [Array.from({ length: count }, (_, i) => i)];
  const seen = new Set<number>();
  return s.split(",").map((part, i) => {
    const pair = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!pair) throw Error("Invalid range " + (i + 1));
    const a = +pair[1],
      b = +(pair[2] || a);
    if (a < 1 || a > b || b > count) throw Error("Check page limits in range " + (i + 1));
    return Array.from({ length: b - a + 1 }, (_, j) => {
      if (seen.has(a + j)) throw Error("Remove duplicate pages.");
      seen.add(a + j);
      return a + j - 1;
    });
  });
}
export async function inspect(f: Blob) {
  if (!f.size || f.size > 20971520) throw Error("Choose a nonempty file up to 20 MiB.");
  const b = new Uint8Array(await f.slice(0, 1048576).arrayBuffer()),
    v = new DataView(b.buffer);
  const str = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));
  if (
    b[0] === 137 &&
    str(1, 3) === "PNG" &&
    v.getUint32(4) === 0x0d0a1a0a &&
    str(12, 4) === "IHDR"
  ) {
    size(v.getUint32(16), v.getUint32(20));
    for (let i = 8; i + 8 < b.length; i += 12 + v.getUint32(i)) {
      if (str(i + 4, 4) === "acTL") throw Error("Animated PNG is unsupported.");
      if (str(i + 4, 4) === "IDAT") return "png";
    }
  }
  if (b[0] === 255 && b[1] === 216) {
    for (let i = 2; i + 9 < b.length && b[i] === 255;) {
      if (b[i + 1] === 255) {
        i++;
        continue;
      }
      if ([192, 193, 194].includes(b[i + 1])) {
        size(v.getUint16(i + 7), v.getUint16(i + 5));
        return "jpg";
      }
      i += 2 + v.getUint16(i + 2);
    }
  }
  if (str(0, 4) === "RIFF" && str(8, 4) === "WEBP") {
    const type = str(12, 4);
    if (type === "VP8X") {
      if (b[20] & 2) throw Error("Animated WebP is unsupported.");
      size(1 + (v.getUint32(24, true) & 16777215), 1 + (v.getUint32(27, true) & 16777215));
    } else if (type === "VP8L") {
      const x = v.getUint32(21, true);
      size((x & 16383) + 1, ((x >>> 14) & 16383) + 1);
    } else if (type === "VP8 ") size(v.getUint16(26, true) & 16383, v.getUint16(28, true) & 16383);
    else throw Error("Invalid WebP.");
    return "webp";
  }
  throw Error("Choose a supported static image with a valid header.");
}
