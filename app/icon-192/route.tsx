import { ImageResponse } from "next/og";

// Icono PWA 192×192 generado por código (sin binarios en el repo).
// Con margen de seguridad para que sirva también como maskable.
export function GET() {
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
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 140,
            height: 140,
            border: "7px solid #d4af37",
            borderRadius: 32,
            background: "#101013",
            color: "#f0d98c",
          }}
        >
          <div style={{ display: "flex", fontSize: 66, fontWeight: 800, letterSpacing: 2 }}>RF</div>
          <div style={{ display: "flex", width: 76, height: 7, background: "#8b1e1e", marginTop: 10, borderRadius: 4 }} />
        </div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}
