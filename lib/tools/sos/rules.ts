export type SosSystem = "freshwater" | "saltwater" | "brackish" | "unknown"
export type SosTankAge = "new" | "young" | "mature" | "unknown"
export type SosRecentChange = "new-fish" | "water-change" | "medication" | "filter-clean" | "power-outage" | "new-decor" | "none" | "unknown"
export type SosAffected = "one" | "several" | "all" | "unknown"
export type SosOnset = "sudden" | "gradual" | "unknown"
export type SosUrgency = "emergency" | "urgent" | "soon" | "routine"

export interface SymptomGroup {
  id: string
  label: string
  symptoms: { id: string; label: string }[]
}

export const SYMPTOM_GROUPS: SymptomGroup[] = [
  {
    id: "urgent",
    label: "Urgent signs",
    symptoms: [
      { id: "gasping", label: "Multiple fish gasping or rapid breathing at the surface" },
      { id: "multiple-distressed", label: "Multiple fish suddenly distressed or dying" },
      { id: "contamination", label: "Suspected chlorine, chemical or cleaner contamination" },
      { id: "temp-failure", label: "Severe temperature or equipment failure" },
      { id: "electrical", label: "Electrical hazard or water near live equipment" },
    ],
  },
  {
    id: "behavior",
    label: "Fish behavior",
    symptoms: [
      { id: "lethargy", label: "Lethargy or low activity" },
      { id: "hiding", label: "Hiding or staying behind decor" },
      { id: "not-eating", label: "Not eating or refusing food" },
      { id: "flashing", label: "Flashing or rubbing against decor" },
      { id: "erratic", label: "Erratic swimming" },
      { id: "clamped", label: "Clamped fins" },
    ],
  },
  {
    id: "appearance",
    label: "Fish appearance",
    symptoms: [
      { id: "spots", label: "White spots on body or fins" },
      { id: "lesions", label: "Lesions, ulcers or open wounds" },
      { id: "discoloration", label: "Discoloration or pale patches" },
      { id: "swelling", label: "Swelling or pinecone scales" },
      { id: "fin-damage", label: "Frayed, ragged or damaged fins" },
    ],
  },
  {
    id: "water",
    label: "Water",
    symptoms: [
      { id: "cloudy", label: "Cloudy or hazy water" },
      { id: "green-water", label: "Green water (pea soup)" },
      { id: "odor", label: "Foul or unusual odor" },
      { id: "surface-film", label: "Surface film" },
      { id: "parameter-swing", label: "Sudden pH or temperature change" },
    ],
  },
  {
    id: "plants",
    label: "Plants and algae",
    symptoms: [
      { id: "melting", label: "Plants melting" },
      { id: "yellowing", label: "Yellowing or pinholes in leaves" },
      { id: "algae", label: "Algae bloom" },
    ],
  },
  {
    id: "equipment",
    label: "Equipment",
    symptoms: [
      { id: "filter-stopped", label: "Filter stopped or very weak flow" },
      { id: "heater-stuck", label: "Heater stuck on/off" },
      { id: "low-flow", label: "Low flow or debris settling" },
      { id: "leak", label: "Leak or water near equipment" },
    ],
  },
]

export interface SosReadings {
  ammonia?: number | null
  nitrite?: number | null
  nitrate?: number | null
  ph?: number | null
  tempC?: number | null
  salinity?: number | null
}

export interface SosInput {
  symptoms: string[]
  system: SosSystem
  tankAge: SosTankAge
  recentChange: SosRecentChange
  affected: SosAffected
  onset: SosOnset
  readings: SosReadings
}

export interface SourceRef {
  label: string
  url: string
}

export interface SosRule {
  id: string
  symptomIds: string[]
  systemTypes?: SosSystem[]
  tankAges?: SosTankAge[]
  recentChanges?: SosRecentChange[]
  affected?: SosAffected[]
  onsets?: SosOnset[]
  parameter?: (readings: SosReadings) => boolean
  problemKeywords: string[]
  title: string
  confidence: "strong" | "possible" | "limited"
  urgency: SosUrgency
  whyMatched: string[]
  nextChecks: string[]
  safeImmediateActions: string[]
  doNotDo: string[]
  sourceRefs: SourceRef[]
}

