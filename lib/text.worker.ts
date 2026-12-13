import { createScanner, visit, printParseErrorCode } from "jsonc-parser";
self.onmessage = ({
  data: { s, json, mode, indent },
}: {
  data: { s: string; json: boolean; mode: string; indent: string };
}) => {
  try {
    if (!json) {
      if (!Intl.Segmenter) {
        const words = s.trim() ? s.trim().split(/\s+/).length : 0;
        postMessage({
          value:
            "Approximate · " +
            words +
            " words · " +
            [...s].length +
            " characters · " +
            [...s.replace(/\s/g, "")].length +
            " excluding spaces",
        });
        return;
      }
      const count = (granularity: "word" | "sentence" | "grapheme") => {
        let n = 0,
          spaces = 0;
        for (const item of new Intl.Segmenter(undefined, { granularity }).segment(s)) {
          if (granularity === "word" && !item.isWordLike) continue;
          if (!item.segment.trim()) spaces++;
          n++;
        }
        return [n, n - spaces];
      };
      const [chars, no] = count("grapheme"),
        words = count("word")[0],
        sentences = count("sentence")[1];
      const paragraphs = s.trim()
        ? s
            .trim()
            .split(/\n[ \t\r]*\n+/)
            .filter((v) => v.trim()).length
        : 0;
      postMessage({
        value:
          words +
          " words · " +
          chars +
          " characters · " +
          no +
          " excluding spaces\n" +
          sentences +
          " sentences · " +
          paragraphs +
          " paragraphs\nReading " +
          Math.ceil(words * 0.3) +
          " s · Speaking " +
          Math.ceil((words * 60) / 130) +
          " s",
      });
      return;
    }
    const sc = createScanner(s, true),
      unit = indent === "Tab" ? "\t" : " ".repeat(+indent);
    let depth = 0,
      tokens = 0,
      out = "",
      prev = -1;
    const line = () => (mode === "Format" ? "\n" + unit.repeat(depth) : "");
    for (let t = sc.scan(); t !== 17; t = sc.scan()) {
      if (++tokens > 200000 || depth > 128) throw Error("Too many tokens or nesting levels.");
      const raw = s.slice(sc.getTokenOffset(), sc.getPosition());
      if (t === 2 || t === 4) {
        depth--;
        if (depth < 0) break;
        if (prev !== 1 && prev !== 3) out += line();
      } else if (prev === 1 || prev === 3 || prev === 5) out += line();
      if (t === 1 || t === 3) depth++;
      out += raw + (t === 6 && mode === "Format" ? " " : "");
      if (out.length > 8388608) throw Error("Output too large.");
      prev = t;
    }
    visit(
      s,
      {
        onError: (code, offset) => {
          const lines = s.slice(0, offset).split(/\r\n?|\n/);
          throw Error(
            printParseErrorCode(code) +
              " at line " +
              lines.length +
              ", column " +
              (lines.at(-1)!.length + 1),
          );
        },
      },
      { disallowComments: true, allowTrailingComma: false },
    );
    try {
      JSON.parse(s);
    } catch {
      throw Error("Invalid JSON syntax.");
    }
    if (new Blob([out]).size > 8388608) throw Error("Output too large.");
    postMessage({ value: mode === "Validate" ? s : out });
  } catch (e) {
    postMessage({ error: e instanceof Error ? e.message : "Unable to process text." });
  }
};
