"use client";
import Papa from "papaparse";
import { useState, useMemo } from "react";
import { Download } from "./outputs";
export default function Csv({ text }: { text: string }) {
  const [q, filter] = useState(""),
    [sort, order] = useState(-1),
    [desc, reverse] = useState(false);
  const data = useMemo(
    () =>
      Papa.parse<string[]>(text, {
        delimiter: text.split("\n", 1)[0].includes("\t") ? "\t" : ",",
        skipEmptyLines: true,
        preview: 5002,
      }),
    [text],
  );
  const [head, ...all] = data.data;
  if (
    data.errors.length ||
    !head?.length ||
    head.length > 50 ||
    all.length > 5000 ||
    all.some((r) => r.length !== head.length) ||
    head.some((k) => !k.trim()) ||
    new Set(head).size !== head.length
  )
    return (
      <p role="alert">
        Use distinct, nonempty headers and consistent rows. Up to 50 columns and 5,000 data rows.
      </p>
    );
  const rows = all.filter((r) => !q || r.some((t) => t.toLowerCase().includes(q.toLowerCase())));
  if (sort >= 0 && sort < head.length)
    rows.sort(
      (a, b) => a[sort].localeCompare(b[sort], undefined, { numeric: true }) * (desc ? -1 : 1),
    );
  const json = () =>
    JSON.stringify(
      rows.map((row) => Object.fromEntries(head.map((h, i) => [h, row[i]]))),
      null,
      2,
    );
  return (
    <>
      <label>
        Filter rows
        <input value={q} onChange={(e) => filter(e.target.value)} />
      </label>
      <p>{rows.length} rows · Previewing up to 50. Select a heading to sort.</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i}>
                  <button
                    onClick={() => {
                      order(i);
                      reverse(sort === i && !desc);
                    }}
                  >
                    {h}
                    {sort === i ? (desc ? " ↓" : " ↑") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 50).map((r, i) => (
              <tr key={i}>
                {r.map((t, j) => (
                  <td key={j}>{t}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && (
        <div className="controls">
          <Download
            name="table.csv"
            blob={
              new Blob([Papa.unparse([head, ...rows], { escapeFormulae: true })], {
                type: "text/csv",
              })
            }
          />
          {rows.length * head.reduce((n, k) => n + k.length, 0) < 2000000 ? (
            <Download name="table.json" blob={new Blob([json()], { type: "application/json" })} />
          ) : (
            <p>Shorten column names or filter rows to export JSON.</p>
          )}
        </div>
      )}
    </>
  );
}
