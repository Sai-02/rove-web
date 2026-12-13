import { ImageResponse } from "next/og";
export const alt = "ROVE · Stay curious.";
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
        background: "#050609",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: -2,
          color: "#13bbff",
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
        Rove.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 106,
          fontWeight: 700,
          letterSpacing: -6,
          color: "#13bbff",
        }}
      >
        Stay curious.
      </div>
      <div style={{ display: "flex", fontSize: 34, marginTop: 58 }}>
        The technology behind everyday life.
      </div>
    </div>,
    size,
  );
}
