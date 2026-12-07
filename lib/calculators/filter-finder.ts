export type TankType = "freshwater" | "planted" | "saltwater" | "shrimp"
export type Bioload = "light" | "medium" | "heavy"
export type NoiseTolerance = "quiet" | "normal"
export type BudgetTier = "low" | "medium" | "high"

export interface FilterFinderInput {
  volumeL: number | null
  tankType: TankType
  bioload: Bioload
  noise: NoiseTolerance
  budget: BudgetTier
}

export interface FilterRecommendation {
  type: "Sponge filter" | "Hang-on-back (HOB)" | "Internal filter" | "Canister filter" | "Sump"
  score: number
  summary: string
  why: string[]
  watchOut: string
  maintenance: string
}

export interface FilterFinderResult {
  flowMinLh: number
  flowMaxLh: number
  turnoverMin: number
  turnoverMax: number
  recommendations: FilterRecommendation[]
  mediaPlan: string
  warning?: string
}

const turnover: Record<TankType, [number, number]> = {
  freshwater: [4, 6],
  planted: [4, 5],
  saltwater: [6, 10],
  shrimp: [3, 5],
}

const bioloadMultiplier: Record<Bioload, number> = {
  light: 0.9,
  medium: 1,
  heavy: 1.2,
}

const budgetRank: Record<BudgetTier, number> = { low: 0, medium: 1, high: 2 }

function scoreFor(
  type: FilterRecommendation["type"],
  input: FilterFinderInput
): { score: number; why: string[]; watchOut: string; maintenance: string } {
  const volume = input.volumeL ?? 0
  let score = 0
  const why: string[] = []
  let watchOut = ""
  let maintenance = ""

  switch (type) {
    case "Sponge filter": {
      if (volume <= 60) score += 4
      else if (volume <= 120) score += 2
      else score -= 1
      if (input.tankType === "shrimp") {
        score += 4
        why.push("No intake to injure shrimplets or fry")
      }
      if (input.bioload === "light") score += 2
      if (input.bioload === "heavy") score -= 2
      if (input.budget === "low") score += 2
      if (input.noise === "quiet") score += 1
      why.push("Very gentle flow and low cost")
      why.push("Large biological surface area for its size")
      watchOut = "Needs an air pump and check valve; flow is modest, so do not use it alone on a heavily stocked large tank."
      maintenance = "Rinse the sponge in old tank water every 2–4 weeks; never rinse it under tap water."
      break
    }
    case "Hang-on-back (HOB)": {
      if (volume >= 40 && volume <= 200) score += 4
      else if (volume < 40) score += 1
      else score += 1
      if (input.tankType === "freshwater" || input.tankType === "planted") score += 2
      if (input.tankType === "shrimp") score += 1
      if (input.bioload === "medium") score += 2
      if (input.bioload === "heavy") score += 0
      if (input.budget === "medium") score += 2
      if (input.noise === "quiet") score += 1
      why.push("Easy media access and a good default for 40–200 L community tanks")
      why.push("Wide choice of media baskets and flow rates")
      watchOut = "Cartridge-only models waste media volume. Choose a model with a refillable basket and a gentle-adjustable flow."
      maintenance = "Rinse mechanical media every 2–4 weeks; keep biological media until it breaks down."
      break
    }
    case "Internal filter": {
      if (volume <= 80) score += 3
      else if (volume <= 150) score += 1
      else score -= 2
      if (input.tankType === "planted") score += 1
      if (input.tankType === "saltwater") score -= 1
      if (input.budget === "low") score += 2
      if (input.noise === "quiet") score += 2
      why.push("Compact and quiet; hides inside the tank")
      why.push("Useful for nano and quarantine tanks")
      watchOut = "Media volume is small, so it suits light-to-medium bioload only. Keep the intake covered in shrimp tanks."
      maintenance = "Clean the sponge or cartridge every 2–3 weeks; watch for reduced flow."
      break
    }
    case "Canister filter": {
      if (volume >= 100) score += 4
      else if (volume >= 60) score += 2
      else score -= 1
      if (input.bioload === "heavy") score += 4
      if (input.tankType === "planted") score += 2
      if (input.tankType === "saltwater") score += 2
      if (input.budget === "high") score += 2
      if (input.noise === "quiet") score += 2
      why.push("The largest media volume for heavily stocked or large tanks")
      why.push("Keeps equipment out of the display and suits CO₂ injection")
      watchOut = "Higher upfront cost and more involved cleaning; use double taps and a prefilter to make maintenance manageable."
      maintenance = "Clean the prefilter every 1–2 weeks; service the main media every 4–8 weeks in old tank water."
      break
    }
    case "Sump": {
      if (volume >= 200) score += 4
      else score -= 2
      if (input.tankType === "saltwater") score += 4
      if (input.budget === "high") score += 3
      if (input.bioload === "heavy") score += 2
      why.push("Maximum media volume and hides equipment for large or reef systems")
      why.push("Makes dosing, top-off and equipment access easier")
      watchOut = "Needs an overflow, return pump and safe plumbing. Not a beginner-first option for a small tank."
      maintenance = "Clean the filter sock every 2–3 days; trim macroalgae and check the return pump monthly."
      break
    }
  }

  if (input.tankType === "shrimp" && type === "Canister filter") score -= 2
  if (input.noise === "quiet" && type === "Sump") score -= 1

  return { score, why, watchOut, maintenance }
}

