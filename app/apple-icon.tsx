import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0d",
          color: "#f0d98c",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 132,
            height: 132,
            border: "6px solid #d4af37",
            borderRadius: 30,
            background: "#101013",
            fontSize: 62,
            fontWeight: 800,
            letterSpacing: 2,
          }}
        >
          RF
        </div>
        <div
          style={{
            display: "flex",
            width: 72,
            height: 6,
            background: "#8b1e1e",
            marginTop: 14,
            borderRadius: 3,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
