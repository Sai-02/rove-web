"use client";
import { useState } from "react";
import type { Slug } from "@/lib/image-tools";
import { TextResult, CopyButton } from "./outputs";

const units: Record<string, Record<string, number>> = {
  Length: {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    inches: 0.0254,
    feet: 0.3048,
    yards: 0.9144,
    miles: 1609.344,
  },
  Weight: {
    mg: 0.000001,
    g: 0.001,
    kg: 1,
    tonnes: 1000,
    ounces: 0.028349523125,
    pounds: 0.45359237,
  },
  Temperature: { "°C": 1, "°F": 5 / 9, K: 1 },
  Time: { milliseconds: 0.001, seconds: 1, minutes: 60, hours: 3600, days: 86400, weeks: 604800 },
  Speed: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, knots: 1852 / 3600 },
  Data: {
    bits: 0.125,
    bytes: 1,
    KB: 1000,
    MB: 1e6,
    GB: 1e9,
    TB: 1e12,
    KiB: 1024,
    MiB: 1048576,
    GiB: 1073741824,
  },
};
function Units() {
  const [type, select] = useState("Length"),
    [a, from] = useState("km"),
    [b, to] = useState("miles"),
    [x, set] = useState("1");
  const offset = (u: string) => (u === "°F" ? 32 : u === "K" ? 273.15 : 0);
  const y = ((Number(x) - offset(a)) * units[type][a]) / units[type][b] + offset(b);
  const list = Object.keys(units[type]).map((t) => <option key={t}>{t}</option>);
  const value = x && Number.isFinite(y) ? String(+y.toPrecision(12)) : "";
  return (
    <>
      <label>
        Measurement
        <select
          value={type}
          onChange={(e) => {
            const t = e.target.value;
            select(t);
            const keys = Object.keys(units[t]);
            from(keys[0]);
            to(keys[1]);
          }}
        >
          {Object.keys(units).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="fields">
        <label>
          Value
          <input value={x} type="number" step="any" onChange={(e) => set(e.target.value)} />
        </label>
        <label>
          From
          <select value={a} onChange={(e) => from(e.target.value)}>
            {list}
          </select>
        </label>
        <label>
          To
          <select value={b} onChange={(e) => to(e.target.value)}>
            {list}
          </select>
        </label>
      </div>
      <div className="controls">
        <button
          onClick={() => {
            from(b);
            to(a);
          }}
        >
          Swap units
        </button>
        <output>{value ? value + " " + b : "Enter a finite value"}</output>
        <CopyButton value={value} />
      </div>
    </>
  );
}
function Ratio() {
  const [v, set] = useState([1920, 1080, 1280]);
  const [w, h, n] = v;
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a;
  }
  const valid = v.every((x) => Number.isInteger(x) && x > 0 && x <= 1000000);
  const d = valid ? gcd(w, h) : 1;
  return (
    <>
      <div className="fields">
        {["Original width", "Original height", "Target width"].map((label, i) => (
          <label key={i}>
            {label}
            <input
              type="number"
              min={1}
              max={1000000}
              value={v[i] || ""}
              onChange={(e) => set(v.map((x, j) => (i === j ? +e.target.value : x)))}
            />
          </label>
        ))}
      </div>
      {valid ? (
        <>
          <div className="ratio-box" style={{ aspectRatio: w + "/" + h }} />
          <output>
            {w / d}:{h / d} · {n} × {Math.max(1, Math.round((h * n) / w))} px
          </output>
        </>
      ) : (
        <p role="alert">Enter whole numbers from 1 to 1,000,000.</p>
      )}
    </>
  );
}
function Timestamp() {
  const [x, set] = useState(() => String(Math.floor(Date.now() / 1000))),
    [factor, unit] = useState(1000);
  const date = new Date(Number(x) * factor),
    ok = x !== "" && Number.isFinite(date.getTime());
  const local =
    ok && date.getFullYear() >= 1 && date.getFullYear() <= 9999
      ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, -1)
      : "";
  return (
    <>
      <div className="fields">
        <label>
          Unix timestamp
          <input type="number" step="any" value={x} onChange={(e) => set(e.target.value)} />
        </label>
        <label>
          Units
          <select
            value={factor}
            onChange={(e) => {
              const f = +e.target.value;
              if (ok) set(String(date.getTime() / f));
              unit(f);
            }}
          >
            <option value={1000}>Seconds</option>
            <option value={1}>Milliseconds</option>
          </select>
        </label>
      </div>
      <label>
        Local date and time
        <input
          type="datetime-local"
          step="0.001"
          value={local}
          onChange={(e) =>
            set(e.target.value ? String(new Date(e.target.value).getTime() / factor) : "")
          }
        />
      </label>
      <div className="controls">
        <button onClick={() => set(String(Math.floor(Date.now() / factor)))}>Now</button>
        <CopyButton value={x} label="Copy timestamp" />
      </div>
      {ok ? (
        <output>UTC · {date.toISOString()}</output>
      ) : (
        <p role="alert">Enter a valid date or timestamp.</p>
      )}
    </>
  );
}

