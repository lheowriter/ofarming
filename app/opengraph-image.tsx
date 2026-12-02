import { ImageResponse } from "next/og";

export const alt = "LHEO Global Energy, independent petroleum brokerage";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: 82,
          background: "#102b24",
          color: "#ffffff",
          borderTop: "12px solid #e5cc97",
        }}
      >
        <div style={{ color: "#e5cc97", fontSize: 30 }}>INDEPENDENT PETROLEUM BROKERAGE</div>
        <div style={{ fontSize: 86, marginTop: 28 }}>LHEO Global Energy</div>
        <div style={{ color: "#e5cc97", fontSize: 30, marginTop: 30 }}>
          Driven by integrity. Powered by intelligence. United by purpose.
        </div>
      </div>
    ),
    size,
  );
}
