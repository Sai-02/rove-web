import { Zip, ZipPassThrough } from "fflate";
import type { Result } from "./jobs";
self.onmessage = async ({ data }: { data: Result[] }) => {
  try {
    const chunks: BlobPart[] = [];
    const archive = new Zip((error, chunk, last) => {
      if (error) throw error;
      chunks.push(new Uint8Array(chunk));
      if (last) postMessage(new Blob(chunks, { type: "application/zip" }));
    });
    for (const result of data) {
      const entry = new ZipPassThrough(result.name);
      archive.add(entry);
      const reader = result.blob.stream().getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        entry.push(value);
      }
      entry.push(new Uint8Array(), true);
    }
    archive.end();
  } catch {
    postMessage(null);
  }
};
