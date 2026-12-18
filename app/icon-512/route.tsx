import { ImageResponse } from "next/og";

// Icono PWA 512×512 generado por código (sin binarios en el repo).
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
            width: 372,
            height: 372,
            border: "18px solid #d4af37",
            borderRadius: 84,
            background: "#101013",
            color: "#f0d98c",
          }}
        >
          <div style={{ display: "flex", fontSize: 176, fontWeight: 800, letterSpacing: 4 }}>RF</div>
          <div style={{ display: "flex", width: 200, height: 18, background: "#8b1e1e", marginTop: 26, borderRadius: 9 }} />
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
