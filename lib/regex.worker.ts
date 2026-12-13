self.onmessage = ({ data: { pattern, flags, text } }) => {
  try {
    if (!pattern) throw Error("Enter a pattern.");
    const re = new RegExp(pattern, "g" + flags);
    const lines: string[] = [];
    for (const m of text.matchAll(re)) {
      if (lines.length >= 100) {
        lines.push("Showing the first 100 matches.");
        break;
      }
      lines.push(
        "Index " +
          m.index +
          " · " +
          JSON.stringify(m[0]) +
          (m.length > 1 ? " · Groups " + JSON.stringify(m.slice(1)) : ""),
      );
      if (lines.join("").length > 200000) throw Error("Too much output. Shorten the sample.");
    }
    postMessage({ result: lines.join("\n") || "No matches." });
  } catch (e) {
    postMessage({ error: e instanceof Error ? e.message : "Invalid expression." });
  }
};
