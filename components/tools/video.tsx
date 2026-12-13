"use client";
import { useEffect, useRef, useState } from "react";
import { Picker } from "./picker";
import { ContinueImage, Download } from "./outputs";
import { size, type Result } from "@/lib/jobs";
import { png } from "@/lib/visual";
export default function Video() {
  const [url, set] = useState(""),
    [error, fail] = useState(""),
    [out, save] = useState<Result>(),
    [ready, enable] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const version = useRef(0);
  useEffect(
    () => () => {
      version.current++;
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function capture() {
    const v = ref.current!;
    v.pause();
    save(undefined);
    fail("");
    try {
      if (v.seeking || v.readyState < 2) throw Error("Wait for the frame to load.");
      size(v.videoWidth, v.videoHeight, 12000000);
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext("2d")!.drawImage(v, 0, 0);
      const name = "frame-" + Math.round(v.currentTime * 1000) + "ms.png";
      const blob = await png(c);
      if (ref.current === v) save({ name, blob });
    } catch (e) {
      fail(e instanceof Error ? e.message : "Frame unavailable.");
    }
  }
  return (
    <>
      {!url ? (
        <Picker
          accept="video/mp4,video/webm,video/quicktime"
          hint="MP4, WebM or MOV · 250 MiB · frames up to 12 MP"
          onPick={async (files) => {
            const request = ++version.current;
            const f = files[0];
            fail("");
            if (files.length !== 1 || !f.size || f.size > 250 * 1048576) {
              fail("Choose one video up to 250 MiB.");
              return;
            }
            let header: Uint8Array;
            try {
              header = new Uint8Array(await f.slice(0, 12).arrayBuffer());
            } catch {
              if (version.current === request) fail("Cannot open this video.");
              return;
            }
            if (version.current !== request) return;
            if (
              String.fromCharCode(...header.slice(4, 8)) !== "ftyp" &&
              header.slice(0, 4).join() !== "26,69,223,163"
            ) {
              fail("Choose an MP4, WebM or MOV video.");
              return;
            }
            set(URL.createObjectURL(f));
          }}
        />
      ) : (
        <div className="panel">
          <video
            ref={ref}
            src={url}
            controls
            playsInline
            preload="auto"
            className="max-h-96 w-full"
            onLoadedData={() => enable(true)}
            onError={() => {
              enable(false);
              fail("Cannot decode this video. Try a different codec.");
            }}
          />
          <button className="action" disabled={!ready} onClick={capture}>
            Capture frame
          </button>
          {out && <Frame result={out} />}
          <button
            onClick={() => {
              set("");
              save(undefined);
              enable(false);
              fail("");
            }}
          >
            Change video
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
function Frame({ result }: { result: Result }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const src = URL.createObjectURL(result.blob);
    ref.current!.src = src;
    return () => URL.revokeObjectURL(src);
  }, [result]);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- Local frame */}
      <img ref={ref} className="mx-auto max-h-64" alt="Captured frame" />
      <Download {...result} />
      <ContinueImage result={result} id="video-frame-extractor" />
    </>
  );
}
