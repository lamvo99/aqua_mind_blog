import type { Range, WaterSystem } from "./types"

export interface SystemProfile {
  id: WaterSystem
  label: string
  temperature?: Range
  ph?: Range
  gh?: Range
  salinitySg?: Range
  salinityPpt?: Range
  alkalinityDkh?: Range
  calcium?: Range
  magnesium?: Range
  phosphate?: Range
  note: string
}

/**
 * Cautious general screening bands, not universal "ideal" values.
 * Species-specific ranges always take precedence when supplied.
 */
export const PROFILES: Record<WaterSystem, SystemProfile> = {
  "freshwater-community": {
    id: "freshwater-community",
    label: "Freshwater community",
    temperature: { min: 22, max: 27 },
    ph: { min: 6.5, max: 7.8 },
    gh: { min: 4, max: 12 },
    note: "General freshwater community context. Many species have narrower or different requirements.",
  },
  "freshwater-planted": {
    id: "freshwater-planted",
    label: "Freshwater planted",
    temperature: { min: 22, max: 26 },
    ph: { min: 6.2, max: 7.4 },
    gh: { min: 3, max: 10 },
    note: "Planted tanks often run softer, slightly acidic water, but plant and fish needs vary.",
  },
  brackish: {
    id: "brackish",
    label: "Brackish",
    temperature: { min: 22, max: 27 },
    ph: { min: 7.2, max: 8.2 },
    salinitySg: { min: 1.005, max: 1.015 },
    salinityPpt: { min: 7, max: 20 },
    note: "Brackish is a range, not one value; verify the species' exact salinity requirement.",
  },
  "saltwater-fish": {
    id: "saltwater-fish",
    label: "Saltwater fish-only",
    temperature: { min: 24, max: 26 },
    ph: { min: 7.9, max: 8.4 },
    salinitySg: { min: 1.020, max: 1.025 },
    salinityPpt: { min: 27, max: 35 },
    note: "Marine fish-only context. Salinity readings depend on calibration and reference temperature.",
  },
  reef: {
    id: "reef",
    label: "Reef",
    temperature: { min: 24, max: 26 },
    ph: { min: 7.9, max: 8.4 },
    salinitySg: { min: 1.023, max: 1.026 },
    salinityPpt: { min: 28, max: 35 },
    alkalinityDkh: { min: 7, max: 12 },
    calcium: { min: 380, max: 450 },
    magnesium: { min: 1250, max: 1400 },
    phosphate: { min: 0, max: 0.1 },
    note: "Reef parameters are interdependent; do not chase a single number with rapid additives.",
  },
  unknown: {
    id: "unknown",
    label: "Other / unknown",
    note: "No system profile selected, so only general caution flags are shown.",
  },
}

export function inRange(value: number, range?: Range): boolean | null {
  if (!range) return null
  return value >= range.min && value <= range.max
}

export function rangeLabel(range?: Range, unit = ""): string | null {
  if (!range) return null
  return `${range.min}-${range.max}${unit ? ` ${unit}` : ""}`
}
