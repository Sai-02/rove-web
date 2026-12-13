"use client";
import { useState, useRef, useEffect } from "react";
import type { Slug } from "@/lib/image-tools";
import { Picker } from "./picker";
import { Download, TextResult } from "./outputs";
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const signatures: Record<string, string> = {
  "89504e470d0a1a0a": "PNG",
  ffd8ff: "JPEG",
  "47494638": "GIF",
  "25504446": "PDF",
  "504b0304": "ZIP or ZIP-based document",
  "504b0506": "ZIP",
  "1f8b": "GZIP",
  "52494646": "RIFF (WAV, WebP or AVI)",
  "494433": "ID3 audio",
  "424d": "BMP",
  "4f676753": "Ogg",
  "377abcaf271c": "7-Zip",
};
export default function Archive({ id }: { id: Slug }) {
  const zip = id === "zip-creator";
  const [files, set] = useState<File[]>([]),
    [output, save] = useState<Blob>(),
    [result, show] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function reset(next: File[]) {
    stop.current();
    set(next);
    fail("");
    show("");
    save(undefined);
    wait(false);
  }
  function pick(list: File[]) {
    const next = zip ? [...files, ...list] : list;
    if (
      next.length > (zip ? 50 : 1) ||
      next.some((f) => !f.size) ||
      next.reduce((n, f) => n + f.size, 0) > 33554432
    ) {
      reset(files);
      fail(
        "Choose " +
          (zip ? "up to 50 files" : "one file") +
          " with nonempty content, up to 32 MiB total.",
      );
      return;
    }
    if (
      zip &&
      (next.some((f) => /[/\\:\x00-\x1f]/.test(f.name) || /^\.+$/.test(f.name)) ||
        new Set(next.map((f) => f.name.toLowerCase())).size < next.length)
    ) {
      reset(files);
      fail("Choose unique file names without path separators.");
      return;
    }
    reset(next);
  }
  async function run() {
    reset(files);
    wait(true);
    let stale = false;
    stop.current = () => {
      stale = true;
    };
    try {
      if (zip) {
        const blob = await new Promise<Blob>((resolve, reject) => {
          const worker = new Worker(new URL("../../lib/archive.worker.ts", import.meta.url), {
            type: "module",
          });
          const timer = setTimeout(() => finish(), 30000);
          function finish(b?: Blob) {
            clearTimeout(timer);
            worker.terminate();
            if (b) resolve(b);
            else reject(Error("Archive creation failed."));
          }
          stop.current = () => {
            stale = true;
            finish();
          };
          worker.onerror = () => finish();
          worker.onmessage = (e) => finish(e.data);
          worker.postMessage(files.map((f) => ({ name: f.name, blob: f })));
        });
        if (!stale) save(blob);
      } else {
        const buffer = await files[0].arrayBuffer();
        const digest = await crypto.subtle.digest("SHA-256", buffer);
        const prefix = hex(new Uint8Array(buffer.slice(0, 32)));
        const type =
          Object.entries(signatures).find(([key]) => prefix.startsWith(key))?.[1] ??
          "Unknown format";
        if (!stale)
          show(
            [
              type,
              files[0].size + " bytes",
              "First bytes · " + prefix.match(/../g)?.join(" "),
              "SHA-256",
              hex(new Uint8Array(digest)),
            ].join("\n"),
          );
      }
    } catch {
      if (!stale) fail("Unable to process this file. Try a smaller selection or another browser.");
    } finally {
      if (!stale) wait(false);
    }
  }
  return (
    <>
      {(!files.length || zip) && (
        <Picker
          multiple={zip}
          onPick={pick}
          hint={(zip ? "Up to 50 files" : "One file") + " · 32 MiB total"}
        />
      )}
      {files.length > 0 && (
        <div className="panel">
          {files.map((f, i) => (
            <div className="spread gap-3" key={i}>
              <span>
                {f.name} · {f.size} bytes
              </span>
              <button onClick={() => reset(files.filter((_, j) => i !== j))}>Remove</button>
            </div>
          ))}
          <button type="button" className="action" disabled={busy} onClick={run}>
            {busy ? "Processing…" : zip ? "Create ZIP" : "Inspect file"}
          </button>
          {output && <Download blob={output} name="rove.zip" />}
          {result && <TextResult text={result} />}
          <button onClick={() => reset([])}>Clear</button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
