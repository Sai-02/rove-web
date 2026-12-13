"use client";
import { DownloadText } from "./download-text";
import { useEffect, useState, useRef } from "react";
import type { Slug } from "@/lib/image-tools";
function contrast(fg: string, bg: string) {
  function light(hex: string) {
    return [1, 3, 5].reduce((sum, i, k) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][k] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      );
    }, 0.05);
  }
  return light(bg) / light(fg);
}
export default function Editor({ id }: { id: Slug }) {
  const qr = id === "qr-code-generator",
    json = id === "json-formatter";
  const [input, setInput] = useState(""),
    [kind, setKind] = useState("URL"),
    [pwd, setPassword] = useState(""),
    [auth, setAuth] = useState("WPA"),
    [hidden, setHidden] = useState(false),
    [subject, setSubject] = useState(""),
    [fg, setForeground] = useState("#171720"),
    [bg, setBackground] = useState("#ffffff"),
    [size, setSize] = useState(512),
    [level, setLevel] = useState("M"),
    [indent, setIndent] = useState("2"),
    [mode, setMode] = useState("Format"),
    [out, setOutput] = useState(""),
    [error, setError] = useState(""),
    [png, setPng] = useState(""),
    [notice, setNotice] = useState("");
  const revision = useRef(0);
  function clear() {
    revision.current++;
    setInput("");
    setPassword("");
    setSubject("");
    setNotice("");
    setOutput("");
    setPng("");
    setError("");
  }
  useEffect(() => {
    let live = true;
    let worker: Worker | undefined;
    const timer = setTimeout(async () => {
      setOutput("");
      setPng("");
      setError("");
      setNotice("");
      if (!input) return;
      try {
        if (new Blob([input]).size > (qr ? 4096 : json ? 2097152 : 1048576))
          throw Error("Input exceeds the size limit.");
        if (!qr) {
          worker = new Worker(new URL("../../lib/text.worker.ts", import.meta.url), {
            type: "module",
          });
          worker.onmessage = (e) => {
            if (live) {
              setOutput(e.data.value || "");
              setError(e.data.error || "");
            }
          };
          worker.onerror = () => setError("Cannot start the local editor.");
          worker.postMessage({ s: input, json, mode, indent });
          return;
        }
        const escape = (v: string) => v.replace(/([\\;,:"])/g, "\\$1");
        if (kind === "Wi-Fi" && auth !== "nopass" && !pwd)
          throw Error("Enter the Wi-Fi password or choose Open.");
        if (kind === "URL" && !/^https?:\/\//i.test(input))
          throw Error("Start with https:// or http://");
        if (kind === "URL") new URL(input);
        if (kind === "Email" && !/^[^@\s]+@[^@\s]+$/.test(input))
          throw Error("Enter an email address.");
        if (kind === "Phone" && !/^(?=.*[0-9])\+?[0-9 ()-]+$/.test(input))
          throw Error("Enter a phone number.");
        const data =
          kind === "Wi-Fi"
            ? "WIFI:T:" +
              auth +
              ";S:" +
              escape(input) +
              ";P:" +
              escape(auth === "nopass" ? "" : pwd) +
              ";H:" +
              hidden +
              ";;"
            : kind === "Email"
              ? "mailto:" +
                encodeURIComponent(input).replace("%40", "@") +
                "?subject=" +
                encodeURIComponent(subject)
              : kind === "Phone"
                ? "tel:" + input.replace(/[ ()-]/g, "")
                : input;
        if (size < 96 || size > 2048 || !Number.isInteger(size) || fg === bg || data.length > 6000)
          throw Error("Choose distinct colors and 96–2048 pixels.");
        const q = (await import("qrcode")).default.create(data, {
          errorCorrectionLevel: level as "L" | "M" | "Q" | "H",
        });
        const n = q.modules.size,
          unit = Math.floor(size / (n + 8)),
          pad = Math.floor((size - unit * n) / 2);
        if (unit < 1) throw Error("Increase the size.");
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const c = canvas.getContext("2d")!;
        c.fillStyle = bg;
        c.fillRect(0, 0, size, size);
        c.fillStyle = fg;
        let path = "";
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++)
            if (q.modules.get(y, x)) {
              const a = pad + x * unit,
                b = pad + y * unit;
              c.fillRect(a, b, unit, unit);
              path += "M" + a + " " + b + "h" + unit + "v" + unit + "h-" + unit + "z";
            }
        if (live) {
          setPng(canvas.toDataURL());
          setOutput(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
              size +
              " " +
              size +
              '"><rect width="100%" height="100%" fill="' +
              bg +
              '"/><path fill="' +
              fg +
              '" d="' +
              path +
              '"/></svg>',
          );
        }
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Check your input.");
      }
    }, 180);
    return () => {
      live = false;
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [input, qr, json, mode, indent, kind, pwd, auth, hidden, subject, fg, bg, size, level]);
  return (
    <div
      className="panel"
      onChangeCapture={() => {
        setOutput("");
        setPng("");
        setError("");
        setNotice("");
      }}
    >
      {qr && (
        <label>
          Content
          <select
            value={kind}
            onChange={(e) => {
              clear();
              setKind(e.target.value);
            }}
          >
            {["URL", "Text", "Wi-Fi", "Email", "Phone"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        {qr
          ? kind === "Wi-Fi"
            ? "Network name"
            : kind
          : json
            ? "JSON · up to 2 MiB"
            : "Your text · up to 1 MiB"}
        <textarea
          rows={qr ? 2 : 8}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          dir="auto"
          placeholder={kind === "URL" && qr ? "https://example.com" : "Type or paste here"}
          value={input}
          onChange={(e) => {
            revision.current++;
            setInput(e.target.value);
          }}
        />
      </label>
      {kind === "Wi-Fi" && (
        <>
          <label>
            Security
            <select value={auth} onChange={(e) => setAuth(e.target.value)}>
              <option>WPA</option>
              <option>WEP</option>
              <option value="nopass">Open</option>
            </select>
          </label>
          {auth !== "nopass" && (
            <label>
              Password
              <input
                autoComplete="new-password"
                type="password"
                value={pwd}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          <label>
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />{" "}
            Hidden network
          </label>
        </>
      )}
      {kind === "Email" && (
        <label>
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </label>
      )}
      {qr && (
        <div className="fields">
          <label>
            Foreground
            <input type="color" value={fg} onChange={(e) => setForeground(e.target.value)} />
          </label>
          <label>
            Background
            <input type="color" value={bg} onChange={(e) => setBackground(e.target.value)} />
          </label>
          <label>
            Size (px)
            <input type="number" value={size || ""} onChange={(e) => setSize(+e.target.value)} />
          </label>
          <label>
            Correction
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {["L", "M", "Q", "H"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {json && (
        <>
          <label>
            Open JSON
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const rev = ++revision.current;
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (f.size > 2097152 || !f.size)
                  return setError("Choose a nonempty file up to 2 MiB.");
                try {
                  const text = new TextDecoder("utf8", { fatal: true }).decode(
                    await f.arrayBuffer(),
                  );
                  if (rev === revision.current) setInput(text);
                } catch {
                  if (rev === revision.current) setError("Invalid UTF-8.");
                }
              }}
            />
          </label>
          <div className="fields">
            <label>
              Action
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option>Format</option>
                <option>Minify</option>
                <option>Validate</option>
              </select>
            </label>
            <label>
              Indent
              <select value={indent} onChange={(e) => setIndent(e.target.value)}>
                <option>2</option>
                <option>4</option>
                <option>Tab</option>
              </select>
            </label>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {json && out && (
        <label>
          Valid JSON
          <textarea readOnly value={out} rows={7} />
        </label>
      )}
      {!qr && !json && (
        <output className="text-lg whitespace-pre-line">{out || "0 words · 0 characters"}</output>
      )}
      {png && (
        <p>
          {contrast(fg, bg) < 4.5
            ? "Low contrast. Choose a darker foreground and lighter background."
            : "Scan the preview with a second device before printing."}
        </p>
      )}
      {png && (
        <div className="mx-auto max-w-64">
          {/* eslint-disable-next-line @next/next/no-img-element -- local data */}
          <img src={png} alt="QR preview" />
        </div>
      )}
      <div className="filters">
        {!qr && (
          <button
            disabled={json ? !out : !input}
            onClick={() =>
              !navigator.clipboard
                ? setNotice("Select the text to copy manually.")
                : navigator.clipboard.writeText(json ? out : input).then(
                    () => setNotice("Copied"),
                    () => setNotice("Select the text to copy manually."),
                  )
            }
          >
            Copy
          </button>
        )}
        {png && (
          <a download="code.png" href={png}>
            Download PNG
          </a>
        )}
        {out && (qr || json) && <DownloadText text={out} svg={qr} />}
        <button onClick={clear}>Clear</button>
      </div>
      <span role="status">{notice}</span>
    </div>
  );
}
