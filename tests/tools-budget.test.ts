import { describe, it, expect } from "vitest"
import { calculateBudget, formatUsd } from "@/lib/tools/budget/calculator"
import { CATALOG_BY_ID, PRICE_CATALOG, recommendedItemIds } from "@/lib/tools/budget/price-catalog"
import type { BudgetInput } from "@/lib/tools/budget/types"

function input(overrides: Partial<BudgetInput> = {}): BudgetInput {
  return {
    profile: "freshwater-community",
    tier: "balanced",
    volumeL: 20,
    selectedIds: recommendedItemIds("freshwater-community", 20),
    quantities: {},
    ownedIds: [],
    overrides: {},
    heaterDutyCycle: 0.25,
    electricityRate: 0.17,
    ...overrides,
  }
}

describe("budget catalog provenance", () => {
  it("gives every item a reviewed date and source note", () => {
    for (const item of PRICE_CATALOG) {
      expect(item.lastReviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(item.sourceNotes.length).toBeGreaterThan(0)
      expect(Array.isArray(item.observations)).toBe(true)
    }
  })

  it("does not mix a sale price into the regular starter-kit median", () => {
    const kit = CATALOG_BY_ID["starter-kit-10"]
    expect(kit.medianRegularPrice).toBe(89.99)
    expect(kit.salePrice).toBe(44.99)
    expect(kit.observations.filter((o) => !o.isSale)).toHaveLength(1)
  })

  it("uses the regular test-strip price rather than the promotional price", () => {
    const strips = CATALOG_BY_ID["test-strips"]
    expect(strips.medianRegularPrice).toBe(12.99)
    expect(strips.observations.some((o) => o.isSale && o.price === 9.99)).toBe(true)
  })

  it("stores the liquid test kit as a limited two-observation sample", () => {
    const kit = CATALOG_BY_ID["test-kit-liquid"]
    expect(kit.priceConfidence).toBe("limited")
    expect(kit.medianRegularPrice).toBeCloseTo(39.49, 2)
  })
})

describe("recommended setup profiles", () => {
  it("uses the 20-gallon tank and 100 W heater for a 20 L/medium setup", () => {
    const ids = recommendedItemIds("freshwater-community", 20)
    expect(ids).toContain("tank-20")
    expect(ids).toContain("heater-100w")
    expect(ids).toContain("stand")
  })

  it("uses the 10-gallon tank and 50 W heater for a 10 L setup", () => {
    const ids = recommendedItemIds("freshwater-community", 10)
    expect(ids).toContain("tank-10")
    expect(ids).toContain("heater-50w")
  })

  it("uses the 55-gallon tank and 200 W heater for a large setup", () => {
    const ids = recommendedItemIds("reef", 200)
    expect(ids).toContain("tank-55")
    expect(ids).toContain("heater-200w")
  })
})

describe("budget calculator", () => {
  it("returns internally consistent low <= median <= high totals", () => {
    const result = calculateBudget(input())
    expect(result.low).toBeLessThanOrEqual(result.median)
    expect(result.median).toBeLessThanOrEqual(result.high)
  })

  it("excludes owned items from the purchase total", () => {
    const base = calculateBudget(input())
    const owned = calculateBudget(input({ ownedIds: ["filter-hob"] }))
    expect(owned.median).toBeLessThan(base.median)
    expect(owned.lines.find((line) => line.id === "filter-hob")?.owned).toBe(true)
  })

  it("does not double-count items included in the starter kit", () => {
    const ids = Array.from(new Set([...recommendedItemIds("freshwater-community", 10), "starter-kit-10", "tank-10"]))
    const result = calculateBudget(input({ volumeL: 10, selectedIds: ids }))
    expect(result.lines.some((line) => line.id === "tank-10")).toBe(false)
    expect(result.notes.some((note) => note.includes("starter kit"))).toBe(true)
  })

  it("lists missing essentials when required items are not selected", () => {
    const ids = recommendedItemIds("freshwater-community", 20).filter((id) => id !== "test-kit-liquid")
    const result = calculateBudget(input({ selectedIds: ids }))
    expect(result.missingEssentials).toContain("Liquid master test kit")
  })

  it("applies a user price override to all bands", () => {
    const result = calculateBudget(input({ overrides: { "filter-hob": 1 } }))
    const line = result.lines.find((l) => l.id === "filter-hob")!
    expect(line.low).toBe(1)
    expect(line.median).toBe(1)
    expect(line.high).toBe(1)
  })

  it("multiplies by quantity", () => {
    const single = calculateBudget(input())
    const doubled = calculateBudget(input({ quantities: { "filter-hob": 2 } }))
    expect(doubled.median).toBeGreaterThan(single.median)
  })

  it("skips zero-quantity lines", () => {
    const result = calculateBudget(input({ quantities: { "filter-hob": 0 } }))
    expect(result.lines.some((line) => line.id === "filter-hob")).toBe(false)
  })

  it("makes category totals add up to the overall bands", () => {
    const result = calculateBudget(input())
    const low = result.categoryTotals.reduce((sum, c) => sum + c.low, 0)
    const median = result.categoryTotals.reduce((sum, c) => sum + c.median, 0)
    const high = result.categoryTotals.reduce((sum, c) => sum + c.high, 0)
    expect(low).toBeCloseTo(result.low, 6)
    expect(median).toBeCloseTo(result.median, 6)
    expect(high).toBeCloseTo(result.high, 6)
  })

  it("reconciles monthly and annual recurring totals", () => {
    const result = calculateBudget(input())
    expect(result.monthlyRecurring.median).toBeCloseTo(result.annualRecurring.median / 12, 6)
    expect(result.monthlyRecurring.low).toBeCloseTo(result.annualRecurring.low / 12, 6)
  })

  it("computes electricity using watts x hours x duty / 1000", () => {
    const result = calculateBudget(input({ selectedIds: ["heater-100w"], quantities: {}, heaterDutyCycle: 0.5, electricityRate: 0.2 }))
    const expectedAnnual = (100 * 24 * 0.5) / 1000 * 365 * 0.2
    expect(result.electricity.median).toBeCloseTo(expectedAnnual, 6)
    expect(result.electricity.kwhPerDay).toBeCloseTo((100 * 24 * 0.5) / 1000, 6)
  })

  it("shows heater duty-cycle uncertainty as a low/high band", () => {
    const result = calculateBudget(input({ selectedIds: ["heater-100w"], heaterDutyCycle: 0.25, electricityRate: 0.2 }))
    expect(result.electricity.low).toBeLessThan(result.electricity.median)
    expect(result.electricity.high).toBeGreaterThan(result.electricity.median)
  })

  it("includes recurring consumables plus electricity in the annual estimate", () => {
    const result = calculateBudget(input({ selectedIds: ["food", "heater-100w"], heaterDutyCycle: 0.25 }))
    expect(result.annualRecurring.median).toBeGreaterThan(result.electricity.median)
  })

  it("notes that tax and shipping are excluded", () => {
    const result = calculateBudget(input())
    expect(result.notes.some((note) => note.toLowerCase().includes("tax") && note.toLowerCase().includes("shipping"))).toBe(true)
  })

  it("labels estimates/limited samples instead of a market average", () => {
    const result = calculateBudget(input())
    expect(result.notes.some((note) => note.includes("planning estimates"))).toBe(true)
  })

  it("adds a marine/reef limited-coverage note", () => {
    const result = calculateBudget(input({ profile: "reef", selectedIds: recommendedItemIds("reef", 200) }))
    expect(result.notes.some((note) => note.includes("Marine/reef"))).toBe(true)
  })

  it("formats USD values", () => {
    expect(formatUsd(1234.56)).toContain("$1,235")
  })

  it("allows an override of zero without inventing a price", () => {
    const result = calculateBudget(input({ overrides: { "filter-hob": 0 } }))
    expect(result.lines.find((line) => line.id === "filter-hob")?.median).toBe(0)
  })

  it("keeps the low/median/high bands independent under custom prices", () => {
    const result = calculateBudget(input({ overrides: { "tank-20": 50 } }))
    const tank = result.lines.find((line) => line.id === "tank-20")!
    expect(tank.low).toBe(50)
    expect(tank.median).toBe(50)
    expect(tank.high).toBe(50)
  })

  it("uses a complete required-item set for the freshwater profile", () => {
    const ids = recommendedItemIds("freshwater-community", 20)
    for (const item of PRICE_CATALOG.filter((i) => i.requiredForProfiles.includes("freshwater-community"))) {
      expect(ids).toContain(item.id)
    }
  })

  it("does not include unrelated marine equipment in a freshwater plan", () => {
    const result = calculateBudget(input())
    expect(result.lines.some((line) => line.id === "skimmer")).toBe(false)
    expect(result.lines.some((line) => line.id === "salt-mix")).toBe(false)
  })

  it("keeps the total finite for a large plan", () => {
    const result = calculateBudget(input({ profile: "reef", selectedIds: recommendedItemIds("reef", 200) }))
    expect(Number.isFinite(result.low)).toBe(true)
    expect(Number.isFinite(result.median)).toBe(true)
    expect(Number.isFinite(result.high)).toBe(true)
  })
})
