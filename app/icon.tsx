import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0d",
          border: "4px solid #d4af37",
          borderRadius: 14,
          color: "#f0d98c",
          fontFamily: "sans-serif",
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 1,
        }}
      >
        RF
      </div>
    ),
    { ...size },
  );
}
