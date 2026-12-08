import { ImageResponse } from "next/og"

export const runtime = "edge"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = (searchParams.get("title") || "Aquarium Tools & Calculators").slice(0, 120)
  const subtitle = (searchParams.get("subtitle") || "Free tools · verified care data · no ads").slice(0, 160)

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #083344 0%, #0e7490 55%, #14b8a6 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "rgba(255,255,255,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
            }}
          >
            🐠
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>AquaMind</div>
            <div style={{ fontSize: 18, opacity: 0.75 }}>aquamind.life</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.08, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 24, opacity: 0.82, maxWidth: 900 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 18, opacity: 0.78 }}>
          <span>Diagnose</span>
          <span>·</span>
          <span>Plan</span>
          <span>·</span>
          <span>Stock</span>
          <span>·</span>
          <span>Calculate</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
