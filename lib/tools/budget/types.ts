export type BudgetProfile =
  | "freshwater-community"
  | "freshwater-planted-low"
  | "freshwater-planted-high"
  | "saltwater-fowlr"
  | "reef"

export type BudgetTier = "budget" | "balanced" | "premium" | "custom"

export interface PriceObservation {
  retailer: string
  url: string
  price: number
  currency: "USD"
  region: "US"
  observedAt: string
  isSale: boolean
  specKey: string
}

export interface RecurringEstimate {
  low: number
  median: number
  high: number
  note: string
}

export interface PriceCatalogItem {
  id: string
  category: string
  label: string
  specDescription: string
  requiredForProfiles: BudgetProfile[]
  optionalForProfiles?: BudgetProfile[]
  unit: "each" | "pack" | "kg" | "L" | "gal"
  lowRegularPrice?: number
  medianRegularPrice?: number
  highRegularPrice?: number
  salePrice?: number
  observations: PriceObservation[]
  priceConfidence: "verified" | "limited" | "estimate"
  sourceNotes: string
  lastReviewedAt: string
  includes?: string[]
  watts?: number
  hoursPerDay?: number
  recurring?: RecurringEstimate
}

export interface BudgetInput {
  profile: BudgetProfile
  tier: BudgetTier
  volumeL: number
  selectedIds: string[]
  quantities: Record<string, number>
  ownedIds: string[]
  overrides: Record<string, number>
  heaterDutyCycle: number
  electricityRate: number
}

export interface BudgetLine {
  id: string
  label: string
  category: string
  quantity: number
  low: number
  median: number
  high: number
  owned: boolean
  override?: number
  includedByKit?: boolean
}

export interface BudgetResult {
  low: number
  median: number
  high: number
  lines: BudgetLine[]
  categoryTotals: { category: string; low: number; median: number; high: number }[]
  missingEssentials: string[]
  monthlyRecurring: { low: number; median: number; high: number }
  annualRecurring: { low: number; median: number; high: number }
  electricity: { low: number; median: number; high: number; kwhPerDay: number }
  notes: string[]
}
