import { describe, it, expect } from "vitest"
import {
  cToF,
  fToC,
  lToUsGal,
  usGalToL,
  nitrateNToNitrate,
  nitrateToNitrateN,
  nitriteNToNitrite,
  nitriteToNitriteN,
} from "@/lib/tools/water/conversions"
import { estimateUnIonizedAmmonia, freshwaterNh3Fraction } from "@/lib/tools/water/ammonia"
import { interpretWater } from "@/lib/tools/water/interpreter"
import type { WaterInput } from "@/lib/tools/water/types"

function input(overrides: Partial<WaterInput> = {}): WaterInput {
  return { system: "freshwater-community", stage: "established", readings: [], species: [], ...overrides }
}

describe("water conversions", () => {
  it("converts Celsius and Fahrenheit", () => {
    expect(cToF(25)).toBeCloseTo(77, 5)
    expect(fToC(77)).toBeCloseTo(25, 5)
  })

  it("converts liters and US gallons", () => {
    expect(lToUsGal(37.85411784)).toBeCloseTo(10, 6)
    expect(usGalToL(10)).toBeCloseTo(37.85411784, 6)
  })

  it("converts nitrate nitrogen to nitrate and back", () => {
    expect(nitrateNToNitrate(10)).toBeCloseTo(44.3, 5)
    expect(nitrateToNitrateN(44.3)).toBeCloseTo(10, 5)
  })

  it("converts nitrite nitrogen to nitrite and back", () => {
    expect(nitriteNToNitrite(1)).toBeCloseTo(3.29, 5)
    expect(nitriteToNitriteN(3.29)).toBeCloseTo(1, 5)
  })
})

describe("freshwater ammonia approximation", () => {
  it("returns a small un-ionized fraction at neutral pH", () => {
    const fraction = freshwaterNh3Fraction(25, 7)
    expect(fraction).not.toBeNull()
    expect(fraction!).toBeGreaterThan(0.004)
    expect(fraction!).toBeLessThan(0.008)
  })

  it("increases the fraction as pH rises", () => {
    const low = freshwaterNh3Fraction(25, 7)!
    const high = freshwaterNh3Fraction(25, 8.5)!
    expect(high).toBeGreaterThan(low)
  })

  it("computes un-ionized ammonia for freshwater", () => {
    const result = estimateUnIonizedAmmonia({ tanMgL: 2, ph: 8, tempC: 26, system: "freshwater" })
    expect(result.applicable).toBe(true)
    expect(result.unIonizedMgL).toBeGreaterThan(0)
    expect(result.unIonizedMgL!).toBeLessThan(2)
  })

  it("refuses the freshwater method for saltwater and brackish", () => {
    expect(estimateUnIonizedAmmonia({ tanMgL: 2, ph: 8, tempC: 26, system: "saltwater" }).applicable).toBe(false)
    expect(estimateUnIonizedAmmonia({ tanMgL: 2, ph: 8, tempC: 26, system: "brackish" }).applicable).toBe(false)
  })

  it("rejects invalid pH or temperature", () => {
    expect(freshwaterNh3Fraction(25, 15)).toBeNull()
    expect(freshwaterNh3Fraction(-300, 7)).toBeNull()
  })
})

