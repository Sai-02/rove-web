"use client";
import { useState } from "react";
import { CopyButton } from "./outputs";
import type { Slug } from "@/lib/image-tools";
function rgb(hex: string) {
  return [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
}
function lightness(color: string) {
  const [r, g, b] = rgb(color)
    .map((n) => n / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
function hsl(hex: string) {
  const a = rgb(hex).map((c) => c / 255),
    [r, g, b] = a;
  const high = Math.max(...a),
    low = Math.min(...a),
    l = (low + high) / 2,
    d = high - low;
  const h = d === 0 ? 0 : high === r ? (g - b) / d : high === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return (
    "hsl(" +
    Math.round((h * 60 + 360) % 360) +
    ", " +
    Math.round(s * 100) +
    "%, " +
    Math.round(l * 100) +
    "%)"
  );
}
export default function Design({ id }: { id: Slug }) {
  const contrast = id === "contrast-checker",
    gradient = id === "gradient-generator";
  const [one, set] = useState(contrast ? "#102943" : "#0667ec"),
    [two, end] = useState(contrast ? "#ffffff" : "#00ddbb"),
    [angle, rotate] = useState(120),
    [radial, shape] = useState(false);
  const valid = (s: string) => /^#?[0-9a-f]{6}$/i.test(s),
    format = (v: string) => "#" + v.replace(/^#/, "").toLowerCase();
  const color = (label: string, v: string, change: (v: string) => void) => (
    <div className="color-field">
      <input
        type="color"
        aria-label={label + " picker"}
        value={valid(v) ? format(v) : "#000000"}
        onChange={(e) => change(e.target.value)}
      />
      <label>
        {label}
        <input
          value={v}
          maxLength={7}
          spellCheck={false}
          onChange={(e) => change(e.target.value)}
        />
      </label>
    </div>
  );
  const a = format(one),
    b = format(two);
  const css =
    (radial ? "radial-gradient(circle" : "linear-gradient(" + angle + "deg") +
    ", " +
    a +
    ", " +
    b +
    ")";
  const l1 = lightness(a),
    l2 = lightness(b),
    ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return (
    <div className="panel">
      <div className="fields">
        {color(contrast ? "Text" : "Color", one, set)}
        {(contrast || gradient) && color(contrast ? "Background" : "End color", two, end)}
      </div>
      {!valid(one) || !valid(two) ? (
        <p role="alert">Enter six hexadecimal digits per color.</p>
      ) : contrast ? (
        <>
          <div className="color-example" style={{ background: b, color: a }}>
            <strong>Stay curious.</strong> The technology behind everyday life.
          </div>
          <output>{ratio.toFixed(2)}:1</output>
          {[
            ["AA normal text", 4.5],
            ["AA large text", 3],
            ["AAA normal text", 7],
            ["AAA large text", 4.5],
          ].map(([name, n]) => (
            <div key={name} className="spread">
              {name} ({n}:1)<strong>{ratio >= Number(n) ? "Pass" : "Fail"}</strong>
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="color-example" style={{ background: gradient ? css : a }} />
          {gradient && (
            <>
              <label>
                <input type="checkbox" checked={radial} onChange={(e) => shape(e.target.checked)} />{" "}
                Radial gradient
              </label>
              {!radial && (
                <label>
                  Angle · {angle}°
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={angle}
                    onChange={(e) => rotate(+e.target.value)}
                  />
                </label>
              )}
            </>
          )}
          {(gradient
            ? ["background: " + css + ";"]
            : [a.toUpperCase(), "rgb(" + rgb(a).join(", ") + ")", hsl(a)]
          ).map((v) => (
            <div className="controls" key={v}>
              <code>{v}</code>
              <CopyButton value={v} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}
