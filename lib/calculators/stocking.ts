import { validateDimension } from "./types"
import { round } from "./units"

/**
 * Stocking screening — deliberately not a capacity calculator.
 *
 * The legacy "1 inch per gallon" rule ignores adult body shape, activity,
 * footprint, group size, filtration and territory. We cannot calibrate a
 * bioload coefficient from the data in this repository, so this module returns
 * transparent checks and unknowns instead of a precise fish capacity.
 */

export interface StockingInput {
  volumeL: number | null
  fishCount: number | null
  adultCm: number | null
  tankLengthCm?: number | null
  groupSize?: number | null
  schooling?: boolean
  filtrationTurnover?: number | null
}

export type StockingCheckStatus = "pass" | "review" | "unknown"

export interface StockingCheck {
  id: string
  label: string
  status: StockingCheckStatus
  detail: string
}

export interface StockingResult {
  totalAdultLengthCm: number | null
  litersPerFish: number | null
  checks: StockingCheck[]
  reviewCount: number
  unknownCount: number
  status: "insufficient-data" | "review" | "no-red-flags"
  assumptions: string[]
}

const LARGE_ADULT_CM = 15
const LENGTH_MULTIPLE = 4
const MIN_SCHOOL_SIZE = 6
const MIN_TURNOVER = 4

export function screenStocking(input: StockingInput): StockingResult {
  const checks: StockingCheck[] = []
  const { volumeL, fishCount, adultCm } = input
  const hasCoreData = volumeL !== null && fishCount !== null && adultCm !== null && fishCount > 0

  const totalAdultLengthCm = hasCoreData ? round(fishCount * adultCm) : null
  const litersPerFish = hasCoreData ? round(volumeL / fishCount) : null

  if (!hasCoreData) {
    checks.push({
      id: "core-data",
      label: "Fish count and adult size",
      status: "unknown",
      detail: "Enter the number of fish and their average adult size to screen the plan.",
    })
  }

  if (adultCm !== null) {
    checks.push(
      adultCm >= LARGE_ADULT_CM
        ? {
            id: "adult-size",
            label: "Adult size",
            status: "review",
            detail: `${round(adultCm)} cm is a large adult. Verify the species' minimum tank size and footprint; large fish are often sold as juveniles.`,
          }
        : {
            id: "adult-size",
            label: "Adult size",
            status: "pass",
            detail: `${round(adultCm)} cm adult size is entered. Confirm it is the adult size, not the purchase size.`,
          }
    )
  }

  if (adultCm === null) {
    checks.push({
      id: "footprint",
      label: "Swimming footprint",
      status: "unknown",
      detail: "Add the adult size and tank length to screen swimming space.",
    })
  } else if (input.tankLengthCm === null || input.tankLengthCm === undefined) {
    checks.push({
      id: "footprint",
      label: "Swimming footprint",
      status: "unknown",
      detail: "Tank length is missing. Active swimmers are often screened against roughly four times their adult body length; verify the species profile.",
    })
  } else if (input.tankLengthCm < adultCm * LENGTH_MULTIPLE) {
    checks.push({
      id: "footprint",
      label: "Swimming footprint",
      status: "review",
      detail: `Tank length is below about ${LENGTH_MULTIPLE}× adult body length. This is a conservative heuristic for active swimmers, not a universal rule.`,
    })
  } else {
    checks.push({
      id: "footprint",
      label: "Swimming footprint",
      status: "pass",
      detail: `Tank length is at least about ${LENGTH_MULTIPLE}× adult body length for this screening.`,
    })
  }

  if (input.schooling) {
    if (input.groupSize === null || input.groupSize === undefined) {
      checks.push({
        id: "group-size",
        label: "Group size",
        status: "unknown",
        detail: `This species is marked as schooling. Enter the planned group size; many schooling fish need at least ${MIN_SCHOOL_SIZE}.`,
      })
    } else if (input.groupSize < MIN_SCHOOL_SIZE) {
      checks.push({
        id: "group-size",
        label: "Group size",
        status: "review",
        detail: `A group of ${input.groupSize} is below the common minimum of ${MIN_SCHOOL_SIZE} for schooling species. Verify the species profile.`,
      })
    } else {
      checks.push({
        id: "group-size",
        label: "Group size",
        status: "pass",
        detail: `A group of ${input.groupSize} meets the common ${MIN_SCHOOL_SIZE}-fish schooling minimum.`,
      })
    }
  }

  if (input.filtrationTurnover !== null && input.filtrationTurnover !== undefined) {
    checks.push(
      input.filtrationTurnover < MIN_TURNOVER
        ? {
            id: "filtration",
            label: "Filtration turnover",
            status: "review",
            detail: `Turnover below ${MIN_TURNOVER}× tank volume per hour is a general warning sign. Verify the filter rating at the real head height and the species' flow needs.`,
          }
        : {
            id: "filtration",
            label: "Filtration turnover",
            status: "pass",
            detail: `Turnover is at least ${MIN_TURNOVER}× tank volume per hour. Confirm the manufacturer rating at your actual head height.`,
          }
    )
  }

  const reviewCount = checks.filter((check) => check.status === "review").length
  const unknownCount = checks.filter((check) => check.status === "unknown").length
  const status: StockingResult["status"] =
    reviewCount > 0 ? "review" : unknownCount > 0 ? "insufficient-data" : "no-red-flags"

  return {
    totalAdultLengthCm,
    litersPerFish,
    checks,
    reviewCount,
    unknownCount,
    status,
    assumptions: [
      "Screening aid only — not a fish-count guarantee or a bioload model.",
      "Verify each species' adult size, minimum tank size/footprint, activity, group size, temperament and flow needs.",
      "Filtration, surface agitation, planting and maintenance change the real carrying capacity.",
    ],
  }
}

export function validateStockingInput(input: StockingInput): Record<string, string> {
  const errors: Record<string, string> = {}
  const vErr = validateDimension(input.volumeL, "Tank volume", { min: 1, max: 20000 })
  if (vErr) errors.volumeL = vErr
  if (input.fishCount !== null && input.fishCount !== undefined) {
    const fErr = validateDimension(input.fishCount, "Fish count", { min: 1, max: 500 })
    if (fErr) errors.fishCount = fErr
  }
  if (input.adultCm !== null && input.adultCm !== undefined) {
    const aErr = validateDimension(input.adultCm, "Adult size", { min: 0.5, max: 200 })
    if (aErr) errors.adultCm = aErr
  }
  if (input.tankLengthCm !== null && input.tankLengthCm !== undefined) {
    const lErr = validateDimension(input.tankLengthCm, "Tank length", { min: 10, max: 1000 })
    if (lErr) errors.tankLengthCm = lErr
  }
  if (input.groupSize !== null && input.groupSize !== undefined) {
    const gErr = validateDimension(input.groupSize, "Group size", { min: 1, max: 500 })
    if (gErr) errors.groupSize = gErr
  }
  if (input.filtrationTurnover !== null && input.filtrationTurnover !== undefined) {
    const tErr = validateDimension(input.filtrationTurnover, "Filtration turnover", { min: 0, max: 30 })
    if (tErr) errors.filtrationTurnover = tErr
  }
  return errors
}

export function isValidStockingInput(input: StockingInput): boolean {
  return Object.keys(validateStockingInput(input)).length === 0
}
