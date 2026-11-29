import { estimateUnIonizedAmmonia } from "./ammonia"
import { formatReading, fToC, nitrateNToNitrate, nitriteNToNitrite, round } from "./conversions"
import { PROFILES, rangeLabel } from "./profiles"
import type {
  ReadingStatus,
  SpeciesWaterRange,
  WaterInput,
  WaterInterpretation,
  WaterParameter,
  WaterReading,
  WaterSummary,
} from "./types"

const LABELS: Record<WaterParameter, string> = {
  temperature: "Temperature",
  ph: "pH",
  ammonia: "Ammonia",
  nitrite: "Nitrite",
  nitrate: "Nitrate",
  gh: "General hardness (GH)",
  kh: "Carbonate hardness (KH)",
  salinity: "Salinity",
  alkalinity: "Alkalinity",
  calcium: "Calcium",
  magnesium: "Magnesium",
  phosphate: "Phosphate",
  oxygen: "Dissolved oxygen",
}

function lower(value: string): string {
  return value.trim().toLowerCase()
}

function normalizedUnit(reading: WaterReading): string {
  return lower(reading.unit || "")
}

function readingValue(reading: WaterReading): number | null {
  return Number.isFinite(reading.value) && reading.value >= 0 ? reading.value : null
}

function speciesWithin(
  parameter: "temperature" | "ph" | "gh",
  value: number,
  species: SpeciesWaterRange[]
): { within: number; total: number; names: string[]; ranges: string[] } | null {
  if (!species.length) return null
  const fields: Record<string, [keyof SpeciesWaterRange, keyof SpeciesWaterRange]> = {
    temperature: ["tempMinC", "tempMaxC"],
    ph: ["phMin", "phMax"],
    gh: ["ghMin", "ghMax"],
  }
  const [minKey, maxKey] = fields[parameter]
  const names: string[] = []
  const ranges: string[] = []
  let within = 0
  let total = 0
  for (const s of species) {
    const min = s[minKey]
    const max = s[maxKey]
    if (typeof min !== "number" || typeof max !== "number") continue
    total++
    ranges.push(`${s.name}: ${min}-${max}`)
    if (value >= min && value <= max) {
      within++
      names.push(s.name)
    }
  }
  return total ? { within, total, names, ranges } : null
}

function statusForRange(value: number, min: number | undefined, max: number | undefined): ReadingStatus | null {
  if (min == null || max == null) return null
  return value >= min && value <= max ? "within-profile" : "outside-profile"
}

function interpretTemperature(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const profile = PROFILES[input.system]
  const unit = normalizedUnit(reading)
  const value = readingValue(reading)
  if (value == null || (!unit.includes("c") && !unit.includes("f") && unit !== "")) {
    return unknown("temperature", reading, "Temperature unit must be C or F.")
  }
  const c = unit.includes("f") ? fToC(value) : value
  const profileStatus = statusForRange(c, profile.temperature?.min, profile.temperature?.max)
  const species = speciesWithin("temperature", c, input.species || [])
  let status: ReadingStatus = profileStatus ?? "unknown"
  let explanation = profile.temperature
    ? `${round(c, 1)} C is ${profileStatus === "within-profile" ? "within" : "outside"} the cautious ${profile.label} screening band (${rangeLabel(profile.temperature, "C")}).`
    : "No system temperature band is selected."
  if (species) {
    explanation += ` Species ranges: ${species.within}/${species.total} include this value${species.within ? ` (${species.names.join(", ")})` : ""}.`
    if (species.within === 0) status = "outside-profile"
    else if (species.within < species.total && status === "within-profile") status = "potential-concern"
  }
  return {
    parameter: "temperature",
    label: LABELS.temperature,
    entered: formatReading(value, reading.unit),
    normalizedValue: round(c, 1),
    normalizedUnit: "C",
    status,
    explanation,
    nextChecks: ["Confirm the thermometer is accurate.", "Avoid rapid temperature changes; adjust gradually."],
    confidence: input.species?.length ? "high" : "moderate",
  }
}

