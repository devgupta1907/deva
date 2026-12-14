import { ImageResponse } from "next/og";

export const alt = "Dev Gupta — Backend Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#161618",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top subtle pill */}
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "14px",
              backgroundColor: "#1d1d20",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "8px 8px 18px #0d0d0e, -6px -6px 14px #222226",
              fontSize: 22,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            DevaM
          </div>
        </div>

        {/* Main Center Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "48px 54px",
            borderRadius: "32px",
            backgroundColor: "#1a1a1d",
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow: "14px 14px 28px #0c0c0e, -10px -10px 24px #242428",
          }}
        >
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            Dev Gupta
          </div>
          <div
            style={{
              marginTop: 20,
              fontSize: 32,
              color: "rgba(255,255,255,0.68)",
              lineHeight: 1.4,
            }}
          >
            Backend APIs | Cloud Infrastructure | AI-powered Tools
          </div>
        </div>

        {/* Footer row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: "rgba(255,255,255,0.45)",
          }}
        >
        <span>Developer @ Just Apps · BS Data Science @ IIT Madras</span>
        </div>
      </div>
    ),
    { ...size }
  );
}