export async function density(blob: Blob, dpi: number) {
  const b = new Uint8Array(21),
    v = new DataView(b.buffer);
  v.setUint32(0, 9);
  b.set([112, 72, 89, 115], 4);
  for (const p of [8, 12]) v.setUint32(p, Math.round(dpi / 0.0254));
  b[16] = 1;
  let crc = -1;
  for (const x of b.slice(4, 17)) {
    crc ^= x;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  v.setUint32(17, ~crc);
  const header = new DataView(await blob.slice(0, 1024).arrayBuffer());
  let offset = 33;
  while (offset + 8 < header.byteLength) {
    const n = header.getUint32(offset),
      tag = header.getUint32(offset + 4);
    if (tag === 0x70485973)
      return new Blob([blob.slice(0, offset), b, blob.slice(offset + 12 + n)], {
        type: "image/png",
      });
    if (tag === 0x49444154) break;
    offset += n + 12;
  }
  return new Blob([blob.slice(0, 33), b, blob.slice(33)], { type: "image/png" });
}