function interpretPh(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const profile = PROFILES[input.system]
  const value = readingValue(reading)
  if (value == null || value < 0 || value > 14) return unknown("ph", reading, "Enter a pH between 0 and 14.")
  const profileStatus = statusForRange(value, profile.ph?.min, profile.ph?.max)
  const species = speciesWithin("ph", value, input.species || [])
  let status: ReadingStatus = profileStatus ?? "unknown"
  let explanation = profile.ph
    ? `pH ${value} is ${profileStatus === "within-profile" ? "within" : "outside"} the cautious ${profile.label} screening band (${rangeLabel(profile.ph)}).`
    : "No system pH band is selected."
  if (species) {
    explanation += ` Species ranges: ${species.within}/${species.total} include this value.`
    if (species.within === 0) status = "outside-profile"
    else if (species.within < species.total && status === "within-profile") status = "potential-concern"
  }
  return {
    parameter: "ph",
    label: LABELS.ph,
    entered: formatReading(value, ""),
    normalizedValue: value,
    status,
    explanation,
    nextChecks: ["Confirm the test method and calibration.", "Do not chase pH with rapid additives; check stability first."],
    confidence: input.species?.length ? "high" : "moderate",
  }
}

function interpretGh(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const profile = PROFILES[input.system]
  const value = readingValue(reading)
  if (value == null) return unknown("gh", reading, "Enter a valid GH value.")
  const profileStatus = statusForRange(value, profile.gh?.min, profile.gh?.max)
  const species = speciesWithin("gh", value, input.species || [])
  let status: ReadingStatus = profileStatus ?? "unknown"
  let explanation = profile.gh
    ? `GH ${value} dGH is ${profileStatus === "within-profile" ? "within" : "outside"} the cautious ${profile.label} band (${rangeLabel(profile.gh, "dGH")}).`
    : "No system GH band is selected."
  if (species) {
    explanation += ` Species ranges: ${species.within}/${species.total} include this value.`
    if (species.within === 0) status = "outside-profile"
    else if (species.within < species.total && status === "within-profile") status = "potential-concern"
  }
  return {
    parameter: "gh",
    label: LABELS.gh,
    entered: formatReading(value, reading.unit || "dGH"),
    normalizedValue: value,
    status,
    explanation,
    nextChecks: ["Verify whether the kit reports dGH or ppm.", "Adjust hardness only with a reviewed, gradual method."],
    confidence: input.species?.length ? "high" : "moderate",
  }
}

