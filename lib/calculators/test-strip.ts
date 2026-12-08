export type StripTest = "ammonia" | "nitrite" | "nitrate" | "ph" | "gh" | "kh"

export interface StripBand {
  label: string
  value: number | null
  status: "safe" | "watch" | "urgent" | "unknown"
  meaning: string
}

export interface StripResult {
  test: StripTest
  testLabel: string
  band: StripBand
  summary: string
  nextSteps: string[]
}

export const STRIP_TESTS: { value: StripTest; label: string; unit: string }[] = [
  { value: "ammonia", label: "Ammonia", unit: "mg/L" },
  { value: "nitrite", label: "Nitrite", unit: "mg/L" },
  { value: "nitrate", label: "Nitrate", unit: "mg/L" },
  { value: "ph", label: "pH", unit: "" },
  { value: "gh", label: "GH", unit: "dGH" },
  { value: "kh", label: "KH", unit: "dGH" },
]

const BANDS: Record<StripTest, StripBand[]> = {
  ammonia: [
    { label: "0", value: 0, status: "safe", meaning: "No detectable ammonia." },
    { label: "0.25", value: 0.25, status: "watch", meaning: "A trace reading; confirm with a liquid kit." },
    { label: "0.5", value: 0.5, status: "urgent", meaning: "Ammonia is present and can harm livestock." },
    { label: "1.0", value: 1, status: "urgent", meaning: "Toxic ammonia is present." },
    { label: "2.0+", value: 2, status: "urgent", meaning: "High ammonia; act immediately." },
  ],
  nitrite: [
    { label: "0", value: 0, status: "safe", meaning: "No detectable nitrite." },
    { label: "0.25", value: 0.25, status: "watch", meaning: "A trace reading; confirm with a liquid kit." },
    { label: "0.5", value: 0.5, status: "urgent", meaning: "Nitrite is present and can harm livestock." },
    { label: "1.0", value: 1, status: "urgent", meaning: "Toxic nitrite is present." },
    { label: "2.0+", value: 2, status: "urgent", meaning: "High nitrite; act immediately." },
  ],
  nitrate: [
    { label: "0", value: 0, status: "watch", meaning: "Zero nitrate can be normal in a heavily planted tank, or a sign of an uncycled tank." },
    { label: "5", value: 5, status: "safe", meaning: "Low nitrate." },
    { label: "10", value: 10, status: "safe", meaning: "Moderate nitrate." },
    { label: "20", value: 20, status: "watch", meaning: "Approaching the upper end of many community targets." },
    { label: "40", value: 40, status: "watch", meaning: "High for many community tanks; increase water changes." },
    { label: "80+", value: 80, status: "urgent", meaning: "Very high nitrate; check stocking, feeding and water changes." },
  ],
  ph: [
    { label: "< 6.5", value: 6.4, status: "watch", meaning: "Acidic; confirm KH and species needs." },
    { label: "6.5–7.0", value: 6.75, status: "safe", meaning: "Common range for many freshwater species." },
    { label: "7.0–7.5", value: 7.25, status: "safe", meaning: "Common neutral-to-slightly-alkaline range." },
    { label: "7.5–8.0", value: 7.75, status: "watch", meaning: "Alkaline; confirm species needs and KH." },
    { label: "> 8.0", value: 8.1, status: "watch", meaning: "Strongly alkaline; verify with a liquid kit and check species." },
  ],
  gh: [
    { label: "0–3", value: 2, status: "watch", meaning: "Very soft; some shrimp and snails need more minerals." },
    { label: "4–6", value: 5, status: "safe", meaning: "Soft water; suitable for many soft-water species." },
    { label: "7–10", value: 8, status: "safe", meaning: "Moderately hard water." },
    { label: "11–15", value: 13, status: "watch", meaning: "Hard water; check species and shrimp needs." },
    { label: "16+", value: 18, status: "watch", meaning: "Very hard water; verify with a liquid kit." },
  ],
  kh: [
    { label: "0–3", value: 2, status: "watch", meaning: "Low buffer; pH may swing easily." },
    { label: "4–6", value: 5, status: "safe", meaning: "Moderate buffer for many freshwater tanks." },
    { label: "7–10", value: 8, status: "safe", meaning: "Strong buffer." },
    { label: "11–15", value: 13, status: "watch", meaning: "High buffer; pH adjustments are harder." },
    { label: "16+", value: 18, status: "watch", meaning: "Very high buffer; confirm with a liquid kit." },
  ],
}

export function getStripBands(test: StripTest): StripBand[] {
  return BANDS[test]
}

export function decodeStrip(test: StripTest, bandIndex: number): StripResult | null {
  const band = BANDS[test]?.[bandIndex]
  if (!band) return null
  const testLabel = STRIP_TESTS.find((item) => item.value === test)?.label || test
  const nextSteps: string[] = []

  if (test === "ammonia" || test === "nitrite") {
    if (band.status === "safe") {
      nextSteps.push("Confirm with a liquid kit if the tank is new or livestock look stressed.")
    } else {
      nextSteps.push("Do a partial water change with temperature-matched, dechlorinated water.")
      nextSteps.push("Stop feeding, increase aeration and test again with a liquid kit.")
      nextSteps.push("Check for a dead fish, overfeeding or a filter problem.")
    }
  } else if (test === "nitrate") {
    nextSteps.push("Use the nitrate trend, not one reading, to adjust water changes.")
    if ((band.value ?? 0) >= 40) nextSteps.push("Increase the water-change volume or frequency and review stocking/feeding.")
  } else if (test === "ph") {
    nextSteps.push("Check KH before trying to change pH; stability matters more than a single number.")
    nextSteps.push("Confirm the reading with a liquid kit or pH meter.")
  } else {
    nextSteps.push("Check the species' GH/KH requirements before adjusting water chemistry.")
    nextSteps.push("For shrimp, confirm GH/KH with a liquid kit and avoid large sudden changes.")
  }

  return {
    test,
    testLabel,
    band,
    summary: band.meaning,
    nextSteps,
  }
}
