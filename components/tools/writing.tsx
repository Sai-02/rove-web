"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { diffLines } from "diff";
import type { Slug } from "@/lib/image-tools";
import { Download, TextResult } from "./outputs";
const Csv = dynamic(() => import("./csv"));
const Markdown = dynamic(() => import("react-markdown"));
function convert(id: Slug, text: string, mode: string, other: string, options: boolean[]) {
  if (!text && !(id === "diff-checker" && other)) return "";
  if (id === "text-cleaner") {
    let lines = text.split(/\r?\n/);
    const [trim, spaces, blank, dedupe, sort] = options;
    if (trim) lines = lines.map((v) => v.trim());
    if (spaces) lines = lines.map((v) => v.replace(/[ \t]+/g, " "));
    if (blank) lines = lines.filter((v) => v.trim());
    if (dedupe) lines = Array.from(new Set(lines));
    if (sort) lines.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    return lines.join("\n");
  }
  if (id === "diff-checker") {
    const parts = diffLines(text, other, { maxEditLength: 1500, timeout: 300 });
    if (!parts) throw Error("These inputs differ too much. Compare smaller sections.");
    if (parts.every((p) => !p.added && !p.removed)) return "No differences.";
    return parts
      .map((p) =>
        p.value
          .replace(/\n$/, "")
          .split("\n")
          .map((line) => (p.added ? "+ " : p.removed ? "- " : "  ") + line)
          .join("\n"),
      )
      .join("\n");
  }
  if (id === "base64-converter") {
    if (mode === "Decode") {
      const bytes = Uint8Array.from(atob(text), (x) => x.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    let s = "";
    for (const c of new TextEncoder().encode(text)) s += String.fromCharCode(c);
    return btoa(s);
  }
  if (id === "url-toolkit") {
    if (mode === "Encode") return encodeURIComponent(text);
    if (mode === "Decode") return decodeURIComponent(text);
    const url = new URL(text);
    if (!["http:", "https:"].includes(url.protocol))
      throw Error("Use a web address starting with http or https.");
    for (const name of new Set(url.searchParams.keys()))
      if (/^(utm_.*|gclid|fbclid|msclkid|mc_eid|mc_cid)$/i.test(name))
        url.searchParams.delete(name);
    return url.href;
  }
  return "";
}
function Regex({ text }: { text: string }) {
  const [pattern, change] = useState(""),
    [flags, toggle] = useState(""),
    [result, show] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const [tested, mark] = useState("");
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);
  function run() {
    mark(text);
    wait(true);
    show("");
    fail("");
    const w = new Worker(new URL("../../lib/regex.worker.ts", import.meta.url), { type: "module" });
    const timer = setTimeout(() => finish("Expression timed out. Try a simpler pattern."), 1800);
    cancel.current = () => {
      w.terminate();
      clearTimeout(timer);
    };
    function finish(err: string, value = "") {
      cancel.current();
      wait(false);
      fail(err);
      show(value);
    }
    w.onerror = () => finish("Pattern worker unavailable.");
    w.onmessage = (e) => finish(e.data.error || "", e.data.result);
    w.postMessage({ pattern, text, flags });
  }
  return (
    <>
      <fieldset className="min-w-0" disabled={busy}>
        <label>
          Pattern
          <input
            value={pattern}
            maxLength={500}
            placeholder="e.g. [0-9]+"
            onChange={(e) => {
              change(e.target.value);
              show("");
              fail("");
            }}
          />
        </label>
        <div className="controls my-4">
          {["Ignore case", "Multiline", "Dot all", "Unicode"].map((name, i) => {
            const flag = "imsu"[i];
            return (
              <label key={flag}>
                <input
                  type="checkbox"
                  checked={flags.includes(flag)}
                  onChange={(e) => {
                    show("");
                    fail("");
                    toggle(e.target.checked ? flags + flag : flags.replace(flag, ""));
                  }}
                />{" "}
                {name}
              </label>
            );
          })}
        </div>
        <button onClick={run} className="action">
          {busy ? "Checking…" : "Run test"}
        </button>
      </fieldset>
      {tested === text && error && <p role="alert">{error}</p>}
      {tested === text && result && <TextResult text={result} />}
    </>
  );
}
export default function Writing({ id }: { id: Slug }) {
  const csv = id === "csv-studio",
    md = id === "markdown-editor",
    diff = id === "diff-checker",
    regex = id === "regex-tester",
    url = id === "url-toolkit";
  const [text, write] = useState(""),
    [other, revise] = useState(""),
    [mode, select] = useState(url ? "Clean URL" : "Encode"),
    [options, check] = useState([true, true, true, false, false]);
  const [error, fail] = useState("");
  const version = useRef(0);
  const limit = md ? 20000 : csv ? 250000 : 50000;
  function set(value: string) {
    version.current++;
    fail("");
    write(value);
  }
  async function read(file: File) {
    const v = ++version.current;
    try {
      if (file.size > limit * 4) throw Error();
      const s = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (s.length > limit) throw Error();
      if (v === version.current) set(s);
    } catch {
      if (v === version.current) fail("Choose UTF-8 text up to " + limit + " characters.");
    }
  }
  let result = "",
    message = "";
  try {
    result = convert(id, text, mode, other, options);
  } catch (e) {
    message =
      diff && e instanceof Error
        ? e.message
        : url
          ? "Check the web address or encoded component."
          : "Enter valid Base64 containing UTF-8 text.";
  }
  return (
    <div className="panel">
      {(csv || md) && (
        <label>
          Open {csv ? "CSV or TSV" : "Markdown"}
          <input
            type="file"
            accept={csv ? ".csv,.tsv,.txt" : ".txt,.md,.markdown"}
            onChange={(e) => {
              if (e.target.files?.[0]) void read(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {(id === "base64-converter" || url) && (
        <label>
          Operation
          <select value={mode} onChange={(e) => select(e.target.value)}>
            {url && <option>Clean URL</option>}
            <option value="Encode">{url ? "Encode component" : "Encode"}</option>
            <option value="Decode">{url ? "Decode component" : "Decode"}</option>
          </select>
        </label>
      )}
      <label>
        {diff ? "Original" : md ? "Markdown" : csv ? "Table data" : regex ? "Test text" : "Input"}
        <textarea
          spellCheck={false}
          autoComplete="off"
          rows={6}
          maxLength={limit}
          placeholder={csv ? "Name,Score\nRia,42" : md ? "## Stay curious" : "Paste or type here…"}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {diff && (
        <label>
          Revised
          <textarea
            rows={6}
            maxLength={limit}
            value={other}
            onChange={(e) => revise(e.target.value)}
          />
        </label>
      )}
      {id === "text-cleaner" && (
        <div className="fields">
          {[
            "Trim edges",
            "Collapse spaces",
            "Remove blank lines",
            "Remove duplicates",
            "Sort lines",
          ].map((name, i) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={options[i]}
                onChange={() => check(options.map((v, j) => (i === j ? !v : v)))}
              />{" "}
              {name}
            </label>
          ))}
        </div>
      )}
      {regex && <Regex text={text} />}
      {(message || error) && <p role="alert">{error || message}</p>}
      {!error && csv && text && <Csv text={text} />}
      {md && text && !error && (
        <>
          <div className="markdown-preview">
            <Markdown
              skipHtml
              disallowedElements={["a", "img"]}
              unwrapDisallowed
              components={{ h1: ({ children }) => <h2>{children}</h2> }}
            >
              {text}
            </Markdown>
          </div>
          <Download name="document.md" blob={new Blob([text], { type: "text/markdown" })} />
        </>
      )}
      {!csv && !md && !regex && !message && <TextResult text={result} />}
      <div className="spread">
        <span className="text-sm">
          {text.length} / {limit}
        </span>
        <button
          onClick={() => {
            set("");
            revise("");
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