const MERCK_FISH = {
  label: "Merck Veterinary Manual — management of aquarium fish",
  url: "https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish",
}
const MERCK_ENV = {
  label: "Merck Veterinary Manual — environmental diseases",
  url: "https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems",
}
const UF_AMMONIA = {
  label: "UF/IFAS — ammonia in aquatic systems",
  url: "https://ask.ifas.ufl.edu/publication/fa031",
}

export const SOS_RULES: SosRule[] = [
  {
    id: "urgent-oxygen",
    symptomIds: ["gasping", "surface-film", "multiple-distressed"],
    problemKeywords: ["oxygen", "gasping", "breathing", "surface"],
    title: "Low oxygen / weak surface exchange",
    confidence: "possible",
    urgency: "emergency",
    whyMatched: ["Surface gasping or multiple fish in distress can indicate low dissolved oxygen."],
    nextChecks: ["Confirm filter return and aeration are running.", "Check temperature and recent power/filter changes."],
    safeImmediateActions: ["Increase surface agitation if it is safe to do so.", "Check that the filter/return is operating.", "Test ammonia and nitrite promptly."],
    doNotDo: ["Do not add medication or chemicals before checking oxygen and water quality.", "Do not assume surface breathing is normal for every species."],
    sourceRefs: [MERCK_ENV, UF_AMMONIA],
  },
  {
    id: "urgent-ammonia",
    symptomIds: ["gasping", "lethargy", "multiple-distressed", "not-eating"],
    problemKeywords: ["ammonia", "new tank", "cycling"],
    parameter: (r) => (r.ammonia ?? 0) > 0.25,
    title: "Possible ammonia spike",
    confidence: "strong",
    urgency: "urgent",
    whyMatched: ["Symptoms plus a detectable ammonia reading fit an ammonia spike."],
    nextChecks: ["Re-test ammonia with a known-basis kit.", "Check pH and temperature (they affect toxicity)."],
    safeImmediateActions: ["Increase aeration.", "Stop feeding until ammonia is understood.", "Use a safe water-change protocol with dechlorinated, temperature-matched water."],
    doNotDo: ["Do not add medication blindly.", "Do not clean or replace all biofilter media at once."],
    sourceRefs: [UF_AMMONIA, MERCK_ENV],
  },
  {
    id: "urgent-nitrite",
    symptomIds: ["gasping", "lethargy", "multiple-distressed"],
    problemKeywords: ["nitrite", "new tank", "cycling"],
    parameter: (r) => (r.nitrite ?? 0) > 0.25,
    title: "Possible nitrite spike",
    confidence: "strong",
    urgency: "urgent",
    whyMatched: ["Symptoms plus a detectable nitrite reading fit a nitrite spike."],
    nextChecks: ["Re-test nitrite and ammonia.", "Review recent filter cleaning or new-tank stage."],
    safeImmediateActions: ["Increase aeration.", "Stop feeding temporarily.", "Follow a safe water-change plan and protect the biofilter."],
    doNotDo: ["Do not replace all filter media.", "Do not add salt as a universal cure without species-specific advice."],
    sourceRefs: [UF_AMMONIA, MERCK_ENV],
  },
  {
    id: "emergency-contamination",
    symptomIds: ["contamination", "multiple-distressed"],
    problemKeywords: ["chlorine", "contamination", "chemical", "toxin"],
    title: "Suspected chemical or chlorine contamination",
    confidence: "possible",
    urgency: "emergency",
    whyMatched: ["Suspected contamination with sudden distress is an emergency pattern."],
    nextChecks: ["Identify the product/contaminant and when it entered.", "Check whether conditioner was used and equipment is running."],
    safeImmediateActions: ["Stop adding food/products.", "Protect yourself and unplug equipment before handling water.", "Use a vetted emergency protocol; contact a qualified fish-health professional."],
    doNotDo: ["Do not add multiple remedies at once.", "Do not taste or handle unknown chemicals without protection."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "emergency-temperature",
    symptomIds: ["temp-failure", "parameter-swing", "multiple-distressed"],
    problemKeywords: ["temperature", "heater", "equipment"],
    parameter: (r) => r.tempC != null && (r.tempC < 18 || r.tempC > 32),
    title: "Severe temperature problem",
    confidence: "strong",
    urgency: "emergency",
    whyMatched: ["A severe temperature reading or heater failure can rapidly distress fish."],
    nextChecks: ["Check the heater and thermometer.", "Confirm the actual water temperature with a second thermometer."],
    safeImmediateActions: ["Restore stable temperature gradually.", "Increase aeration if fish are gasping.", "Unplug faulty electrical equipment before handling it."],
    doNotDo: ["Do not move fish through a large sudden temperature change.", "Do not touch wet/live electrical equipment."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "emergency-electrical",
    symptomIds: ["electrical", "leak"],
    problemKeywords: ["electrical", "leak", "equipment"],
    title: "Electrical or leak hazard",
    confidence: "strong",
    urgency: "emergency",
    whyMatched: ["Water near live equipment is an immediate safety hazard."],
    nextChecks: ["Keep people away from the water.", "Identify the circuit and equipment."],
    safeImmediateActions: ["Switch off power at the breaker if safe.", "Unplug only with dry hands and safe access; otherwise call an electrician."],
    doNotDo: ["Do not touch wet plugs, cords or water near live equipment.", "Do not re-energize until the leak/fault is fixed."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "possible-ich",
    symptomIds: ["spots"],
    problemKeywords: ["ich", "white spot", "parasite"],
    title: "White spots — possible ich/parasite",
    confidence: "possible",
    urgency: "soon",
    whyMatched: ["White spots can match whitespot/ich, but a photo-free symptom list cannot confirm it."],
    nextChecks: ["Observe whether spots spread or change.", "Check recent new fish and quarantine history."],
    safeImmediateActions: ["Quarantine new/sick fish if you can do so safely.", "Check water quality and temperature stability."],
    doNotDo: ["Do not choose a medication without confirming the disease and species sensitivity.", "Do not raise temperature blindly for every species."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "possible-flashing",
    symptomIds: ["flashing", "erratic", "clamped"],
    problemKeywords: ["parasite", "flashing", "gill", "water quality"],
    title: "Irritation — water quality or external parasite",
    confidence: "possible",
    urgency: "soon",
    whyMatched: ["Flashing/rubbing and clamped fins can reflect irritation from water quality or parasites."],
    nextChecks: ["Test ammonia, nitrite, pH and temperature.", "Look for spots, gill movement and recent new fish."],
    safeImmediateActions: ["Correct any water-quality problem first.", "Improve aeration and observe feeding/behavior."],
    doNotDo: ["Do not treat with multiple medications at once.", "Do not ignore an ammonia/nitrite reading."],
    sourceRefs: [MERCK_ENV, UF_AMMONIA],
  },
  {
    id: "possible-fin-damage",
    symptomIds: ["fin-damage", "lesions", "discoloration"],
    problemKeywords: ["fin rot", "fin damage", "bacterial", "aggression"],
    title: "Fin damage or skin lesion",
    confidence: "possible",
    urgency: "soon",
    whyMatched: ["Fin damage can follow aggression, water quality or infection; the cause is not determined by appearance alone."],
    nextChecks: ["Check water quality and tank mates.", "Look for spreading redness, white edges or behavioral decline."],
    safeImmediateActions: ["Remove obvious aggression or overcrowding stressors.", "Keep water clean and monitor."],
    doNotDo: ["Do not add antibiotics blindly.", "Do not assume fin damage is only aggression."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "possible-dropsy",
    symptomIds: ["swelling", "lethargy", "not-eating"],
    problemKeywords: ["dropsy", "bloat", "swelling"],
    title: "Swelling / possible fluid imbalance",
    confidence: "limited",
    urgency: "urgent",
    whyMatched: ["Swelling with lethargy can have several causes; it is not a single disease diagnosis."],
    nextChecks: ["Check water quality and feeding.", "Look for pinecone scales, appetite and breathing changes."],
    safeImmediateActions: ["Isolate if needed and seek qualified fish-health advice for persistent swelling.", "Keep water clean and stable."],
    doNotDo: ["Do not use unverified remedies or medication without a diagnosis.", "Do not feed heavily."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "new-tank-cycle",
    symptomIds: ["gasping", "lethargy", "cloudy"],
    problemKeywords: ["new tank", "cycling", "ammonia", "nitrite"],
    tankAges: ["new", "young"],
    parameter: (r) => (r.ammonia ?? 0) > 0 || (r.nitrite ?? 0) > 0,
    title: "New-tank cycling stress",
    confidence: "possible",
    urgency: "urgent",
    whyMatched: ["Symptoms in a new tank with detectable ammonia/nitrite fit cycling stress."],
    nextChecks: ["Test ammonia and nitrite daily during cycling.", "Confirm the filter is running and seeded."],
    safeImmediateActions: ["Reduce/stop feeding.", "Increase aeration.", "Use a safe water-change plan for the stage."],
    doNotDo: ["Do not add more fish.", "Do not replace all filter media."],
    sourceRefs: [UF_AMMONIA, MERCK_ENV],
  },
  {
    id: "water-change-reaction",
    symptomIds: ["gasping", "lethargy", "parameter-swing", "multiple-distressed"],
    problemKeywords: ["water change", "chlorine", "temperature"],
    recentChanges: ["water-change"],
    title: "Reaction after a water change",
    confidence: "possible",
    urgency: "urgent",
    whyMatched: ["Symptoms started after a water change; chlorine, temperature or pH shock are key checks."],
    nextChecks: ["Confirm conditioner dose and water temperature.", "Check pH and temperature before/after."],
    safeImmediateActions: ["Stop further water changes until the cause is identified.", "Increase aeration.", "Use dechlorinated, temperature-matched water next time."],
    doNotDo: ["Do not add more untreated tap water.", "Do not add random chemicals to neutralize an unknown problem."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "filter-failure",
    symptomIds: ["filter-stopped", "low-flow", "cloudy"],
    problemKeywords: ["filter", "flow", "equipment"],
    title: "Filter/flow failure",
    confidence: "strong",
    urgency: "urgent",
    whyMatched: ["A stopped or weak filter reduces aeration and biofiltration."],
    nextChecks: ["Check the intake, impeller, tubing and power.", "Confirm the return is moving water."],
    safeImmediateActions: ["Restore flow safely; unplug before maintenance.", "Increase aeration while the filter is down."],
    doNotDo: ["Do not clean all biological media at once.", "Do not leave fish without aeration."],
    sourceRefs: [UF_AMMONIA],
  },
  {
    id: "heater-failure",
    symptomIds: ["heater-stuck", "parameter-swing"],
    problemKeywords: ["heater", "temperature", "equipment"],
    title: "Heater malfunction",
    confidence: "strong",
    urgency: "urgent",
    whyMatched: ["A stuck heater can rapidly change temperature."],
    nextChecks: ["Check the thermometer and controller.", "Confirm the heater is unplugged before touching it."],
    safeImmediateActions: ["Unplug the faulty heater.", "Restore stable temperature gradually."],
    doNotDo: ["Do not handle wet/live electrical equipment.", "Do not change temperature abruptly."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "bacterial-bloom",
    symptomIds: ["cloudy"],
    problemKeywords: ["cloudy", "bacterial bloom"],
    tankAges: ["new", "young"],
    title: "Bacterial bloom / cloudiness",
    confidence: "possible",
    urgency: "routine",
    whyMatched: ["Cloudy water in a young tank often reflects a bacterial bloom."],
    nextChecks: ["Test ammonia/nitrite.", "Check feeding and filter flow."],
    safeImmediateActions: ["Reduce feeding.", "Maintain flow and aeration."],
    doNotDo: ["Do not use a chemical clarifier before checking water quality.", "Do not clean the biofilter aggressively."],
    sourceRefs: [UF_AMMONIA],
  },
  {
    id: "green-water",
    symptomIds: ["green-water", "algae"],
    problemKeywords: ["green water", "algae", "nutrient", "light"],
    title: "Algae / green water",
    confidence: "possible",
    urgency: "routine",
    whyMatched: ["Green water or algae growth usually reflects light and nutrient balance."],
    nextChecks: ["Check light hours, feeding and nitrate.", "Check flow and plant health."],
    safeImmediateActions: ["Reduce light duration and feeding.", "Increase appropriate flow/plant competition."],
    doNotDo: ["Do not use algaecides without checking livestock safety.", "Do not make large sudden changes."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "plant-melting",
    symptomIds: ["melting", "yellowing"],
    problemKeywords: ["plant", "nutrient", "light", "melting"],
    title: "Plant decline",
    confidence: "possible",
    urgency: "routine",
    whyMatched: ["Melting/yellowing can reflect acclimation, light, CO2 or nutrients."],
    nextChecks: ["Check light and fertilizer routine.", "Check temperature and flow."],
    safeImmediateActions: ["Remove dead tissue.", "Adjust one factor at a time."],
    doNotDo: ["Do not dose multiple fertilizers blindly.", "Do not change light and CO2 simultaneously."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "salinity-marine",
    symptomIds: ["lethargy", "gasping", "not-eating"],
    systemTypes: ["saltwater", "brackish"],
    problemKeywords: ["salinity", "marine", "osmotic"],
    parameter: (r) => r.salinity != null && r.salinity > 0 && (r.salinity < 1.015 || r.salinity > 1.03),
    title: "Possible salinity problem",
    confidence: "possible",
    urgency: "urgent",
    whyMatched: ["Marine symptoms with an out-of-band salinity reading require a salinity check."],
    nextChecks: ["Verify refractometer calibration and unit.", "Confirm the top-off/salt mix."],
    safeImmediateActions: ["Correct salinity gradually with calibrated water.", "Maintain aeration."],
    doNotDo: ["Do not make a large sudden salinity change.", "Do not trust an uncalibrated refractometer."],
    sourceRefs: [MERCK_ENV],
  },
  {
    id: "generic-oxygen",
    symptomIds: ["gasping", "surface-film", "odor"],
    problemKeywords: ["oxygen", "surface", "water quality"],
    title: "Low oxygen / surface film",
    confidence: "possible",
    urgency: "urgent",
    whyMatched: ["Gasping or surface film can reduce gas exchange."],
    nextChecks: ["Check filter return and aeration.", "Test ammonia/nitrite."],
    safeImmediateActions: ["Increase surface agitation.", "Remove surface film safely if present."],
    doNotDo: ["Do not ignore multiple fish gasping.", "Do not add medication before checking oxygen."],
    sourceRefs: [MERCK_ENV, UF_AMMONIA],
  },
  {
    id: "stress-hiding",
    symptomIds: ["hiding", "not-eating", "lethargy"],
    problemKeywords: ["stress", "hiding", "appetite"],
    title: "Stress / environmental adjustment",
    confidence: "limited",
    urgency: "soon",
    whyMatched: ["Hiding and appetite loss are non-specific and can reflect stress or water quality."],
    nextChecks: ["Check water quality, temperature and tank mates.", "Review recent changes."],
    safeImmediateActions: ["Reduce disturbance and feeding pressure.", "Confirm the fish is not being bullied."],
    doNotDo: ["Do not force feeding.", "Do not add medication without a diagnosis."],
    sourceRefs: [MERCK_ENV],
  },
]
