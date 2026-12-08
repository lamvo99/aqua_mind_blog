export interface StockingPlanSpecies {
  id: string
  slug: string
  name: string
  scientificName?: string | null
  sizeCm?: number | null
  tankSizeMinL?: number | null
  minTankLengthCm?: number | null
  minTankWidthCm?: number | null
  groupSize?: { min?: number | null; max?: number | null } | null
  tempMinC?: number | null
  tempMaxC?: number | null
  phMin?: number | null
  phMax?: number | null
  bioload?: string | null
  temperament?: string | null
  waterType?: string | null
}

export interface StockingPlanEntry {
  species: StockingPlanSpecies
  count: number
}

export interface StockingPlanInput {
  volumeL: number | null
  lengthCm?: number | null
  widthCm?: number | null
  filtrationTurnover?: number | null
  entries: StockingPlanEntry[]
}

export type StockingCheckStatus = "pass" | "review" | "unknown"

export interface StockingCheck {
  id: string
  status: StockingCheckStatus
  label: string
  detail: string
}

export interface StockingPlanResult {
  totalAdultCm: number
  cmPer100L: number | null
  knownBioloadSpecies: number
  unknownBioloadSpecies: number
  checks: StockingCheck[]
  reviewCount: number
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function rangesOverlap(
  aMin: number | null | undefined,
  aMax: number | null | undefined,
  bMin: number | null | undefined,
  bMax: number | null | undefined
): boolean | null {
  const a1 = asNumber(aMin)
  const a2 = asNumber(aMax)
  const b1 = asNumber(bMin)
  const b2 = asNumber(bMax)
  if (a1 === null || a2 === null || b1 === null || b2 === null) return null
  return Math.max(a1, b1) <= Math.min(a2, b2)
}

/**
 * A transparent screening checklist for a multi-species plan. It deliberately
 * does not output a "safe number of fish" or a fake bioload percentage: those
 * depend on data this database does not have for every species.
 */
export function screenStockingPlan(input: StockingPlanInput): StockingPlanResult {
  const entries = input.entries.filter((entry) => entry.count > 0)
  const volume = asNumber(input.volumeL)
  const totalAdultCm = entries.reduce(
    (sum, entry) => sum + (asNumber(entry.species.sizeCm) ?? 0) * entry.count,
    0
  )
  const cmPer100L = volume && volume > 0 ? Math.round((totalAdultCm / volume) * 1000) / 10 : null
  const checks: StockingCheck[] = []

  if (!volume || volume <= 0) {
    checks.push({ id: "volume", status: "review", label: "Tank volume", detail: "Enter the actual water volume before screening." })
  } else {
    checks.push({ id: "volume", status: "pass", label: "Tank volume", detail: `${volume} L entered.` })
  }

  const tooSmall = entries.filter((entry) => {
    const min = asNumber(entry.species.tankSizeMinL)
    return min !== null && volume !== null && min > volume
  })
  checks.push({
    id: "minimum-tank",
    status: tooSmall.length === 0 ? "pass" : "review",
    label: "Minimum tank size",
    detail:
      tooSmall.length === 0
        ? "Every selected species' published minimum fits the entered volume."
        : `Exceeds the published minimum for: ${tooSmall.map((entry) => entry.species.name).join(", ")}.`,
  })

  const footprintIssues = entries.filter((entry) => {
    const minLength = asNumber(entry.species.minTankLengthCm)
    const minWidth = asNumber(entry.species.minTankWidthCm)
    const length = asNumber(input.lengthCm)
    const width = asNumber(input.widthCm)
    return (minLength !== null && length !== null && minLength > length) || (minWidth !== null && width !== null && minWidth > width)
  })
  checks.push({
    id: "footprint",
    status: footprintIssues.length > 0 ? "review" : input.lengthCm && input.widthCm ? "pass" : "unknown",
    label: "Tank footprint",
    detail:
      footprintIssues.length > 0
        ? `Check swimming space for: ${footprintIssues.map((entry) => entry.species.name).join(", ")}.`
        : input.lengthCm && input.widthCm
          ? "No footprint conflict detected from the entered dimensions."
          : "Add tank length and width to check swimming space.",
  })

  const groupIssues = entries.filter((entry) => {
    const min = asNumber(entry.species.groupSize?.min)
    const max = asNumber(entry.species.groupSize?.max)
    if (min !== null && entry.count < min) return true
    if (max !== null && entry.count > max) return true
    return false
  })
  checks.push({
    id: "group-size",
    status: groupIssues.length > 0 ? "review" : entries.length > 0 ? "pass" : "unknown",
    label: "Group size",
    detail:
      groupIssues.length > 0
        ? `Check the planned count for: ${groupIssues.map((entry) => entry.species.name).join(", ")}.`
        : entries.length > 0
          ? "The entered counts match the available group-size data."
          : "Add species to check group size.",
  })

  const tempConflicts: string[] = []
  const phConflicts: string[] = []
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i].species
      const b = entries[j].species
      if (rangesOverlap(a.tempMinC, a.tempMaxC, b.tempMinC, b.tempMaxC) === false) {
        tempConflicts.push(`${a.name} / ${b.name}`)
      }
      if (rangesOverlap(a.phMin, a.phMax, b.phMin, b.phMax) === false) {
        phConflicts.push(`${a.name} / ${b.name}`)
      }
    }
  }
  checks.push({
    id: "temperature",
    status: tempConflicts.length > 0 ? "review" : entries.length >= 2 ? "pass" : "unknown",
    label: "Temperature overlap",
    detail:
      tempConflicts.length > 0
        ? `No shared temperature range for: ${tempConflicts.join("; ")}.`
        : entries.length >= 2
          ? "Selected species have overlapping temperature ranges."
          : "Add at least two species to compare temperature.",
  })
  checks.push({
    id: "ph",
    status: phConflicts.length > 0 ? "review" : entries.length >= 2 ? "pass" : "unknown",
    label: "pH overlap",
    detail:
      phConflicts.length > 0
        ? `No shared pH range for: ${phConflicts.join("; ")}.`
        : entries.length >= 2
          ? "Selected species have overlapping pH ranges."
          : "Add at least two species to compare pH.",
  })

  const turnover = asNumber(input.filtrationTurnover)
  checks.push({
    id: "filtration",
    status: turnover === null ? "unknown" : turnover < 4 ? "review" : "pass",
    label: "Filtration turnover",
    detail:
      turnover === null
        ? "Enter filter turnover (× tank volume per hour) to screen filtration."
        : turnover < 4
          ? "Below the common 4–6× starting range; verify media volume and stocking."
          : "At or above the common 4–6× starting range.",
  })

  if (cmPer100L !== null) {
    checks.push({
      id: "adult-length-density",
      status: cmPer100L > 30 ? "review" : "pass",
      label: "Adult length density",
      detail:
        cmPer100L > 30
          ? `${cmPer100L} cm of adult fish per 100 L. This is a screening flag, not a rule; verify species, filtration and maintenance.`
          : `${cmPer100L} cm of adult fish per 100 L. Continue checking species requirements.`,
    })
  }

  const knownBioloadSpecies = entries.filter((entry) => Boolean(entry.species.bioload)).length
  const unknownBioloadSpecies = entries.length - knownBioloadSpecies
  if (entries.length > 0) {
    checks.push({
      id: "bioload-data",
      status: unknownBioloadSpecies > 0 ? "unknown" : "pass",
      label: "Waste/bioload data",
      detail:
        unknownBioloadSpecies > 0
          ? `${knownBioloadSpecies} of ${entries.length} selected species have a published bioload class; ${unknownBioloadSpecies} still need a manual check.`
          : "All selected species have a published bioload class.",
    })
  }

  return {
    totalAdultCm: Math.round(totalAdultCm * 10) / 10,
    cmPer100L,
    knownBioloadSpecies,
    unknownBioloadSpecies,
    checks,
    reviewCount: checks.filter((check) => check.status === "review").length,
  }
}
