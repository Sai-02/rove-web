import type { Settings } from "@/lib/jobs";
type Rect = Settings["rect"];
export function PreciseCrop({
  width,
  height,
  src,
  rect,
  onChange,
}: {
  width: number;
  height: number;
  src: string;
  rect: Rect;
  onChange: (r: Rect) => void;
}) {
  const fields = [
    ["x", "Left", 0, width - 1],
    ["y", "Top", 0, height - 1],
    ["width", "Width", 1, width - rect.x],
    ["height", "Height", 1, height - rect.y],
  ] as const;
  return (
    <>
      <div
        className="relative mx-auto w-full"
        style={{
          aspectRatio: width / height,
          maxWidth: (320 * width) / height,
          backgroundImage: "url(" + src + ")",
          backgroundSize: "100% 100%",
          overflow: "hidden",
        }}
      >
        <div
          className="absolute border-2 border-white"
          style={{
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 55%)",
            top: (rect.y / height) * 100 + "%",
            left: (rect.x / width) * 100 + "%",
            width: (rect.width / width) * 100 + "%",
            height: (rect.height / height) * 100 + "%",
          }}
        />
      </div>
      <div className="fields">
        {fields.map(([key, label, min, max]) => (
          <label key={key}>
            {label} (px)
            <input
              type="number"
              min={min}
              max={max}
              value={rect[key] || ""}
              placeholder="0"
              required={min === 1}
              onChange={(event) => {
                const next = { ...rect, [key]: Number(event.target.value) };
                if (key === "x") next.width = Math.max(1, Math.min(width - next.x, next.width));
                if (key === "y") next.height = Math.max(1, Math.min(height - next.y, next.height));
                onChange(next);
              }}
            />
          </label>
        ))}
      </div>
      <p>
        Coordinates start at the top left of the original image. Moving the selection to an edge can
        reduce its size.
      </p>
    </>
  );
}
