import { describe, it, expect } from "vitest"
import {
  calculateFilterFinder,
  validateFilterFinderInput,
  type FilterFinderInput,
} from "@/lib/calculators/filter-finder"

const base: FilterFinderInput = {
  volumeL: 100,
  tankType: "freshwater",
  bioload: "medium",
  noise: "normal",
  budget: "medium",
}

describe("filter finder", () => {
  it("rejects an empty or invalid tank volume", () => {
    expect(validateFilterFinderInput({ ...base, volumeL: null }).volumeL).toBeTruthy()
    expect(validateFilterFinderInput({ ...base, volumeL: 0 }).volumeL).toBeTruthy()
    expect(validateFilterFinderInput({ ...base, volumeL: 6000 }).volumeL).toBeTruthy()
  })

  it("converts tank volume into a 4–6x freshwater flow target", () => {
    const result = calculateFilterFinder(base)
    expect(result.flowMinLh).toBe(400)
    expect(result.flowMaxLh).toBe(600)
    expect(result.turnoverMin).toBe(4)
    expect(result.turnoverMax).toBe(6)
  })

  it("raises the flow target for heavy stocking and marine tanks", () => {
    const heavy = calculateFilterFinder({ ...base, bioload: "heavy" })
    expect(heavy.flowMaxLh).toBe(720)

    const marine = calculateFilterFinder({ ...base, tankType: "saltwater" })
    expect(marine.flowMinLh).toBe(600)
    expect(marine.flowMaxLh).toBe(1000)
  })

  it("recommends a sponge filter first for a small shrimp tank", () => {
    const result = calculateFilterFinder({
      volumeL: 30,
      tankType: "shrimp",
      bioload: "light",
      noise: "quiet",
      budget: "low",
    })
    expect(result.recommendations[0].type).toBe("Sponge filter")
    expect(result.warning).toContain("intake")
  })

  it("recommends a canister for a large heavily stocked tank", () => {
    const result = calculateFilterFinder({
      volumeL: 300,
      tankType: "planted",
      bioload: "heavy",
      noise: "quiet",
      budget: "high",
    })
    expect(result.recommendations[0].type).toBe("Canister filter")
  })

  it("always returns three ranked recommendations and a media plan", () => {
    const result = calculateFilterFinder(base)
    expect(result.recommendations).toHaveLength(3)
    expect(result.recommendations[0].score).toBeGreaterThanOrEqual(result.recommendations[1].score)
    expect(result.mediaPlan.length).toBeGreaterThan(20)
  })

  it("uses the tighter 4–5x turnover band for planted tanks", () => {
    const result = calculateFilterFinder({ ...base, tankType: "planted" })
    expect(result.turnoverMin).toBe(4)
    expect(result.turnoverMax).toBe(5)
    expect(result.flowMinLh).toBe(400)
    expect(result.flowMaxLh).toBe(500)
  })

  it("applies the light-bioload multiplier on a 60 L shrimp tank", () => {
    const result = calculateFilterFinder({ ...base, volumeL: 60, tankType: "shrimp", bioload: "light" })
    expect(result.flowMinLh).toBe(162)
    expect(result.flowMaxLh).toBe(270)
  })

  it("warns against undersizing marine flow on a low budget", () => {
    const result = calculateFilterFinder({ ...base, tankType: "saltwater", budget: "low" })
    expect(result.warning).toContain("Marine systems need reliable flow")
  })

  it("warns that a small tank with heavy bioload is unstable", () => {
    const result = calculateFilterFinder({ ...base, volumeL: 40, bioload: "heavy" })
    expect(result.warning).toContain("small tank with a heavy bioload is unstable")
  })

  it("accepts 5,000 L and rejects volumes above the supported limit", () => {
    expect(validateFilterFinderInput({ ...base, volumeL: 5000 }).volumeL).toBeUndefined()
    expect(validateFilterFinderInput({ ...base, volumeL: 5001 }).volumeL).toBeTruthy()
  })
})