export function validateFilterFinderInput(input: FilterFinderInput): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.volumeL === null || Number.isNaN(input.volumeL)) {
    errors.volumeL = "Enter your tank volume"
  } else if (input.volumeL <= 0) {
    errors.volumeL = "Volume must be greater than 0"
  } else if (input.volumeL > 5000) {
    errors.volumeL = "For tanks over 5,000 L, consult a specialist system designer"
  }
  return errors
}

export function calculateFilterFinder(input: FilterFinderInput): FilterFinderResult {
  const volume = input.volumeL ?? 0
  const [turnoverMin, turnoverMax] = turnover[input.tankType]
  const multiplier = bioloadMultiplier[input.bioload]
  const flowMinLh = Math.round(volume * turnoverMin * multiplier)
  const flowMaxLh = Math.round(volume * turnoverMax * multiplier)

  const types: FilterRecommendation["type"][] = [
    "Sponge filter",
    "Hang-on-back (HOB)",
    "Internal filter",
    "Canister filter",
    "Sump",
  ]

  const recommendations = types
    .map((type) => {
      const { score, why, watchOut, maintenance } = scoreFor(type, input)
      return { type, score, why, watchOut, maintenance, summary: "" }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((rec) => ({
      ...rec,
      summary:
        rec.type === "Sponge filter"
          ? "Best for shrimp, fry and low-flow tanks"
          : rec.type === "Hang-on-back (HOB)"
            ? "Best all-round beginner choice for community tanks"
            : rec.type === "Internal filter"
              ? "Best for nano and quiet setups"
              : rec.type === "Canister filter"
                ? "Best for large or heavily stocked tanks"
                : "Best for large reef systems with a cabinet",
    }))

  const mediaPlan =
    "Use mechanical media first (sponge or floss), then biological media (ceramic rings, sintered glass or coarse sponge), and chemical media only when needed. Rinse mechanical media in old tank water; never replace all biological media at once."

  const warnings: string[] = []
  if (input.tankType === "shrimp") {
    warnings.push("Cover the intake with a sponge or mesh guard — shrimplets climb into open intakes.")
  }
  if (input.bioload === "heavy" && volume < 60) {
    warnings.push("A small tank with a heavy bioload is unstable. Increase water changes and consider a larger tank before adding more fish.")
  }
  if (input.tankType === "saltwater" && input.budget === "low") {
    warnings.push("Marine systems need reliable flow and top-off. Do not undersize the return pump or skimmer to save money.")
  }

  return {
    flowMinLh,
    flowMaxLh,
    turnoverMin,
    turnoverMax,
    recommendations,
    mediaPlan,
    warning: warnings.length > 0 ? warnings.join(" ") : undefined,
  }
}