const alphabets = [
  "abcdefghijklmnopqrstuvwxyz",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "0123456789",
  "!@#$%^&*+-_=.?",
];
function random(n: number) {
  const bytes = new Uint32Array(1);
  do {
    crypto.getRandomValues(bytes);
  } while (bytes[0] >= Math.floor(4294967296 / n) * n);
  return bytes[0] % n;
}
function password(groups: string[], n: number) {
  const all = groups.join("");
  const choose = (pool: string) => pool[random(pool.length)];
  const chars = groups.map(choose);
  while (chars.length < n) chars.push(choose(all));
  for (let i = n - 1; i > 0; i--) {
    const j = random(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
function Generator({ uuid }: { uuid: boolean }) {
  const [n, count] = useState(uuid ? 5 : 20),
    [include, check] = useState([true, true, true, true]),
    [result, save] = useState("");
  const sets = alphabets.filter((_, i) => include[i]);
  const min = uuid ? 1 : 8,
    max = uuid ? 500 : 128;
  const valid = Number.isInteger(n) && n >= min && n <= max && (uuid || sets.length > 0);
  return (
    <>
      <label>
        {uuid ? "Number of UUIDs" : "Length"} ({min}–{max})
        <input
          type="number"
          min={min}
          max={max}
          value={n || ""}
          onChange={(e) => {
            save("");
            count(+e.target.value);
          }}
        />
      </label>
      {!uuid && (
        <div className="fields">
          {["Lowercase", "Uppercase", "Digits", "Symbols"].map((v, i) => (
            <label key={v}>
              <input
                type="checkbox"
                checked={include[i]}
                onChange={() => {
                  save("");
                  check(include.map((a, j) => (i === j ? !a : a)));
                }}
              />{" "}
              {v}
            </label>
          ))}
        </div>
      )}
      {!valid && <p role="alert">Check the number and options.</p>}
      <button
        className="action"
        disabled={!valid}
        onClick={() =>
          save(
            uuid
              ? Array.from({ length: n }, () => crypto.randomUUID()).join("\n")
              : password(sets, n),
          )
        }
      >
        Generate {uuid ? "UUIDs" : "password"}
      </button>
      {result && (
        <>
          {uuid ? (
            <TextResult text={result} name="identifiers.txt" />
          ) : (
            <>
              <label>
                Generated password
                <textarea readOnly autoComplete="off" spellCheck={false} rows={2} value={result} />
              </label>
              <CopyButton value={result} />
            </>
          )}
          <button onClick={() => save("")}>Clear</button>
        </>
      )}
    </>
  );
}
export default function Quick({ id }: { id: Slug }) {
  return (
    <div className="panel">
      {id === "unit-converter" ? (
        <Units />
      ) : id === "timestamp-converter" ? (
        <Timestamp />
      ) : id === "aspect-ratio" ? (
        <Ratio />
      ) : (
        <Generator uuid={id === "uuid-generator"} />
      )}
    </div>
  );
}
