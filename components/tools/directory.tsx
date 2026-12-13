"use client";
import { useMounted } from "@/hooks/use-mounted";
import { useState } from "react";
import { categories, tools } from "@/lib/image-tools";
import { ToolGrid } from "./grid";
import Link from "next/link";
export function Directory() {
  const ready = useMounted();
  const [q, set] = useState(""),
    [category, select] = useState("");
  const items = tools.filter(
    (t) =>
      (!category || category === t.category) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((w) =>
          [t.name, t.description, t.category, t.title, t.tip].join(" ").toLowerCase().includes(w),
        ),
  );
  return (
    <div className="studio">
      <input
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
      <div className="filters">
        {["", ...categories].map((c) => (
          <button disabled={!ready} key={c} aria-pressed={category === c} onClick={() => select(c)}>
            {c === "pdf" ? "PDF" : c || "All tools"}
          </button>
        ))}
      </div>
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
        const group = items.filter((t) => t.category === c);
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
