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
})
