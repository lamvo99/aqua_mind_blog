export type AquariumSystem = "freshwater" | "saltwater" | "brackish" | "reef" | "unknown"

export type CompatibilityVerdict = "not-recommended" | "caution" | "no-known-conflict" | "insufficient-data"

export type FactorStatus = "pass" | "caution" | "conflict" | "unknown"
export type FactorSeverity = "hard" | "major" | "moderate" | "minor"

export interface CuratedLink {
  slug?: string | null
  conditions?: string[] | null
  confidence?: string | null
  reason?: string | null
  sizeCondition?: string | null
}

export interface CompatSpecies {
  _id: string
  name: string
  slug: string
  scientificName?: string | null
  waterType?: string | null
  sizeCm?: number | null
  tankSizeMinL?: number | null
  minTankLengthCm?: number | null
  minTankWidthCm?: number | null
  tempMinC?: number | null
  tempMaxC?: number | null
  phMin?: number | null
  phMax?: number | null
  ghMin?: number | null
  ghMax?: number | null
  temperament?: string | null
  waterZone?: string | null
  schooling?: string | null
  diet?: string | null
  isPredator?: boolean | null
  reefCompatibility?: boolean | null
  compatibleSpecies?: CuratedLink[] | null
  incompatibleSpecies?: CuratedLink[] | null
  predatorPrey?: CuratedLink[] | null
}

export interface SelectedSpecies {
  species: CompatSpecies
  count: number
}

export interface TankContext {
  system: AquariumSystem
  volumeL: number
  lengthCm?: number | null
  widthCm?: number | null
  temperatureC?: number | null
  ph?: number | null
  gh?: number | null
}

export interface CompatibilityFactor {
  id: string
  status: FactorStatus
  severity: FactorSeverity
  explanation: string
  speciesIds: string[]
  evidenceIds: string[]
}

export interface PairCompatibilityResult {
  speciesAId: string
  speciesBId: string
  verdict: CompatibilityVerdict
  factors: CompatibilityFactor[]
  sharedTemperatureC?: [number, number]
  sharedPH?: [number, number]
  sharedGH?: [number, number]
  dataCoverage: "complete" | "partial" | "low"
}

export interface SpeciesCoverage {
  speciesId: string
  name: string
  present: string[]
  missing: string[]
  score: number
}

export interface TankCompatibilityResult {
  verdict: CompatibilityVerdict
  pairs: PairCompatibilityResult[]
  tankFactors: CompatibilityFactor[]
  coverage: SpeciesCoverage[]
  maxMinVolumeL: number | null
}

const CRITICAL_FIELDS = ["waterType", "tempMinC", "tempMaxC", "phMin", "phMax"] as const

