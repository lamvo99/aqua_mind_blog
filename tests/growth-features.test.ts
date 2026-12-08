import { describe, it, expect } from "vitest"
import { formatVolume, volumeFromLiters, volumeToLiters } from "@/lib/tank-context"
import { calculateHeater, validateHeaterInput } from "@/lib/calculators/heater"
import { findPlants, scorePlant, type PlantCandidate } from "@/lib/calculators/plant-finder"
import { screenStockingPlan, type StockingPlanSpecies } from "@/lib/calculators/stocking-planner"
import { identifySnail } from "@/lib/calculators/snail-identifier"
import { buildMaintenanceIcs, buildMaintenanceSchedule } from "@/lib/calculators/maintenance"
import { decodeStrip, getStripBands } from "@/lib/calculators/test-strip"
import { dualLength, dualTemperatureRange, dualVolume } from "@/lib/units-format"

describe("tank context units", () => {
  it("converts litres and US gallons", () => {
    expect(volumeToLiters(10, "imperial")).toBeCloseTo(37.854, 2)
    expect(volumeFromLiters(37.854, "imperial")).toBeCloseTo(10, 2)
    expect(formatVolume(100, "metric")).toBe("100 L")
    expect(formatVolume(100, "imperial")).toBe("26.4 gal")
  })

  it("formats dual database units", () => {
    expect(dualLength(10)).toContain("3.9 in")
    expect(dualVolume(100)).toContain("26.4 gal")
    expect(dualTemperatureRange(24, 26)).toContain("75.2")
  })
})

describe("heater calculator", () => {
  it("returns a sensible range for 100 L and a 5 C rise", () => {
    const result = calculateHeater({ volumeL: 100, roomTempC: 20, targetTempC: 25, covered: true })
    expect(result.deltaC).toBe(5)
    expect(result.lowWatts).toBe(80)
    expect(result.highWatts).toBe(140)
  })

  it("rejects a target below room temperature", () => {
    expect(validateHeaterInput({ volumeL: 100, roomTempC: 25, targetTempC: 20, covered: true }).targetTempC).toBeTruthy()
  })
})

describe("plant finder", () => {
  const low: PlantCandidate = {
    id: "1",
    slug: "anubias",
    name: "Anubias",
    light: "Low",
    co2: "None",
    difficulty: "Beginner",
    placement: "Midground",
  }
  const high: PlantCandidate = {
    id: "2",
    slug: "carpet",
    name: "High-light carpet",
    light: "High",
    co2: "High",
    difficulty: "Advanced",
    placement: "Foreground",
  }

  it("ranks a low-light beginner plant above a high-demand plant", () => {
    const lowScore = scorePlant(low, { light: "low", co2: "none", difficulty: "beginner", placement: "midground" })
    const highScore = scorePlant(high, { light: "low", co2: "none", difficulty: "beginner", placement: "midground" })
    expect(lowScore.score).toBeGreaterThan(highScore.score)
  })

  it("returns a limited ranked list", () => {
    expect(findPlants([low, high], { light: "low", co2: "none", difficulty: "beginner", placement: "any" }, 1)).toHaveLength(1)
  })
})

describe("stocking planner", () => {
  const small: StockingPlanSpecies = {
    id: "a",
    slug: "small",
    name: "Small fish",
    sizeCm: 4,
    tankSizeMinL: 40,
    tempMinC: 22,
    tempMaxC: 26,
    phMin: 6.5,
    phMax: 7.5,
    groupSize: { min: 6 },
    bioload: "MODERATE",
  }
  const big: StockingPlanSpecies = {
    id: "b",
    slug: "big",
    name: "Big fish",
    sizeCm: 30,
    tankSizeMinL: 300,
    tempMinC: 28,
    tempMaxC: 30,
    phMin: 8,
    phMax: 8.5,
    groupSize: { min: 1 },
    bioload: "HIGH",
  }

  it("flags minimum tank and temperature/pH conflicts", () => {
    const result = screenStockingPlan({
      volumeL: 100,
      entries: [
        { species: small, count: 6 },
        { species: big, count: 1 },
      ],
    })
    expect(result.reviewCount).toBeGreaterThan(0)
    expect(result.checks.find((check) => check.id === "minimum-tank")?.status).toBe("review")
    expect(result.checks.find((check) => check.id === "temperature")?.status).toBe("review")
    expect(result.checks.find((check) => check.id === "ph")?.status).toBe("review")
  })

  it("does not invent a safe fish count", () => {
    const result = screenStockingPlan({ volumeL: 100, entries: [{ species: small, count: 1 }] })
    expect(result.checks.some((check) => check.id === "adult-length-density")).toBe(true)
    expect(JSON.stringify(result)).not.toMatch(/safe number/i)
  })
})

describe("snail identifier", () => {
  it("returns a result for each supported shell shape", () => {
    expect(identifySnail("small-pointed")?.name).toMatch(/bladder|pond/i)
    expect(identifySnail("assassin-cone")?.status).toBe("beneficial")
    expect(identifySnail(null)).toBeNull()
  })
})

describe("maintenance schedule", () => {
  it("builds recurring tasks and a valid calendar file", () => {
    const tasks = buildMaintenanceSchedule({
      tankType: "planted",
      volumeL: 100,
      stocking: "medium",
      filterType: "canister",
    })
    expect(tasks.some((task) => task.id === "water-change")).toBe(true)
    expect(tasks.some((task) => task.id === "trim")).toBe(true)
    const ics = buildMaintenanceIcs(tasks, new Date("2026-12-08T00:00:00Z"))
    expect(ics).toContain("BEGIN:VCALENDAR")
    expect(ics).toContain("RRULE:FREQ=WEEKLY")
    expect(ics).toContain("END:VCALENDAR")
  })
})

describe("test strip decoder", () => {
  it("treats ammonia above zero as urgent", () => {
    const bands = getStripBands("ammonia")
    const zero = decodeStrip("ammonia", 0)
    const present = decodeStrip("ammonia", 2)
    expect(zero?.band.status).toBe("safe")
    expect(present?.band.status).toBe("urgent")
    expect(bands.length).toBeGreaterThan(2)
  })
})
