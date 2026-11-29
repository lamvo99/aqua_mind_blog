/**
 * Shared value → human label maps for cards and filters.
 *
 * Raw Sanity enums must never be rendered as UI copy. These helpers are
 * display-only: they do not mutate or migrate stored values.
 */

const WATER_TYPE_LABELS: Record<string, string> = {
  freshwater: "Freshwater",
  fresh: "Freshwater",
  saltwater: "Saltwater",
  marine: "Saltwater",
  seawater: "Saltwater",
  brackish: "Brackish",
}

const CORAL_TYPE_LABELS: Record<string, string> = {
  soft: "Soft coral",
  lps: "LPS coral",
  sps: "SPS coral",
  nps: "NPS coral",
  "non-photosynthetic": "NPS coral",
  anemone: "Anemone",
}

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: "Beginner",
  easy: "Beginner",
  intermediate: "Intermediate",
  moderate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
}

const AQUARIUM_STYLE_LABELS: Record<string, string> = {
  "anemone / clownfish": "Anemone / Clownfish",
  "anemone/clownfish": "Anemone / Clownfish",
  "marine predator": "Predator",
  predator: "Predator",
  "planted tank": "Planted tank",
  "nature aquarium": "Nature aquarium",
  iwagumi: "Iwagumi",
  dutch: "Dutch",
  biotope: "Biotope",
  blackwater: "Blackwater",
}

function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

export function waterTypeLabel(value?: string | null): string {
  if (!value) return ""
  return WATER_TYPE_LABELS[value.toLowerCase()] || titleCase(value)
}

export function coralTypeLabel(value?: string | null): string {
  if (!value) return ""
  return CORAL_TYPE_LABELS[value.toLowerCase()] || titleCase(value)
}

export function difficultyLabel(value?: string | null): string {
  if (!value) return ""
  return DIFFICULTY_LABELS[value.toLowerCase()] || titleCase(value)
}

export function aquariumStyleLabel(value?: string | null): string {
  if (!value) return ""
  return AQUARIUM_STYLE_LABELS[value.toLowerCase()] || titleCase(value)
}

const CATEGORY_LABELS: Record<string, string> = {
  "co2 system": "CO₂ system",
  co2: "CO₂",
  heater: "Heater",
  filter: "Filter",
  lighting: "Lighting",
  light: "Lighting",
  pump: "Pump",
  substrate: "Substrate",
  "water treatment": "Water treatment",
  test: "Test kit",
  "test kit": "Test kit",
}

const DIFFICULTY_RANK: Record<string, number> = {
  beginner: 1,
  easy: 1,
  intermediate: 2,
  moderate: 2,
  advanced: 3,
  expert: 4,
}

/** Sort filter values by meaning where an alphabetical sort would mislead. */
export function sortFilterValues(key: string, values: string[]): string[] {
  if (key === "difficulty") {
    return [...values].sort(
      (a, b) => (DIFFICULTY_RANK[a.toLowerCase()] || 99) - (DIFFICULTY_RANK[b.toLowerCase()] || 99)
    )
  }
  return [...values].sort((a, b) => a.localeCompare(b))
}

/** Human label for a raw filter value while keeping the raw value for state. */
export function filterValueLabel(key: string, value: string): string {
  switch (key) {
    case "difficulty":
      return difficultyLabel(value)
    case "waterType":
      return waterTypeLabel(value)
    case "aquariumStyle":
      return aquariumStyleLabel(value)
    case "category":
      return categoryLabel(value)
    case "placement":
      return titleCase(value)
    default:
      return value
  }
}

/** Equipment/problem category or tag → readable label. */
export function categoryLabel(value?: string | null): string {
  if (!value) return ""
  return CATEGORY_LABELS[value.toLowerCase()] || titleCase(value)
}