describe("water interpreter", () => {
  it("returns unknown when there are no readings", () => {
    const summary = interpretWater(input())
    expect(summary.urgency).toBe("unknown")
    expect(summary.interpretations).toHaveLength(0)
  })

  it("marks a temperature inside the freshwater band as within", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "temperature", value: 25, unit: "C" }] }))
    expect(summary.interpretations[0].status).toBe("within-profile")
  })

  it("marks a temperature outside the band", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "temperature", value: 32, unit: "C" }] }))
    expect(summary.interpretations[0].status).toBe("outside-profile")
  })

  it("converts Fahrenheit before comparison", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "temperature", value: 77, unit: "F" }] }))
    expect(summary.interpretations[0].normalizedValue).toBe(25)
    expect(summary.interpretations[0].status).toBe("within-profile")
  })

  it("compares against selected species without averaging", () => {
    const summary = interpretWater(
      input({
        readings: [{ parameter: "temperature", value: 29, unit: "C" }],
        species: [
          { _id: "a", name: "A", slug: "a", tempMinC: 24, tempMaxC: 26 },
          { _id: "b", name: "B", slug: "b", tempMinC: 28, tempMaxC: 30 },
        ],
      })
    )
    expect(summary.interpretations[0].explanation).toContain("1/2")
  })

  it("marks pH outside the selected band", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "ph", value: 5.5, unit: "pH" }] }))
    expect(summary.interpretations[0].status).toBe("outside-profile")
  })

  it("marks missing GH as unknown, not a pass", () => {
    const summary = interpretWater(input({ system: "unknown", readings: [{ parameter: "gh", value: 8, unit: "dGH" }] }))
    expect(summary.interpretations[0].status).toBe("unknown")
  })

  it("treats zero ammonia as within the screening band", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "ammonia", value: 0, unit: "mg/L", basis: "TAN" }] }))
    expect(summary.interpretations[0].status).toBe("within-profile")
  })

  it("flags detectable ammonia as a potential concern", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "ammonia", value: 0.5, unit: "mg/L", basis: "TAN" }] }))
    expect(summary.interpretations[0].status).toBe("outside-profile")
    expect(summary.urgency).toBe("urgent")
  })

  it("marks unknown ammonia basis as unknown", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "ammonia", value: 0.5, unit: "mg/L", basis: "unknown" }] }))
    expect(summary.interpretations[0].status).toBe("unknown")
  })

  it("converts nitrate as nitrogen to nitrate", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "nitrate", value: 10, unit: "mg/L", basis: "as-nitrogen" }] }))
    expect(summary.interpretations[0].normalizedValue).toBeCloseTo(44.3, 3)
  })

  it("converts nitrite as nitrogen to nitrite", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "nitrite", value: 1, unit: "mg/L", basis: "as-nitrogen" }] }))
    expect(summary.interpretations[0].normalizedValue).toBeCloseTo(3.29, 3)
  })

  it("does not convert an unknown nitrate basis", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "nitrate", value: 10, unit: "mg/L", basis: "unknown" }] }))
    expect(summary.interpretations[0].status).toBe("unknown")
  })

  it("adds the freshwater NH3 estimate when TAN, pH and temperature are present", () => {
    const summary = interpretWater(
      input({
        readings: [
          { parameter: "ammonia", value: 1, unit: "mg/L", basis: "TAN" },
          { parameter: "ph", value: 8, unit: "pH" },
          { parameter: "temperature", value: 26, unit: "C" },
        ],
      })
    )
    const ammonia = summary.interpretations.find((i) => i.parameter === "ammonia")!
    expect(ammonia.explanation).toContain("NH3")
  })

  it("keeps cycling context but does not call detectable ammonia healthy", () => {
    const summary = interpretWater(
      input({ stage: "cycling", readings: [{ parameter: "ammonia", value: 0.5, unit: "mg/L", basis: "TAN" }] })
    )
    expect(summary.interpretations[0].explanation).toContain("cycling")
    expect(summary.interpretations[0].status).not.toBe("within-profile")
  })

  it("interprets salinity in SG for marine", () => {
    const summary = interpretWater(input({ system: "saltwater-fish", readings: [{ parameter: "salinity", value: 1.024, unit: "SG" }] }))
    expect(summary.interpretations[0].status).toBe("within-profile")
  })

  it("interprets salinity in ppt for marine", () => {
    const summary = interpretWater(input({ system: "saltwater-fish", readings: [{ parameter: "salinity", value: 40, unit: "ppt" }] }))
    expect(summary.interpretations[0].status).toBe("outside-profile")
  })

  it("interprets reef alkalinity", () => {
    const summary = interpretWater(input({ system: "reef", readings: [{ parameter: "alkalinity", value: 8, unit: "dKH" }] }))
    expect(summary.interpretations[0].status).toBe("within-profile")
  })

  it("rejects invalid negative readings", () => {
    const summary = interpretWater(input({ readings: [{ parameter: "temperature", value: -5, unit: "C" }] }))
    expect(summary.interpretations[0].status).toBe("unknown")
  })
})
