import type { Settings } from "@/lib/jobs";
export function PdfControls({
  settings: s,
  update,
  editor,
}: {
  settings: Settings;
  update: (p: Partial<Settings>) => void;
  editor: boolean;
}) {
  if (editor)
    return (
      <>
        <label>
          Text to add
          <input
            value={s.label}
            onChange={(e) => update({ label: e.target.value })}
            maxLength={120}
            placeholder="For review"
          />
        </label>
        <div className="fields">
          <label>
            Placement
            <select value={s.placement} onChange={(e) => update({ placement: e.target.value })}>
              {["Top", "Center", "Bottom"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Font size (pt)
            <input
              type="number"
              required
              min="6"
              max="100"
              value={s.fontSize || ""}
              onChange={(e) => update({ fontSize: +e.target.value })}
            />
          </label>
          <label>
            Opacity (%)
            <input
              type="number"
              required
              min="1"
              max="100"
              value={s.opacity || ""}
              onChange={(e) => update({ opacity: +e.target.value })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={s.numbers}
              onChange={(e) => update({ numbers: e.target.checked })}
            />{" "}
            Number pages
          </label>
        </div>
        <p>
          Use Latin text on upright pages. Text scales down to fit. Edits are overlays, not
          redactions.
        </p>
      </>
    );
  const order = s.order;
  function move(i: number, j: number) {
    const next = order.slice();
    next.splice(j, 0, ...next.splice(i, 1));
    update({ order: next });
  }
  return (
    <>
      <p>Choose a page order. Rotations are relative to the original.</p>
      <ol>
        {order.map(({ page, turn }, i) => (
          <li className="controls page-order" key={page}>
            <strong>
              Page {page + 1} · +{turn}°
            </strong>
            <button type="button" onClick={() => move(i, i - 1)} disabled={!i}>
              Up
            </button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === order.length - 1}>
              Down
            </button>
            <button
              type="button"
              onClick={() =>
                update({
                  order: order.map((a, j) => (i === j ? { page, turn: (turn + 90) % 360 } : a)),
                })
              }
            >
              Rotate
            </button>
            <button
              type="button"
              disabled={order.length === 1}
              onClick={() => update({ order: order.filter((a) => a.page !== page) })}
            >
              Delete
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
