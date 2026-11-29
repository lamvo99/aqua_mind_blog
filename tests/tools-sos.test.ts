import { describe, it, expect } from "vitest"
import { evaluateSos, type SosProblem } from "@/lib/tools/sos/engine"
import type { SosInput } from "@/lib/tools/sos/rules"

function input(overrides: Partial<SosInput> = {}): SosInput {
  return {
    symptoms: [],
    system: "freshwater",
    tankAge: "mature",
    recentChange: "none",
    affected: "unknown",
    onset: "unknown",
    readings: {},
    ...overrides,
  }
}

const problems: SosProblem[] = [
  { _id: "p1", title: "Ammonia spike in a new tank", slug: { current: "ammonia-spike" }, symptomsText: "gasping lethargy ammonia", excerpt: "Ammonia" },
  { _id: "p2", title: "Ich / white spot", slug: { current: "ich-white-spot" }, symptomsText: "white spots", excerpt: "parasite" },
  { _id: "p3", title: "Filter flow problems", slug: { current: "filter-flow" }, symptomsText: "weak flow", excerpt: "filter" },
]

describe("Aquarium SOS engine", () => {
  it("returns an emergency for gasping fish even without readings", () => {
    const result = evaluateSos(input({ symptoms: ["gasping"] }), problems)
    expect(result.emergency).toBe(true)
    expect(result.matches.some((m) => m.urgency === "emergency")).toBe(true)
  })

  it("matches an ammonia spike when ammonia is detectable", () => {
    const result = evaluateSos(input({ symptoms: ["lethargy"], readings: { ammonia: 1 } }), problems)
    expect(result.matches.some((m) => m.ruleId === "urgent-ammonia")).toBe(true)
  })

  it("matches a nitrite spike when nitrite is detectable", () => {
    const result = evaluateSos(input({ symptoms: ["gasping"], readings: { nitrite: 1 } }), problems)
    expect(result.matches.some((m) => m.ruleId === "urgent-nitrite")).toBe(true)
  })

  it("treats suspected contamination as an emergency", () => {
    const result = evaluateSos(input({ symptoms: ["contamination"] }), problems)
    expect(result.matches[0].ruleId).toBe("emergency-contamination")
    expect(result.emergency).toBe(true)
  })

  it("matches a severe temperature failure", () => {
    const result = evaluateSos(input({ symptoms: ["temp-failure"], readings: { tempC: 36 } }), problems)
    expect(result.matches.some((m) => m.ruleId === "emergency-temperature")).toBe(true)
  })

  it("treats electrical hazard as an emergency", () => {
    const result = evaluateSos(input({ symptoms: ["electrical"] }), problems)
    expect(result.matches[0].ruleId).toBe("emergency-electrical")
  })

  it("suggests a parasite check for white spots without certainty", () => {
    const result = evaluateSos(input({ symptoms: ["spots"] }), problems)
    const match = result.matches.find((m) => m.ruleId === "possible-ich")!
    expect(match.confidence).toBe("possible")
    expect(match.problem?.slug).toBe("ich-white-spot")
  })

  it("matches flashing/irritation", () => {
    const result = evaluateSos(input({ symptoms: ["flashing"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "possible-flashing")).toBe(true)
  })

  it("matches fin damage", () => {
    const result = evaluateSos(input({ symptoms: ["fin-damage"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "possible-fin-damage")).toBe(true)
  })

  it("matches swelling/dropsy possibility", () => {
    const result = evaluateSos(input({ symptoms: ["swelling", "lethargy"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "possible-dropsy")).toBe(true)
  })

  it("matches new-tank cycling stress with readings", () => {
    const result = evaluateSos(input({ symptoms: ["lethargy"], tankAge: "new", readings: { ammonia: 0.5 } }), problems)
    expect(result.matches.some((m) => m.ruleId === "new-tank-cycle")).toBe(true)
  })

  it("matches a reaction after a water change", () => {
    const result = evaluateSos(input({ symptoms: ["gasping"], recentChange: "water-change" }), problems)
    expect(result.matches.some((m) => m.ruleId === "water-change-reaction")).toBe(true)
  })

  it("matches filter failure", () => {
    const result = evaluateSos(input({ symptoms: ["filter-stopped"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "filter-failure")).toBe(true)
  })

  it("matches heater failure", () => {
    const result = evaluateSos(input({ symptoms: ["heater-stuck"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "heater-failure")).toBe(true)
  })

  it("matches a bacterial bloom in a young tank", () => {
    const result = evaluateSos(input({ symptoms: ["cloudy"], tankAge: "new" }), problems)
    expect(result.matches.some((m) => m.ruleId === "bacterial-bloom")).toBe(true)
  })

  it("matches green water", () => {
    const result = evaluateSos(input({ symptoms: ["green-water"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "green-water")).toBe(true)
  })

  it("matches plant decline", () => {
    const result = evaluateSos(input({ symptoms: ["melting"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "plant-melting")).toBe(true)
  })

  it("matches a marine salinity problem", () => {
    const result = evaluateSos(input({ system: "saltwater", symptoms: ["lethargy"], readings: { salinity: 1.0 } }), problems)
    expect(result.matches.some((m) => m.ruleId === "salinity-marine")).toBe(true)
  })

  it("matches generic low oxygen/surface film", () => {
    const result = evaluateSos(input({ symptoms: ["surface-film"] }), problems)
    expect(result.matches.some((m) => m.ruleId === "generic-oxygen")).toBe(true)
  })

  it("matches a non-specific hiding/stress pattern", () => {
    const result = evaluateSos(input({ symptoms: ["hiding"] }), problems)
    const match = result.matches.find((m) => m.ruleId === "stress-hiding")!
    expect(match.confidence).toBe("limited")
  })

  it("returns no match for an empty symptom list", () => {
    const result = evaluateSos(input(), problems)
    expect(result.noMatch).toBe(true)
    expect(result.genericChecks.length).toBeGreaterThan(0)
  })

  it("sorts emergency matches before routine matches", () => {
    const result = evaluateSos(input({ symptoms: ["gasping", "algae"] }), problems)
    expect(result.matches[0].urgency).toBe("emergency")
  })

  it("links to a matching canonical problem when available", () => {
    const result = evaluateSos(input({ symptoms: ["lethargy"], readings: { ammonia: 1 } }), problems)
    const match = result.matches.find((m) => m.ruleId === "urgent-ammonia")!
    expect(match.problem?.slug).toBe("ammonia-spike")
  })

  it("includes sources and safe actions on each match", () => {
    const result = evaluateSos(input({ symptoms: ["gasping"] }), problems)
    for (const match of result.matches) {
      expect(match.sourceRefs.length).toBeGreaterThan(0)
      expect(match.safeImmediateActions.length).toBeGreaterThan(0)
      expect(match.doNotDo.length).toBeGreaterThan(0)
    }
  })

  it("keeps urgent guidance available even when readings are missing", () => {
    const result = evaluateSos(input({ symptoms: ["gasping", "lethargy"], readings: {} }), problems)
    expect(result.emergency).toBe(true)
    expect(result.matches[0].safeImmediateActions.length).toBeGreaterThan(0)
  })

  it("does not infer urgency from an empty problem severity field", () => {
    const result = evaluateSos(input({ symptoms: ["hiding"] }), problems)
    expect(result.emergency).toBe(false)
  })
})
