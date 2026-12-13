"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { lookup, type Slug } from "@/lib/image-tools";
import type { Result } from "@/lib/jobs";
import { ArrowRight, Download as SaveIcon, Copy } from "lucide-react";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [message, set] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      disabled={!value}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          set("Select and copy manually");
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => set(""), 2300);
      }}
    >
      <Copy size={14} className="inline" /> {message || label}
    </button>
  );
}
export function Download({ blob, name }: { blob: Blob; name: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const a = ref.current!;
    const url = URL.createObjectURL(blob);
    a.href = url;
    return () => {
      a.removeAttribute("href");
      URL.revokeObjectURL(url);
    };
  }, [blob]);
  return (
    <a className="action" ref={ref} download={name}>
      <SaveIcon size={16} /> Download {name.split(".").pop()?.toUpperCase()}
    </a>
  );
}
export function TextResult({ text, name = "result.txt" }: { text: string; name?: string }) {
  return (
    <>
      <label>
        Result
        <textarea
          rows={Math.max(2, Math.min(10, text.split("\n").length + 1))}
          readOnly
          value={text}
        />
      </label>
      {text && (
        <div className="controls">
          <CopyButton value={text} />
          <Download blob={new Blob([text], { type: "text/plain;charset=utf-8" })} name={name} />
        </div>
      )}
    </>
  );
}

// A single in-memory handoff. Navigation never carries the file or its name in the URL.
let pending: { to: Slug; file: File } | undefined;
let expiry: ReturnType<typeof setTimeout> | undefined;
function clear() {
  pending = undefined;
  clearTimeout(expiry);
}
export function takeFile(to: Slug) {
  const file = pending?.to === to ? pending.file : undefined;
  clear();
  return file;
}
export function ContinueImage({ result, id }: { result: Result; id: Slug }) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(result.blob.type) ||
    result.blob.size > 20971520
  )
    return null;
  const choices: Slug[] = [
    "image-resizer",
    "image-cropper",
    "image-compressor",
    "image-to-pdf",
    "application-photo",
  ];
  return (
    <div className="next-steps">
      <strong>Continue with this image</strong>
      <div className="controls">
        {choices
          .filter((to) => to !== id)
          .slice(0, 4)
          .map((to) => (
            <Link
              key={to}
              prefetch={false}
              href={"/tools/" + to}
              onNavigate={() => {
                clear();
                pending = {
                  to,
                  file: new File([result.blob], result.name, { type: result.blob.type }),
                };
                expiry = setTimeout(clear, 30000);
              }}
            >
              {lookup(to)!.name} <ArrowRight className="inline" size={14} />
            </Link>
          ))}
      </div>
    </div>
  );
}
