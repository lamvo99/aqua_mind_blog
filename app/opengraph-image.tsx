import { ImageResponse } from "next/og"

export const alt = "AquaMind Blog — aquascaping and aquarium care guides"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** Default social card for routes that do not provide a record image. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #0f172a 0%, #0e7490 55%, #22d3ee 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 34, opacity: 0.9 }}>
          <span style={{ fontSize: 56 }}>🐠</span>
          <span>AquaMind Blog</span>
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 980 }}>
          Aquascaping guides for a healthier aquarium
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 32, opacity: 0.85 }}>
          Fish, plants, corals, equipment and problem guides with testable care data
        </div>
      </div>
    ),
    size
  )
}
