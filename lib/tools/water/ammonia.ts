/**
 * Freshwater un-ionized ammonia (NH3) estimate.
 *
 * Emerson et al. (1975) equilibrium approximation. This is a screening estimate,
 * not a toxicity verdict: toxicity depends on species, exposure duration and
 * conditions. Do not use this freshwater method for saltwater or brackish water.
 */
export interface AmmoniaInput {
  tanMgL: number
  ph: number
  tempC: number
  system: "freshwater" | "saltwater" | "brackish" | "unknown"
}

export interface AmmoniaResult {
  applicable: boolean
  unIonizedMgL?: number
  fraction?: number
  reason?: string
}

export function freshwaterNh3Fraction(tempC: number, ph: number): number | null {
  if (!Number.isFinite(tempC) || !Number.isFinite(ph)) return null
  if (ph < 0 || ph > 14) return null
  const tempK = tempC + 273.15
  if (tempK <= 0) return null
  const pKa = 0.09018 + 2729.92 / tempK
  return 1 / (1 + 10 ** (pKa - ph))
}

export function estimateUnIonizedAmmonia(input: AmmoniaInput): AmmoniaResult {
  if (input.system !== "freshwater") {
    return {
      applicable: false,
      reason:
        "The freshwater NH3 approximation is not valid for saltwater or brackish water; salinity changes the equilibrium. Interpret TAN and pH/temperature context only.",
    }
  }
  if (!Number.isFinite(input.tanMgL) || input.tanMgL < 0 || !Number.isFinite(input.ph) || !Number.isFinite(input.tempC)) {
    return { applicable: false, reason: "TAN, pH and temperature must be valid numbers." }
  }
  const fraction = freshwaterNh3Fraction(input.tempC, input.ph)
  if (fraction == null) return { applicable: false, reason: "pH or temperature is outside the supported range." }
  return { applicable: true, fraction, unIonizedMgL: input.tanMgL * fraction }
}
