import { ImageResponse } from "next/og";

export const alt = "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: "radial-gradient(circle at 50% 0%, #2a2410 0%, #0b0b0d 55%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            border: "3px solid #d4af37",
            borderRadius: 24,
            padding: 48,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 120,
              height: 120,
              border: "4px solid #d4af37",
              borderRadius: 24,
              background: "#101013",
              color: "#f0d98c",
              fontSize: 56,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 36,
            }}
          >
            RF
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 800,
              letterSpacing: 2,
              textAlign: "center",
              lineHeight: 1.05,
            }}
          >
            LA REPÚBLICA DEL FÚTBOL
          </div>
          <div
            style={{
              display: "flex",
              width: 220,
              height: 5,
              background: "#8b1e1e",
              marginTop: 32,
              marginBottom: 32,
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: 4,
              color: "#f0d98c",
              textAlign: "center",
            }}
          >
            EL FÚTBOL PERTENECE A QUIENES LO SIENTEN
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
