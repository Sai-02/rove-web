import { ImageResponse } from "next/og";
export const alt = "ROVE · Free, fast, private tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: 82,
        background: "#f3f1ff",
        color: "#171720",
      }}
    >
      <div
        style={{
          display: "flex",
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: -2,
          color: "#6340d9",
        }}
      >
        ROVE
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 106,
          fontWeight: 700,
          letterSpacing: -6,
          marginTop: 62,
        }}
      >
        Small tools.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 106,
          fontWeight: 700,
          letterSpacing: -6,
          color: "#6340d9",
        }}
      >
        Big possibilities.
      </div>
      <div style={{ display: "flex", fontSize: 34, marginTop: 58 }}>
        Images, PDFs, text and more. No uploads.
      </div>
    </div>,
    size,
  );
}
