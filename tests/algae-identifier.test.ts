import { describe, it, expect } from "vitest"
import { identifyAlgae, ALGAE_OPTIONS } from "@/lib/calculators/algae-identifier"

describe("algae identifier", () => {
  it("returns null until an appearance is selected", () => {
    expect(identifyAlgae({ appearance: null, tankAge: "established" })).toBeNull()
  })

  it("maps black tufts to black beard algae with a full guide link", () => {
    const result = identifyAlgae({ appearance: "black-tufts", tankAge: "established" })
    expect(result?.name).toMatch(/black beard/i)
    expect(result?.article?.href).toContain("black-beard-algae")
    expect(result?.causes.length).toBeGreaterThan(2)
    expect(result?.firstSteps.length).toBeGreaterThan(2)
  })

  it("maps hard green dots to green spot algae", () => {
    expect(identifyAlgae({ appearance: "green-dots", tankAge: "established" })?.name).toMatch(/green spot/i)
  })

  it("adds new-tank context for brown dust", () => {
    const result = identifyAlgae({ appearance: "brown-dust", tankAge: "new" })
    expect(result?.name).toMatch(/diatom/i)
    expect(result?.summary).toMatch(/under 8 weeks/i)
  })

  it("maps slimy film to cyanobacteria and warns about toxins", () => {
    const result = identifyAlgae({ appearance: "slimy-film", tankAge: "established" })
    expect(result?.name).toMatch(/cyanobacteria/i)
    expect(result?.caution).toMatch(/toxin/i)
  })

  it("offers a distinct option for every supported appearance", () => {
    expect(new Set(ALGAE_OPTIONS.map((option) => option.value)).size).toBe(ALGAE_OPTIONS.length)
    expect(ALGAE_OPTIONS.length).toBeGreaterThanOrEqual(8)
  })
})