function num(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function overlap(aMin: number | null, aMax: number | null, bMin: number | null, bMax: number | null): [number, number] | null {
  if (aMin == null || aMax == null || bMin == null || bMax == null) return null
  const low = Math.max(aMin, bMin)
  const high = Math.min(aMax, bMax)
  return low <= high ? [low, high] : null
}

function normalizeWaterType(value?: string | null): "freshwater" | "saltwater" | "brackish" | "unknown" {
  const v = (value || "").toLowerCase()
  if (v.includes("salt") || v.includes("marine") || v.includes("reef")) return "saltwater"
  if (v.includes("brackish")) return "brackish"
  if (v.includes("fresh")) return "freshwater"
  return "unknown"
}

function isAggressive(value?: string | null): boolean {
  const v = (value || "").toLowerCase()
  return v.includes("aggressive") || v.includes("territorial")
}

function isSchooling(value?: string | null): boolean {
  return Boolean(value && value.trim().length > 0)
}

function curatedSlugs(links?: CuratedLink[] | null): string[] {
  return (links || []).map((entry) => entry?.slug).filter((slug): slug is string => Boolean(slug))
}

export function speciesCoverage(species: CompatSpecies): SpeciesCoverage {
  const fields: { key: string; value: unknown }[] = [
    { key: "waterType", value: species.waterType },
    { key: "temperature", value: species.tempMinC != null && species.tempMaxC != null },
    { key: "pH", value: species.phMin != null && species.phMax != null },
    { key: "GH", value: species.ghMin != null && species.ghMax != null },
    { key: "adult size", value: species.sizeCm != null },
    { key: "tank minimum", value: species.tankSizeMinL != null },
    { key: "temperament", value: species.temperament },
    { key: "social needs", value: species.schooling },
  ]
  const present = fields.filter((f) => (typeof f.value === "boolean" ? f.value : f.value != null && f.value !== "")).map((f) => f.key)
  const missing = fields.filter((f) => !present.includes(f.key)).map((f) => f.key)
  return { speciesId: species._id, name: species.name, present, missing, score: Math.round((present.length / fields.length) * 100) }
}

function overallVerdict(factors: CompatibilityFactor[]): CompatibilityVerdict {
  if (factors.some((f) => f.status === "conflict" && (f.severity === "hard" || f.severity === "major"))) {
    return "not-recommended"
  }
  if (factors.some((f) => f.status === "caution" || (f.status === "conflict" && f.severity === "moderate"))) {
    return "caution"
  }
  if (factors.some((f) => f.status === "unknown")) return "insufficient-data"
  return "no-known-conflict"
}

export function checkPair(a: CompatSpecies, b: CompatSpecies, context: TankContext, counts?: Record<string, number>): PairCompatibilityResult {
  const factors: CompatibilityFactor[] = []
  const both = [a._id, b._id]

  const aIncompatible = curatedSlugs(a.incompatibleSpecies)
  const bIncompatible = curatedSlugs(b.incompatibleSpecies)
  if (aIncompatible.includes(b.slug) || bIncompatible.includes(a.slug)) {
    const entry = [...(a.incompatibleSpecies || []), ...(b.incompatibleSpecies || [])].find((e) => e?.slug === a.slug || e?.slug === b.slug)
    factors.push({
      id: "curated-incompatible",
      status: "conflict",
      severity: "hard",
      explanation: `The species database records these as incompatible${entry?.reason ? `: ${entry.reason}` : "."}`,
      speciesIds: both,
      evidenceIds: ["curated:incompatibleSpecies"],
    })
  }

  const aPrey = curatedSlugs(a.predatorPrey)
  const bPrey = curatedSlugs(b.predatorPrey)
  if (aPrey.includes(b.slug) || bPrey.includes(a.slug)) {
    factors.push({
      id: "predator-prey",
      status: "conflict",
      severity: "hard",
      explanation: "The species database records a predator/prey relationship between these species.",
      speciesIds: both,
      evidenceIds: ["curated:predatorPrey"],
    })
  }

  const aWater = normalizeWaterType(a.waterType)
  const bWater = normalizeWaterType(b.waterType)
  if (aWater === "unknown" || bWater === "unknown") {
    factors.push({
      id: "water-type",
      status: "unknown",
      severity: "major",
      explanation: "Water type is missing for at least one species; a freshwater/marine mismatch cannot be ruled out.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:waterType`, `species:${b.slug}:waterType`],
    })
  } else if (aWater !== bWater) {
    const brackishTransition = aWater === "brackish" || bWater === "brackish"
    factors.push({
      id: "water-type",
      status: "conflict",
      severity: brackishTransition ? "moderate" : "hard",
      explanation: brackishTransition
        ? "One species is brackish and the other is fully fresh or marine. Some acclimation may be possible, but it is not a universal bridge; verify the exact salinity range."
        : "Freshwater and saltwater species cannot share the same aquarium.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:waterType`, `species:${b.slug}:waterType`],
    })
  }

  const temp = overlap(num(a.tempMinC), num(a.tempMaxC), num(b.tempMinC), num(b.tempMaxC))
  if (temp) {
    factors.push({
      id: "temperature",
      status: "pass",
      severity: "hard",
      explanation: `Shared temperature window: ${temp[0]}-${temp[1]} C.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperature`, `species:${b.slug}:temperature`],
    })
  } else if (a.tempMinC == null || a.tempMaxC == null || b.tempMinC == null || b.tempMaxC == null) {
    factors.push({
      id: "temperature",
      status: "unknown",
      severity: "major",
      explanation: "Temperature range is missing for at least one species.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperature`, `species:${b.slug}:temperature`],
    })
  } else {
    factors.push({
      id: "temperature",
      status: "conflict",
      severity: "hard",
      explanation: `No shared temperature window (${a.tempMinC}-${a.tempMaxC} C vs ${b.tempMinC}-${b.tempMaxC} C).`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperature`, `species:${b.slug}:temperature`],
    })
  }

  const ph = overlap(num(a.phMin), num(a.phMax), num(b.phMin), num(b.phMax))
  if (ph) {
    factors.push({
      id: "ph",
      status: "pass",
      severity: "major",
      explanation: `Shared pH window: ${ph[0]}-${ph[1]}.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:ph`, `species:${b.slug}:ph`],
    })
  } else if (a.phMin == null || a.phMax == null || b.phMin == null || b.phMax == null) {
    factors.push({
      id: "ph",
      status: "unknown",
      severity: "major",
      explanation: "pH range is missing for at least one species.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:ph`, `species:${b.slug}:ph`],
    })
  } else {
    factors.push({
      id: "ph",
      status: "conflict",
      severity: "major",
      explanation: `No shared pH window (${a.phMin}-${a.phMax} vs ${b.phMin}-${b.phMax}). Do not force a compromise with rapid pH additives.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:ph`, `species:${b.slug}:ph`],
    })
  }

  const gh = overlap(num(a.ghMin), num(a.ghMax), num(b.ghMin), num(b.ghMax))
  if (gh) {
    factors.push({
      id: "gh",
      status: "pass",
      severity: "moderate",
      explanation: `Shared GH window: ${gh[0]}-${gh[1]} dGH.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:gh`, `species:${b.slug}:gh`],
    })
  } else if (a.ghMin == null || a.ghMax == null || b.ghMin == null || b.ghMax == null) {
    factors.push({
      id: "gh",
      status: "unknown",
      severity: "minor",
      explanation: "GH is missing for at least one species; hardness compatibility is not confirmed.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:gh`, `species:${b.slug}:gh`],
    })
  } else {
    factors.push({
      id: "gh",
      status: "caution",
      severity: "moderate",
      explanation: `No shared GH window (${a.ghMin}-${a.ghMax} vs ${b.ghMin}-${b.ghMax} dGH).`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:gh`, `species:${b.slug}:gh`],
    })
  }

  const aAgg = isAggressive(a.temperament)
  const bAgg = isAggressive(b.temperament)
  if (aAgg || bAgg) {
    factors.push({
      id: "temperament",
      status: "caution",
      severity: "moderate",
      explanation: `${a.name} (${a.temperament || "unknown"}) and ${b.name} (${b.temperament || "unknown"}) include an aggressive/territorial species; provide space and hiding places and monitor closely.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperament`, `species:${b.slug}:temperament`],
    })
  } else if (a.temperament && b.temperament) {
    factors.push({
      id: "temperament",
      status: "pass",
      severity: "moderate",
      explanation: `Both species are recorded as non-aggressive (${a.temperament}, ${b.temperament}); individual behavior still varies.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperament`, `species:${b.slug}:temperament`],
    })
  } else {
    factors.push({
      id: "temperament",
      status: "unknown",
      severity: "minor",
      explanation: "Temperament is missing for at least one species.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:temperament`, `species:${b.slug}:temperament`],
    })
  }

  const aPred = Boolean(a.isPredator)
  const bPred = Boolean(b.isPredator)
  const aSize = num(a.sizeCm)
  const bSize = num(b.sizeCm)
  if (aPred && bSize != null && aSize != null && aSize >= bSize * 2.5) {
    factors.push({
      id: "predation",
      status: "caution",
      severity: "moderate",
      explanation: `${a.name} is marked as a predator and is much larger than ${b.name}; predation risk is possible even without a curated predator record.`,
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:isPredator`, `species:${a.slug}:sizeCm`, `species:${b.slug}:sizeCm`],
    })
  } else if (bPred && aSize != null && bSize != null && bSize >= aSize * 2.5) {
    factors.push({
      id: "predation",
      status: "caution",
      severity: "moderate",
      explanation: `${b.name} is marked as a predator and is much larger than ${a.name}; predation risk is possible even without a curated predator record.`,
      speciesIds: both,
      evidenceIds: [`species:${b.slug}:isPredator`, `species:${b.slug}:sizeCm`, `species:${a.slug}:sizeCm`],
    })
  }

  if (isSchooling(a.schooling)) {
    const count = counts?.[a.slug]
    if (count != null && count < 6) {
      factors.push({
        id: "schooling-a",
        status: "caution",
        severity: "moderate",
        explanation: `${a.name} is a schooling species; the selected group of ${count} is below the general minimum of 6. Verify the exact requirement for this species.`,
        speciesIds: [a._id],
        evidenceIds: [`species:${a.slug}:schooling`],
      })
    } else if (count == null) {
      factors.push({
        id: "schooling-a",
        status: "unknown",
        severity: "minor",
        explanation: `${a.name} has social/schooling needs; enter a group count to check it.`,
        speciesIds: [a._id],
        evidenceIds: [`species:${a.slug}:schooling`],
      })
    }
  }
  if (isSchooling(b.schooling)) {
    const count = counts?.[b.slug]
    if (count != null && count < 6) {
      factors.push({
        id: "schooling-b",
        status: "caution",
        severity: "moderate",
        explanation: `${b.name} is a schooling species; the selected group of ${count} is below the general minimum of 6. Verify the exact requirement for this species.`,
        speciesIds: [b._id],
        evidenceIds: [`species:${b.slug}:schooling`],
      })
    } else if (count == null) {
      factors.push({
        id: "schooling-b",
        status: "unknown",
        severity: "minor",
        explanation: `${b.name} has social/schooling needs; enter a group count to check it.`,
        speciesIds: [b._id],
        evidenceIds: [`species:${b.slug}:schooling`],
      })
    }
  }

  if ((context.system === "reef" || context.system === "saltwater") && (a.reefCompatibility === false || b.reefCompatibility === false)) {
    factors.push({
      id: "reef",
      status: "caution",
      severity: "moderate",
      explanation: "At least one species is marked as not reef-compatible; check the reef interaction detail before keeping it in a reef tank.",
      speciesIds: both,
      evidenceIds: [`species:${a.slug}:reefCompatibility`, `species:${b.slug}:reefCompatibility`],
    })
  }

  const curatedA = (a.compatibleSpecies || []).find((entry) => entry.slug === b.slug)
  const curatedB = (b.compatibleSpecies || []).find((entry) => entry.slug === a.slug)
  const curated = curatedA || curatedB
  if (curated) {
    const conditions = (curated.conditions || []).filter(Boolean)
    factors.push({
      id: "curated-compatible",
      status: "pass",
      severity: "minor",
      explanation: conditions.length
        ? `Curated compatibility is conditional: ${conditions.join("; ")}.`
        : "The species database records a curated compatible relationship.",
      speciesIds: both,
      evidenceIds: ["curated:compatibleSpecies"],
    })
  }

  const coverageA = speciesCoverage(a)
  const coverageB = speciesCoverage(b)
  const coverageScore = Math.min(coverageA.score, coverageB.score)
  const dataCoverage: PairCompatibilityResult["dataCoverage"] = coverageScore >= 80 ? "complete" : coverageScore >= 50 ? "partial" : "low"

  const criticalMissing = CRITICAL_FIELDS.some(
    (field) =>
      (field === "waterType" && (!a.waterType || !b.waterType)) ||
      (field === "tempMinC" && (a.tempMinC == null || b.tempMinC == null)) ||
      (field === "tempMaxC" && (a.tempMaxC == null || b.tempMaxC == null)) ||
      (field === "phMin" && (a.phMin == null || b.phMin == null)) ||
      (field === "phMax" && (a.phMax == null || b.phMax == null))
  )

  let verdict = overallVerdict(factors)
  if (verdict === "no-known-conflict" && (criticalMissing || dataCoverage === "low")) verdict = "insufficient-data"

  return {
    speciesAId: a._id,
    speciesBId: b._id,
    verdict,
    factors,
    sharedTemperatureC: temp ?? undefined,
    sharedPH: ph ?? undefined,
    sharedGH: gh ?? undefined,
    dataCoverage,
  }
}

export function checkTank(selected: SelectedSpecies[], context: TankContext): TankCompatibilityResult {
  const species = selected.map((entry) => entry.species)
  const counts = Object.fromEntries(selected.map((entry) => [entry.species.slug, entry.count]))
  const pairs: PairCompatibilityResult[] = []
  for (let i = 0; i < species.length; i++) {
    for (let j = i + 1; j < species.length; j++) {
      pairs.push(checkPair(species[i], species[j], context, counts))
    }
  }

  const tankFactors: CompatibilityFactor[] = []
  const mins = species.map((s) => num(s.tankSizeMinL)).filter((value): value is number => value != null)
  const maxMinVolumeL = mins.length ? Math.max(...mins) : null
  if (maxMinVolumeL != null && context.volumeL < maxMinVolumeL) {
    tankFactors.push({
      id: "tank-volume",
      status: "conflict",
      severity: "hard",
      explanation: `The tank is ${context.volumeL} L but at least one selected species requires ${maxMinVolumeL} L.`,
      speciesIds: species.map((s) => s._id),
      evidenceIds: ["species:tankSizeMinL"],
    })
  } else if (maxMinVolumeL == null) {
    tankFactors.push({
      id: "tank-volume",
      status: "unknown",
      severity: "major",
      explanation: "At least one species has no minimum tank volume in the database.",
      speciesIds: species.map((s) => s._id),
      evidenceIds: ["species:tankSizeMinL"],
    })
  } else {
    tankFactors.push({
      id: "tank-volume",
      status: "pass",
      severity: "hard",
      explanation: `Tank volume meets the largest minimum (${maxMinVolumeL} L).`,
      speciesIds: species.map((s) => s._id),
      evidenceIds: ["species:tankSizeMinL"],
    })
  }

  const lengthNeed = Math.max(0, ...species.map((s) => num(s.minTankLengthCm) ?? 0))
  const widthNeed = Math.max(0, ...species.map((s) => num(s.minTankWidthCm) ?? 0))
  const hasFootprintNeed = lengthNeed > 0 || widthNeed > 0
  if (hasFootprintNeed) {
    if (context.lengthCm == null || context.widthCm == null) {
      tankFactors.push({
        id: "footprint",
        status: "unknown",
        severity: "major",
        explanation: `At least one species has a footprint requirement (${lengthNeed || "?"} x ${widthNeed || "?"} cm); enter tank length and width to check it.`,
        speciesIds: species.map((s) => s._id),
        evidenceIds: ["species:minTankLengthCm", "species:minTankWidthCm"],
      })
    } else if (context.lengthCm < lengthNeed || context.widthCm < widthNeed) {
      tankFactors.push({
        id: "footprint",
        status: "conflict",
        severity: "hard",
        explanation: `Tank footprint ${context.lengthCm} x ${context.widthCm} cm is below the largest requirement (${lengthNeed} x ${widthNeed} cm).`,
        speciesIds: species.map((s) => s._id),
        evidenceIds: ["species:minTankLengthCm", "species:minTankWidthCm"],
      })
    } else {
      tankFactors.push({
        id: "footprint",
        status: "pass",
        severity: "moderate",
        explanation: `Tank footprint meets the largest requirement (${lengthNeed} x ${widthNeed} cm).`,
        speciesIds: species.map((s) => s._id),
        evidenceIds: ["species:minTankLengthCm", "species:minTankWidthCm"],
      })
    }
  }

  const allFactors = [...tankFactors, ...pairs.flatMap((p) => p.factors)]
  let verdict = overallVerdict(allFactors)
  if (verdict === "no-known-conflict" && (pairs.some((p) => p.verdict === "insufficient-data") || tankFactors.some((f) => f.status === "unknown"))) {
    verdict = "insufficient-data"
  }

  return {
    verdict,
    pairs,
    tankFactors,
    coverage: species.map(speciesCoverage),
    maxMinVolumeL,
  }
}

export function verdictLabel(verdict: CompatibilityVerdict): string {
  switch (verdict) {
    case "not-recommended":
      return "Not recommended"
    case "caution":
      return "Caution"
    case "no-known-conflict":
      return "No known conflict in available data"
    default:
      return "Insufficient data"
  }
}
