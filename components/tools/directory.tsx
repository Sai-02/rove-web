"use client";
import { useMounted } from "@/hooks/use-mounted";
import { Search } from "lucide-react";
import { useRef, useEffect, useState } from "react";
import { categories, tools } from "@/lib/image-tools";
import { ToolGrid } from "./grid";
import Link from "next/link";
const top = [
  "photo-editor",
  "image-compressor",
  "image-resizer",
  "application-photo",
  "pdf-studio",
  "merge-pdf",
  "pdf-editor",
  "compress-pdf",
  "screenshot-studio",
  "social-image-maker",
  "json-formatter",
  "csv-studio",
];
const rank = (id: string) => (top.includes(id) ? top.indexOf(id) : top.length);
export function Directory() {
  const ready = useMounted();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const [q, set] = useState(""),
    [category, select] = useState("");
  const studios = [
    "screenshot-studio",
    "photo-editor",
    "pdf-studio",
    "csv-studio",
    "social-image-maker",
    "pdf-editor",
    "markdown-editor",
  ];
  const workflows = [
    "application-photo",
    "passport-photo-maker",
    "image-to-pdf",
    "carousel-splitter",
    "image-compressor",
    "invoice-generator",
  ];
  const items = tools.filter(
    (t) =>
      (!category ||
        category === t.category ||
        (category === "studios" && studios.includes(t.slug)) ||
        (category === "workflows" && workflows.includes(t.slug))) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((w) =>
          [t.name, t.description, t.category, t.title, t.tip].join(" ").toLowerCase().includes(w),
        ),
  );
  return (
    <div className="studio directory">
      <div className="search-bar">
        <Search size={20} />
        <input
          ref={input}
          aria-keyshortcuts="Control+k Meta+k"
          disabled={!ready}
          type="search"
          aria-label="Search tools"
          placeholder="Search tools or formats…"
          value={q}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") set("");
          }}
        />
        {!q && <kbd aria-hidden>Ctrl K</kbd>}
      </div>
      <div className="filters">
        {["", "studios", "workflows", ...categories].map((c) => (
          <button disabled={!ready} key={c} aria-pressed={category === c} onClick={() => select(c)}>
            {c === "pdf" ? "PDF" : c || "All tools"}
          </button>
        ))}
      </div>
      {category === "studios" && (
        <p className="text-center">Edit and preview your work in one place.</p>
      )}
      {category === "workflows" && (
        <p className="text-center">
          From a photo to a print sheet, or a stack of images to a single PDF.
        </p>
      )}
      <p className="text-center text-sm" role="status">
        {items.length} {items.length === 1 ? "tool" : "tools"}
      </p>
      {!items.length && (
        <button
          onClick={() => {
            set("");
            select("");
          }}
        >
          Clear filters
        </button>
      )}
      {categories.map((c) => {
        const group = items
          .filter((t) => t.category === c)
          .sort((a, b) => rank(a.slug) - rank(b.slug));
        return group.length ? (
          <section key={c}>
            <h2 className="sub capitalize">
              {["image", "pdf"].includes(c) ? (
                <Link href={"/tools/category/" + c}>{c === "pdf" ? "PDF" : "Image"} tools ↗</Link>
              ) : (
                c + " tools"
              )}
            </h2>
            <ToolGrid items={group} />
          </section>
        ) : null;
      })}
    </div>
  );
}
