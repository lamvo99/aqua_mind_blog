export type PlantLight = "low" | "medium" | "high"
export type PlantCo2 = "none" | "low" | "medium" | "high"
export type PlantDifficulty = "beginner" | "intermediate" | "advanced"
export type PlantPlacement = "foreground" | "midground" | "background" | "floating" | "any"

export interface PlantFinderInput {
  light: PlantLight
  co2: PlantCo2
  difficulty: PlantDifficulty
  placement: PlantPlacement
}

export interface PlantCandidate {
  id: string
  slug: string
  name: string
  light?: string | null
  co2?: string | null
  difficulty?: string | null
  placement?: string | null
  growth?: string | null
  excerpt?: string | null
  redPlant?: boolean | null
}

export interface PlantMatch {
  plant: PlantCandidate
  score: number
  reasons: string[]
}

const LIGHT_RANK: Record<string, number> = {
  low: 1,
  "low-medium": 1.5,
  medium: 2,
  "medium-high": 2.5,
  high: 3,
}

const CO2_RANK: Record<string, number> = {
  none: 0,
  low: 1,
  "low-medium": 1.5,
  medium: 2,
  high: 3,
}

const DIFFICULTY_RANK: Record<string, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
}

const INPUT_LIGHT_RANK: Record<PlantLight, number> = { low: 1, medium: 2, high: 3 }
const INPUT_CO2_RANK: Record<PlantCo2, number> = { none: 0, low: 1, medium: 2, high: 3 }
const INPUT_DIFFICULTY_RANK: Record<PlantDifficulty, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
}

function normalize(value: string | null | undefined): string {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
}

function placementMatches(plantPlacement: string | null | undefined, wanted: PlantPlacement): boolean {
  if (wanted === "any") return true
  const value = normalize(plantPlacement)
  if (!value) return false
  if (value === wanted) return true
  if (wanted === "background" && value.includes("background")) return true
  if (wanted === "floating" && value.includes("floating")) return true
  if (wanted === "foreground" && value.includes("foreground")) return true
  if (wanted === "midground" && value.includes("midground")) return true
  return false
}

export function scorePlant(plant: PlantCandidate, input: PlantFinderInput): PlantMatch {
  let score = 0
  const reasons: string[] = []

  const plantLight = LIGHT_RANK[normalize(plant.light)] ?? 2
  const userLight = INPUT_LIGHT_RANK[input.light]
  if (plantLight <= userLight + 0.5) {
    score += 3
    reasons.push(`Light: ${plant.light || "medium"} fits your ${input.light}-light setup`)
  } else {
    score -= (plantLight - userLight) * 3
  }

  const plantCo2 = CO2_RANK[normalize(plant.co2)] ?? 1
  const userCo2 = INPUT_CO2_RANK[input.co2]
  if (plantCo2 <= userCo2 + 0.5) {
    score += 2
    reasons.push(`CO₂: ${plant.co2 || "low"} is compatible`)
  } else {
    score -= (plantCo2 - userCo2) * 2.5
  }

  const plantDifficulty = DIFFICULTY_RANK[normalize(plant.difficulty)] ?? 1
  const userDifficulty = INPUT_DIFFICULTY_RANK[input.difficulty]
  if (plantDifficulty <= userDifficulty) {
    score += 2
    reasons.push(`Difficulty: ${plant.difficulty || "intermediate"} fits your experience`)
  } else {
    score -= (plantDifficulty - userDifficulty) * 3
  }

  if (placementMatches(plant.placement, input.placement)) {
    score += 3
    reasons.push(`Placement: ${plant.placement || "flexible"}`)
  } else {
    score -= 2
  }

  if (normalize(plant.growth).includes("fast")) {
    score += 0.5
  }

  return { plant, score: Math.round(score * 10) / 10, reasons }
}

export function findPlants(plants: PlantCandidate[], input: PlantFinderInput, limit = 8): PlantMatch[] {
  return plants
    .map((plant) => scorePlant(plant, input))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
