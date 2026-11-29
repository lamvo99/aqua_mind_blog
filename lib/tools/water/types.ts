export type WaterSystem =
  | "freshwater-community"
  | "freshwater-planted"
  | "brackish"
  | "saltwater-fish"
  | "reef"
  | "unknown"

export type TankStage = "cycling" | "established" | "disrupted" | "unknown"

export type WaterParameter =
  | "temperature"
  | "ph"
  | "ammonia"
  | "nitrite"
  | "nitrate"
  | "gh"
  | "kh"
  | "salinity"
  | "alkalinity"
  | "calcium"
  | "magnesium"
  | "phosphate"
  | "oxygen"

export type ReadingBasis = "as-ion" | "as-nitrogen" | "TAN" | "NH3" | "unknown"

export interface WaterReading {
  parameter: WaterParameter
  value: number
  unit: string
  basis?: ReadingBasis
  method?: "liquid" | "strip" | "digital" | "lab" | "unknown"
}

export interface SpeciesWaterRange {
  _id: string
  name: string
  slug: string
  tempMinC?: number | null
  tempMaxC?: number | null
  phMin?: number | null
  phMax?: number | null
  ghMin?: number | null
  ghMax?: number | null
}

export interface WaterInput {
  system: WaterSystem
  stage: TankStage
  readings: WaterReading[]
  species?: SpeciesWaterRange[]
}

export type ReadingStatus = "within-profile" | "outside-profile" | "potential-concern" | "unknown"

export interface WaterInterpretation {
  parameter: WaterParameter
  label: string
  entered: string
  normalizedValue?: number
  normalizedUnit?: string
  status: ReadingStatus
  explanation: string
  nextChecks: string[]
  confidence: "high" | "moderate" | "limited"
}

export interface WaterSummary {
  urgency: "urgent" | "caution" | "routine" | "unknown"
  headline: string
  priorityNextSteps: string[]
  interpretations: WaterInterpretation[]
}

export interface Range {
  min: number
  max: number
}
