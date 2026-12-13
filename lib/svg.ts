import { SaxesParser } from "saxes";
import { size } from "./jobs";
export async function safeSvg(file: File) {
  if (file.size > 1048576) throw Error("Maximum SVG size is 1 MiB.");
  const xml = new TextDecoder("utf8", { fatal: true }).decode(await file.arrayBuffer());
  const fail = (): never => {
    throw Error("Use simple SVG shapes with flat colors and no links, styles or scripts.");
  };
  const p = new SaxesParser();
  let n = 0,
    depth = 0,
    w = 0,
    h = 0,
    segments = 0,
    markup = "";
  p.on("doctype", fail);
  p.on("processinginstruction", fail);
  p.on("cdata", fail);
  p.on("text", (t) => {
    if (t.trim()) fail();
  });
  p.on("opentag", (tag) => {
    if (
      ++n > 2000 ||
      ++depth > 24 ||
      !(depth === 1
        ? tag.name === "svg"
        : /^(g|path|rect|circle|ellipse|line|polygon|polyline)$/.test(tag.name))
    )
      fail();
    const a = tag.attributes;
    if (depth === 1) {
      if (a.xmlns && a.xmlns !== "http://www.w3.org/2000/svg") fail();
      const box = (a.viewBox || "").trim().split(/[ ,]+/).map(Number);
      if (
        a.viewBox &&
        (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0)
      )
        fail();
      w = Math.round(Number(a.width?.replace(/px$/, "")) || box[2]);
      h = Math.round(Number(a.height?.replace(/px$/, "")) || box[3]);
      size(w, h, 12000000);
      a.width = String(w);
      a.height = String(h);
      a.xmlns = "http://www.w3.org/2000/svg";
    }
    markup += "<" + tag.name;
    for (const [k, v] of Object.entries(a)) {
      if (k === "xmlns" && depth === 1 && v === "http://www.w3.org/2000/svg") {
      } else if (/^(fill|stroke)$/.test(k)) {
        if (!/^(#[\da-f]{3,8}|[a-z]+|rgba?\([\d., %]+\))$/i.test(v)) fail();
      } else if (
        /^(x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|viewBox|points|d|opacity|stroke-width|fill-opacity|stroke-opacity)$/.test(
          k,
        )
      ) {
        if (!/^[\d.,+\sEeMmLlZzAaQqHhVvSsTtCc-]+$/.test(v)) fail();
        const nums = v.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
        if (nums.some((x) => Math.abs(+x) > 1e6) || (segments += nums.length) > 25000) fail();
      } else fail();
      markup += " " + k + '="' + v + '"';
    }
    markup += ">";
  });
  p.on("closetag", (tag) => {
    depth--;
    markup += "</" + tag.name + ">";
  });
  p.write(xml).close();
  return { blob: new Blob([markup], { type: "image/svg+xml" }), w, h };
}