function interpretNitrogen(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const parameter = reading.parameter
  const value = readingValue(reading)
  if (value == null) return unknown(parameter, reading, "Enter a valid reading.")
  const basis = reading.basis || "unknown"
  if (basis === "unknown") {
    return unknown(parameter, reading, "The test basis is unknown. Check whether the kit reports the ion or nitrogen; do not convert blindly.")
  }
  let normalized = value
  let unit = "mg/L"
  if (parameter === "nitrate" && basis === "as-nitrogen") normalized = nitrateNToNitrate(value)
  if (parameter === "nitrite" && basis === "as-nitrogen") normalized = nitriteNToNitrite(value)
  if (parameter === "ammonia" && basis === "NH3") {
    return {
      parameter,
      label: LABELS.ammonia,
      entered: formatReading(value, reading.unit),
      normalizedValue: value,
      normalizedUnit: "mg/L NH3",
      status: value > 0 ? "potential-concern" : "within-profile",
      explanation: "You entered ammonia as NH3. This is not interchangeable with TAN; the result is shown without a TAN conversion.",
      nextChecks: ["Test ammonia with a kit whose basis is known.", "Check pH and temperature because they affect toxicity."],
      confidence: "limited",
    }
  }
  if (parameter === "ammonia") unit = "mg/L TAN"
  let status: ReadingStatus
  let explanation: string
  if (parameter === "nitrate") {
    status = normalized <= 20 ? "within-profile" : normalized <= 40 ? "potential-concern" : "outside-profile"
    explanation =
      normalized <= 20
        ? `Nitrate ${round(normalized, 1)} ${unit} is within a broad general screening band. Use species/system context and trend, not one universal target.`
        : normalized <= 40
          ? `Nitrate ${round(normalized, 1)} ${unit} is in a watch band. Check the trend, stocking, feeding and water-change routine.`
          : `Nitrate ${round(normalized, 1)} ${unit} is high in this general screening band. Check the trend and review maintenance before changing anything abruptly.`
  } else {
    status = normalized <= 0 ? "within-profile" : normalized < 0.25 ? "potential-concern" : "outside-profile"
    explanation =
      normalized <= 0
        ? "No detectable reading. Keep monitoring; zero does not prove the filter is mature."
        : `Detectable ${parameter} (${round(normalized, 3)} ${unit}). This is a potential water-quality concern, especially in an established stocked tank.`
    if (input.stage === "cycling" && normalized > 0) {
      explanation += " The tank is cycling, so some ammonia/nitrite can be expected, but it still requires monitoring and safe action."
    }
  }
  const nextChecks = parameter === "ammonia"
    ? ["Check ammonia and nitrite again with a known-basis kit.", "Confirm filter flow, aeration and recent changes."]
    : parameter === "nitrite"
      ? ["Check ammonia and nitrite again.", "Confirm the biofilter has not been cleaned or replaced all at once."]
      : ["Interpret nitrate against the system and stocking, not one universal target.", "Check the test kit basis and expiry."]
  return {
    parameter,
    label: LABELS[parameter],
    entered: formatReading(value, reading.unit),
    normalizedValue: round(normalized, 3),
    normalizedUnit: unit,
    status,
    explanation,
    nextChecks,
    confidence: input.stage === "unknown" ? "limited" : "moderate",
  }
}

function interpretSalinity(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const profile = PROFILES[input.system]
  const value = readingValue(reading)
  if (value == null) return unknown("salinity", reading, "Enter a valid salinity reading.")
  const unit = normalizedUnit(reading)
  const isSg = unit.includes("sg") || unit.includes("specific")
  const isPpt = unit.includes("ppt") || unit.includes("psu")
  if (!isSg && !isPpt) return unknown("salinity", reading, "Specify specific gravity or ppt/PSU; do not convert without calibration context.")
  const range = isSg ? profile.salinitySg : profile.salinityPpt
  if (!range) return unknown("salinity", reading, "No salinity band is defined for this system.")
  const status: ReadingStatus = value >= range.min && value <= range.max ? "within-profile" : "outside-profile"
  return {
    parameter: "salinity",
    label: LABELS.salinity,
    entered: formatReading(value, reading.unit),
    normalizedValue: value,
    normalizedUnit: isSg ? "SG" : "ppt",
    status,
    explanation: `${value} ${isSg ? "SG" : "ppt"} is ${status === "within-profile" ? "within" : "outside"} the ${profile.label} screening band (${range.min}-${range.max} ${isSg ? "SG" : "ppt"}). Specific gravity depends on calibration/reference temperature.`,
    nextChecks: ["Verify refractometer calibration.", "Do not raise/lower salinity rapidly."],
    confidence: "moderate",
  }
}

function interpretReefParameter(input: WaterInput, reading: WaterReading): WaterInterpretation {
  const profile = PROFILES[input.system]
  const value = readingValue(reading)
  if (value == null) return unknown(reading.parameter, reading, "Enter a valid reading.")
  const map: Partial<Record<WaterParameter, { range?: { min: number; max: number }; unit: string }>> = {
    alkalinity: { range: profile.alkalinityDkh, unit: "dKH" },
    calcium: { range: profile.calcium, unit: "mg/L" },
    magnesium: { range: profile.magnesium, unit: "mg/L" },
    phosphate: { range: profile.phosphate, unit: "mg/L" },
  }
  const entry = map[reading.parameter]
  if (!entry?.range) return unknown(reading.parameter, reading, "This parameter is not interpreted for the selected system.")
  const status: ReadingStatus = value >= entry.range.min && value <= entry.range.max ? "within-profile" : "outside-profile"
  return {
    parameter: reading.parameter,
    label: LABELS[reading.parameter],
    entered: formatReading(value, reading.unit),
    normalizedValue: value,
    normalizedUnit: entry.unit,
    status,
    explanation: `${value} ${entry.unit} is ${status === "within-profile" ? "within" : "outside"} the ${profile.label} screening band (${entry.range.min}-${entry.range.max} ${entry.unit}).`,
    nextChecks: ["Verify the test kit and calibration.", "Change reef parameters gradually; they interact."],
    confidence: "moderate",
  }
}

