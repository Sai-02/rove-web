"use client";
import { useEffect, useRef } from "react";
export function DownloadText({ text, svg }: { text: string; svg: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(
      new Blob([text], { type: svg ? "image/svg+xml" : "application/json" }),
    );
    const a = link.current!;
    a.href = url;
    return () => {
      a.removeAttribute("href");
      URL.revokeObjectURL(url);
    };
  }, [text, svg]);
  return (
    <a ref={link} download={svg ? "code.svg" : "formatted.json"}>
      Download {svg ? "SVG" : "JSON"}
    </a>
  );
}
