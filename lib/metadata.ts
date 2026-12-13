export async function readTags(f: Blob) {
  const reader = await import("exifreader");
  const t = reader.default.load(await f.arrayBuffer());
  return Object.entries(t)
    .filter(([k]) => /^(GPS|Make$|Model$|DateTime|Orientation|Software|Artist|Lens)/.test(k))
    .map(([k, v]) => k + " · " + String(v.description).slice(0, 100));
}
export async function strip(f: File, jpg: boolean) {
  const bytes = new Uint8Array(await f.arrayBuffer()),
    v = new DataView(bytes.buffer);
  const parts: Blob[] = [];
  if (jpg) {
    parts.push(f.slice(0, 2));
    for (let i = 2; i < bytes.length;) {
      if (bytes[i] !== 255) break;
      const marker = bytes[i + 1];
      if (marker === 218) {
        for (let j = i + 2; j < bytes.length - 1; j++)
          if (bytes[j] === 255 && bytes[j + 1] > 223 && bytes[j + 1] < 255)
            throw Error("Unsupported metadata after scan.");
        if (v.getUint16(bytes.length - 2) !== 65497) break;
        parts.push(f.slice(i));
        return new Blob(parts, { type: "image/jpeg" });
      }
      const len = v.getUint16(i + 2) + 2;
      if (len < 4 || i + len > bytes.length) break;
      if (
        marker === 238 &&
        (len !== 16 || String.fromCharCode(...bytes.slice(i + 4, i + 9)) !== "Adobe")
      )
        throw Error("Unknown APP14 data. Use re-encode.");
      if (
        marker === 224 &&
        (len > 18 || String.fromCharCode(...bytes.slice(i + 4, i + 9)) !== "JFIF\0")
      )
        throw Error("Embedded preview detected. Use re-encode.");
      if (marker === 226 && String.fromCharCode(...bytes.slice(i + 4, i + 16)) !== "ICC_PROFILE\0")
        throw Error("Unknown APP2 data. Use re-encode.");
      if (marker < 224 || [224, 226, 238].includes(marker)) parts.push(f.slice(i, i + len));
      i += len;
    }
  } else {
    parts.push(f.slice(0, 8));
    for (let i = 8; i + 12 <= bytes.length;) {
      const len = v.getUint32(i) + 12,
        tag = String.fromCharCode(...bytes.slice(i + 4, i + 8));
      if (i + len > bytes.length) break;
      if (
        ["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "sRGB", "gAMA", "cHRM", "iCCP", "pHYs"].includes(
          tag,
        )
      )
        parts.push(f.slice(i, i + len));
      if (tag === "IEND") return new Blob(parts, { type: "image/png" });
      i += len;
    }
  }
  throw Error("Unsupported image structure.");
}