function unknown(parameter: WaterParameter, reading: WaterReading, reason: string): WaterInterpretation {
  return {
    parameter,
    label: LABELS[parameter],
    entered: `${reading.value} ${reading.unit}`,
    status: "unknown",
    explanation: reason,
    nextChecks: ["Check the test kit unit, basis and instructions, then repeat the reading."],
    confidence: "limited",
  }
}

export function interpretWater(input: WaterInput): WaterSummary {
  const interpretations: WaterInterpretation[] = []
  for (const reading of input.readings) {
    if (reading.parameter === "temperature") interpretations.push(interpretTemperature(input, reading))
    else if (reading.parameter === "ph") interpretations.push(interpretPh(input, reading))
    else if (reading.parameter === "gh") interpretations.push(interpretGh(input, reading))
    else if (reading.parameter === "ammonia" || reading.parameter === "nitrite" || reading.parameter === "nitrate") interpretations.push(interpretNitrogen(input, reading))
    else if (reading.parameter === "salinity") interpretations.push(interpretSalinity(input, reading))
    else interpretations.push(interpretReefParameter(input, reading))
  }

  const ammonia = input.readings.find((r) => r.parameter === "ammonia")
  const ph = input.readings.find((r) => r.parameter === "ph")
  const temp = input.readings.find((r) => r.parameter === "temperature")
  const freshwaterSystem = input.system === "freshwater-community" || input.system === "freshwater-planted"
  if (ammonia && ph && temp && freshwaterSystem) {
    const estimate = estimateUnIonizedAmmonia({
      tanMgL: ammonia.value,
      ph: ph.value,
      tempC: normalizedUnit(temp).includes("f") ? fToC(temp.value) : temp.value,
      system: "freshwater",
    })
    if (estimate.applicable && estimate.unIonizedMgL != null) {
      const target = interpretations.find((i) => i.parameter === "ammonia")
      if (target) {
        target.explanation += ` Estimated un-ionized NH3: ${round(estimate.unIonizedMgL, 4)} mg/L (freshwater approximation; pH/temperature dependent, not a toxicity verdict).`
      }
    }
  }

  const urgent = interpretations.some(
    (i) =>
      (i.parameter === "ammonia" || i.parameter === "nitrite") && i.status === "outside-profile"
  )
  const caution = interpretations.some((i) => i.status === "potential-concern" || i.status === "outside-profile")
  const unknownOnly = interpretations.length === 0 || interpretations.every((i) => i.status === "unknown")
  const urgency: WaterSummary["urgency"] = urgent ? "urgent" : caution ? "caution" : unknownOnly ? "unknown" : "routine"
  const headline = urgent
    ? "A reading may indicate an urgent water-quality issue. Check aeration, filter flow and the affected fish now."
    : caution
      ? "Some readings are outside the selected guidance. Review the cards and verify the test method before changing anything."
      : unknownOnly
        ? "Not enough valid readings to interpret. Check units and test instructions."
        : "Readings are within the selected screening bands. These readings alone cannot diagnose disease."

  return {
    urgency,
    headline,
    priorityNextSteps: urgent
      ? ["Increase surface agitation if equipment can be handled safely.", "Re-test ammonia/nitrite and confirm filter flow.", "Avoid medication, salt or pH adjusters until the cause is identified."]
      : ["Repeat any boundary/uncertain reading.", "Check the trend rather than a single value.", "Use the linked tools for safe water changes and diagnosis."],
    interpretations,
  }
}


