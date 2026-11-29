import { describe, it, expect } from "vitest"
import {
  checkPair,
  checkTank,
  speciesCoverage,
  verdictLabel,
  type CompatSpecies,
  type TankContext,
} from "@/lib/tools/compatibility/engine"

function sp(overrides: Partial<CompatSpecies> = {}): CompatSpecies {
  return {
    _id: overrides.slug || "id",
    name: overrides.name || overrides.slug || "Test fish",
    slug: overrides.slug || "test-fish",
    scientificName: null,
    waterType: "freshwater",
    sizeCm: 4,
    tankSizeMinL: 60,
    minTankLengthCm: null,
    minTankWidthCm: null,
    tempMinC: 24,
    tempMaxC: 26,
    phMin: 6.8,
    phMax: 7.2,
    ghMin: 6,
    ghMax: 10,
    temperament: "Peaceful",
    waterZone: "Middle",
    schooling: null,
    diet: "Omnivore",
    isPredator: false,
    reefCompatibility: null,
    compatibleSpecies: [],
    incompatibleSpecies: [],
    predatorPrey: [],
    ...overrides,
  }
}

const ctx: TankContext = { system: "freshwater", volumeL: 100, lengthCm: 80, widthCm: 35 }

describe("compatibility engine — core screening", () => {
  it("returns no known conflict for two compatible community fish", () => {
    const result = checkPair(sp({ slug: "a", name: "A" }), sp({ slug: "b", name: "B" }), ctx)
    expect(result.verdict).toBe("no-known-conflict")
    expect(result.dataCoverage).toBe("complete")
    expect(result.sharedTemperatureC).toEqual([24, 26])
  })

  it("treats freshwater vs saltwater as a hard conflict", () => {
    const result = checkPair(sp({ slug: "a", waterType: "freshwater" }), sp({ slug: "b", waterType: "saltwater", phMin: 7.9, phMax: 8.4 }), ctx)
    expect(result.verdict).toBe("not-recommended")
    expect(result.factors.find((f) => f.id === "water-type")?.severity).toBe("hard")
  })

  it("treats brackish vs freshwater as a caution, not a hard bridge", () => {
    const result = checkPair(sp({ slug: "a", waterType: "brackish" }), sp({ slug: "b", waterType: "freshwater" }), ctx)
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "water-type")?.severity).toBe("moderate")
  })

  it("flags no shared temperature window", () => {
    const result = checkPair(sp({ slug: "a" }), sp({ slug: "b", tempMinC: 10, tempMaxC: 18 }), ctx)
    expect(result.verdict).toBe("not-recommended")
    expect(result.factors.find((f) => f.id === "temperature")?.status).toBe("conflict")
  })

  it("returns insufficient data when temperature is missing", () => {
    const result = checkPair(sp({ slug: "a", tempMinC: null, tempMaxC: null }), sp({ slug: "b" }), ctx)
    expect(result.verdict).toBe("insufficient-data")
    expect(result.factors.find((f) => f.id === "temperature")?.status).toBe("unknown")
  })

  it("flags no shared pH window", () => {
    const result = checkPair(sp({ slug: "a", phMin: 6.0, phMax: 6.5 }), sp({ slug: "b", phMin: 8.0, phMax: 8.4 }), ctx)
    expect(result.verdict).toBe("not-recommended")
    expect(result.factors.find((f) => f.id === "ph")?.status).toBe("conflict")
  })

  it("does not treat missing pH as a pass", () => {
    const result = checkPair(sp({ slug: "a", phMin: null, phMax: null }), sp({ slug: "b" }), ctx)
    expect(result.verdict).toBe("insufficient-data")
    expect(result.factors.find((f) => f.id === "ph")?.status).toBe("unknown")
  })

  it("warns on a GH mismatch but does not make it a hard conflict", () => {
    const result = checkPair(sp({ slug: "a", ghMin: 2, ghMax: 4 }), sp({ slug: "b", ghMin: 12, ghMax: 16 }), ctx)
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "gh")?.status).toBe("caution")
  })

  it("marks missing GH as unknown", () => {
    const result = checkPair(sp({ slug: "a", ghMin: null, ghMax: null }), sp({ slug: "b" }), ctx)
    expect(result.factors.find((f) => f.id === "gh")?.status).toBe("unknown")
  })

  it("hard-blocks curated incompatibility regardless of passing ranges", () => {
    const result = checkPair(
      sp({ slug: "a", incompatibleSpecies: [{ slug: "b", reason: "known aggression" }] }),
      sp({ slug: "b" }),
      ctx
    )
    expect(result.verdict).toBe("not-recommended")
    expect(result.factors.find((f) => f.id === "curated-incompatible")?.status).toBe("conflict")
  })

  it("hard-blocks a curated predator/prey relationship", () => {
    const result = checkPair(sp({ slug: "a", predatorPrey: [{ slug: "b" }] }), sp({ slug: "b" }), ctx)
    expect(result.verdict).toBe("not-recommended")
    expect(result.factors.find((f) => f.id === "predator-prey")?.status).toBe("conflict")
  })

  it("treats predator size ratio as a caution, not proof", () => {
    const result = checkPair(sp({ slug: "a", sizeCm: 12, isPredator: true }), sp({ slug: "b", sizeCm: 3 }), ctx)
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "predation")?.severity).toBe("moderate")
  })

  it("cautions when an aggressive species is included", () => {
    const result = checkPair(sp({ slug: "a", temperament: "Aggressive" }), sp({ slug: "b" }), ctx)
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "temperament")?.status).toBe("caution")
  })

  it("warns when a schooling group is below six", () => {
    const result = checkPair(sp({ slug: "a", schooling: "Keep in a group" }), sp({ slug: "b" }), ctx, { a: 3, b: 1 })
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "schooling-a")?.status).toBe("caution")
  })

  it("marks schooling count as unknown when not supplied", () => {
    const result = checkPair(sp({ slug: "a", schooling: "Keep in a group" }), sp({ slug: "b" }), ctx)
    expect(result.factors.find((f) => f.id === "schooling-a")?.status).toBe("unknown")
  })

  it("hard-blocks a tank smaller than the largest minimum volume", () => {
    const result = checkTank([{ species: sp({ slug: "a", tankSizeMinL: 200 }), count: 1 }, { species: sp({ slug: "b" }), count: 1 }], ctx)
    expect(result.verdict).toBe("not-recommended")
    expect(result.tankFactors.find((f) => f.id === "tank-volume")?.status).toBe("conflict")
  })

  it("marks missing footprint data as unknown when a species needs it", () => {
    const result = checkTank(
      [{ species: sp({ slug: "a", minTankLengthCm: 120, minTankWidthCm: 40 }), count: 1 }, { species: sp({ slug: "b" }), count: 1 }],
      { ...ctx, lengthCm: null, widthCm: null }
    )
    expect(result.verdict).toBe("insufficient-data")
    expect(result.tankFactors.find((f) => f.id === "footprint")?.status).toBe("unknown")
  })

  it("hard-blocks a footprint below the requirement", () => {
    const result = checkTank(
      [{ species: sp({ slug: "a", minTankLengthCm: 120, minTankWidthCm: 40 }), count: 1 }, { species: sp({ slug: "b" }), count: 1 }],
      { ...ctx, lengthCm: 80, widthCm: 35 }
    )
    expect(result.verdict).toBe("not-recommended")
  })

  it("cautions for a non-reef-compatible species in a reef context", () => {
    const result = checkPair(
      sp({ slug: "a", waterType: "saltwater", reefCompatibility: false, phMin: 7.9, phMax: 8.4 }),
      sp({ slug: "b", waterType: "saltwater", reefCompatibility: true, phMin: 7.9, phMax: 8.4 }),
      { ...ctx, system: "reef" }
    )
    expect(result.verdict).toBe("caution")
    expect(result.factors.find((f) => f.id === "reef")?.status).toBe("caution")
  })

  it("propagates a hard conflict in a three-species tank", () => {
    const result = checkTank(
      [
        { species: sp({ slug: "a" }), count: 1 },
        { species: sp({ slug: "b" }), count: 1 },
        { species: sp({ slug: "c", incompatibleSpecies: [{ slug: "a", reason: "conflict" }] }), count: 1 },
      ],
      ctx
    )
    expect(result.verdict).toBe("not-recommended")
    expect(result.pairs).toHaveLength(3)
  })

  it("does not allow a curated compatible note to override a hard conflict", () => {
    const result = checkPair(
      sp({ slug: "a", compatibleSpecies: [{ slug: "b" }], incompatibleSpecies: [{ slug: "b", reason: "curated conflict" }] }),
      sp({ slug: "b" }),
      ctx
    )
    expect(result.verdict).toBe("not-recommended")
  })

  it("returns insufficient data when all critical fields are missing", () => {
    const result = checkPair(
      sp({ slug: "a", waterType: null, tempMinC: null, tempMaxC: null, phMin: null, phMax: null }),
      sp({ slug: "b", waterType: null, tempMinC: null, tempMaxC: null, phMin: null, phMax: null }),
      ctx
    )
    expect(result.verdict).toBe("insufficient-data")
  })

  it("computes a coverage score and missing fields", () => {
    const coverage = speciesCoverage(sp({ slug: "a", ghMin: null, ghMax: null, temperature: undefined } as Partial<CompatSpecies>))
    expect(coverage.score).toBeGreaterThan(0)
    expect(coverage.score).toBeLessThan(100)
    expect(coverage.missing).toContain("GH")
  })

  it("labels verdicts for the UI", () => {
    expect(verdictLabel("not-recommended")).toBe("Not recommended")
    expect(verdictLabel("no-known-conflict")).toBe("No known conflict in available data")
    expect(verdictLabel("insufficient-data")).toBe("Insufficient data")
  })
})
