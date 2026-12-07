export type AlgaeAppearance =
  | "black-tufts"
  | "green-dots"
  | "brown-dust"
  | "green-strands"
  | "staghorn"
  | "slimy-film"
  | "green-water"
  | "brown-snot"

export type AlgaeTankAge = "new" | "established" | "reef"

export interface AlgaeIdentifierInput {
  appearance: AlgaeAppearance | null
  tankAge: AlgaeTankAge
}

export interface AlgaeIdentification {
  name: string
  summary: string
  causes: string[]
  firstSteps: string[]
  caution?: string
  article?: { href: string; label: string }
  problem?: { href: string; label: string }
}

const RESULTS: Record<AlgaeAppearance, AlgaeIdentification> = {
  "black-tufts": {
    name: "Black beard algae (BBA)",
    summary:
      "Dark grey-black tufts or a brush-like fringe on plant edges, hardscape and filter outlets. It is a red alga, not a true plant, and it exploits unstable CO₂ or organic accumulation.",
    causes: [
      "Unstable or low CO₂ in a planted tank",
      "Accumulated organic matter and detritus",
      "Weak circulation around affected areas",
      "Recent changes to light, fertiliser or filter cleaning",
    ],
    firstSteps: [
      "Remove affected leaves and siphon debris",
      "Clean the filter and restore steady circulation",
      "Stabilise CO₂ and avoid large light increases",
      "Spot-treat only after the cause is addressed",
    ],
    caution:
      "Do not rely on algae eaters alone. Many fish and shrimp do not eat mature BBA, and adding livestock increases bioload.",
    article: {
      href: "/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it",
      label: "Black beard algae: causes and removal",
    },
    problem: { href: "/problems/black-beard-algae", label: "BBA problem guide" },
  },
  "green-dots": {
    name: "Green spot algae (GSA)",
    summary:
      "Hard, raised green dots on slow-growing leaves and glass. It is usually a sign that phosphate or CO₂ is limiting growth while light is still strong.",
    causes: [
      "Low or unstable phosphate",
      "Low CO₂ relative to light",
      "Slow plant growth and old leaves",
      "Light intensity too high for the nutrient supply",
    ],
    firstSteps: [
      "Scrape glass and remove heavily spotted old leaves",
      "Check phosphate and CO₂ stability",
      "Reduce light intensity or duration slightly",
      "Keep up regular water changes and fertiliser dosing",
    ],
    article: {
      href: "/posts/green-spot-algae-causes-and-how-to-get-rid-of-it",
      label: "Green spot algae: causes and removal",
    },
  },
  "brown-dust": {
    name: "Brown diatom algae",
    summary:
      "A dusty brown film on glass, substrate and plant leaves, most common in new tanks and after a substrate or filter change. It usually fades as the tank matures.",
    causes: [
      "New tank or recently disturbed substrate",
      "Silicate in source water",
      "Low light or an immature biofilm",
      "Overfeeding in a young setup",
    ],
    firstSteps: [
      "Wipe surfaces and siphon the substrate",
      "Keep feeding controlled and water changes regular",
      "Wait for the tank to mature rather than adding chemicals",
      "Check source water if it keeps returning",
    ],
    caution: "Avoid adding algae-eating fish to a brand-new tank just for diatoms — the tank is still cycling.",
    article: {
      href: "/posts/brown-diatoms-in-a-new-aquarium",
      label: "Brown diatoms in a new aquarium",
    },
    problem: { href: "/problems/brown-diatom-algae", label: "Brown diatom problem guide" },
  },
  "green-strands": {
    name: "Hair / thread algae",
    summary:
      "Long green strands that tangle around plant stems and filter intakes. It often appears in young, brightly lit tanks with unstable nutrients.",
    causes: [
      "Excess light or a long photoperiod",
      "Nutrient imbalance, especially in a new tank",
      "Low CO₂ or poor circulation",
      "Organic debris trapped in plants",
    ],
    firstSteps: [
      "Twirl out strands with a toothbrush or tweezers",
      "Shorten the photoperiod and reduce intensity",
      "Improve flow and remove debris",
      "Stabilise fertiliser and CO₂ before adding livestock",
    ],
    article: {
      href: "/posts/aquarium-algae-types-causes-identification",
      label: "Aquarium algae identification guide",
    },
    problem: { href: "/problems/hair-algae", label: "Hair algae problem guide" },
  },
  staghorn: {
    name: "Staghorn algae",
    summary:
      "Grey-green branching tufts shaped like antlers, usually on plant tips, filter outlets and hardscape. It tends to follow disturbed bacteria or organic buildup.",
    causes: [
      "Organic accumulation and detritus",
      "Low or unstable CO₂",
      "Filter cleaning that disturbed the biofilm",
      "Poor circulation to affected areas",
    ],
    firstSteps: [
      "Remove affected leaves and clean equipment",
      "Siphon debris and improve flow",
      "Stabilise CO₂ and avoid overfeeding",
      "Spot-treat persistent patches after the cause is fixed",
    ],
    article: {
      href: "/posts/aquarium-algae-types-causes-identification",
      label: "Aquarium algae identification guide",
    },
    problem: { href: "/problems/staghorn-algae", label: "Staghorn algae problem guide" },
  },
  "slimy-film": {
    name: "Cyanobacteria (blue-green slime)",
    summary:
      "A slimy dark green, blue-green or maroon film that spreads over substrate and plants, sometimes with a bad smell. It is a bacterium, not an alga.",
    causes: [
      "Low oxygen or poor circulation",
      "High organic load and overfeeding",
      "Low nitrate relative to phosphate",
      "Stagnant areas and trapped debris",
    ],
    firstSteps: [
      "Increase surface agitation and remove the film manually",
      "Siphon debris and reduce feeding",
      "Check nitrate and phosphate balance",
      "Improve flow into dead spots",
    ],
    caution:
      "Cyanobacteria can release toxins. Do not let livestock graze on a heavy bloom; remove it and improve oxygen first.",
    article: {
      href: "/posts/aquarium-algae-types-causes-identification",
      label: "Aquarium algae identification guide",
    },
    problem: { href: "/problems/cyanobacteria", label: "Cyanobacteria problem guide" },
  },
  "green-water": {
    name: "Green water",
    summary:
      "Free-floating green algae turns the water opaque and green. It is a planktonic bloom, not a film on surfaces.",
    causes: [
      "Excess light and nutrients in the water column",
      "Overfeeding or a nutrient spike",
      "New tank instability",
      "Direct sunlight on the tank",
    ],
    firstSteps: [
      "Reduce light and feeding",
      "Do a large water change and clean the filter",
      "Add fast-growing plants to compete for nutrients",
      "Use a UV steriliser only if the bloom persists after the cause is fixed",
    ],
    article: {
      href: "/posts/aquarium-algae-types-causes-identification",
      label: "Aquarium algae identification guide",
    },
    problem: { href: "/problems/green-water", label: "Green water problem guide" },
  },
  "brown-snot": {
    name: "Dinoflagellates",
    summary:
      "Stringy brown or rust-coloured snot with bubbles, usually in reef tanks. It is a dinoflagellate bloom, not a macroalgae.",
    causes: [
      "Low nutrients combined with unstable chemistry",
      "Excess dissolved organics",
      "Recent tank changes or disturbed sandbed",
      "Weak flow and detritus accumulation",
    ],
    firstSteps: [
      "Confirm the identification before treating",
      "Improve flow and remove manual growth",
      "Stabilise salinity, alkalinity and nutrients",
      "Avoid drastic nutrient stripping without a test kit",
    ],
    caution:
      "Dinoflagellate treatments can crash a reef if the underlying nutrient balance is not understood. Test first.",
    article: {
      href: "/posts/aquarium-algae-types-causes-identification",
      label: "Aquarium algae identification guide",
    },
    problem: { href: "/problems/dinoflagellates", label: "Dinoflagellate problem guide" },
  },
}

const NEW_TANK_NOTE: Partial<Record<AlgaeAppearance, string>> = {
  "brown-dust":
    "This is especially common in tanks under 8 weeks old. Keep maintenance steady and avoid livestock additions until the cycle is stable.",
  "green-strands":
    "In a new tank, light and nutrient swings are the usual trigger. Reduce light first, then review fertiliser and CO₂.",
  "green-water":
    "New tanks are prone to green water after overfeeding or a nutrient spike. Fix light, feeding and water changes before using UV.",
}

/**
 * Identify the most likely algae/bacteria from a visual description. This is a
 * triage aid, not a laboratory identification: the result always links to a
 * full guide and asks the reader to confirm the cause with tests.
 */
export function identifyAlgae(input: AlgaeIdentifierInput): AlgaeIdentification | null {
  if (!input.appearance) return null
  const base = RESULTS[input.appearance]

  if (input.tankAge === "new" && NEW_TANK_NOTE[input.appearance]) {
    return {
      ...base,
      summary: `${base.summary} ${NEW_TANK_NOTE[input.appearance]}`,
    }
  }

  if (input.tankAge === "reef" && input.appearance === "brown-snot") {
    return {
      ...base,
      summary: `${base.summary} Reef systems need a full nutrient and flow review before any treatment.`,
    }
  }

  return base
}

export const ALGAE_OPTIONS: { value: AlgaeAppearance; label: string; hint: string }[] = [
  { value: "black-tufts", label: "Black or grey tufts", hint: "Brush-like fringes on leaves, wood or filter outlets" },
  { value: "green-dots", label: "Hard green dots", hint: "Raised spots on glass or slow-growing leaves" },
  { value: "brown-dust", label: "Brown dust", hint: "Wipes off easily; common in new tanks" },
  { value: "green-strands", label: "Long green strands", hint: "Hair-like threads tangled in plants" },
  { value: "staghorn", label: "Branching antlers", hint: "Grey-green tufts on plant tips or equipment" },
  { value: "slimy-film", label: "Slimy dark film", hint: "Blue-green or maroon film with a bad smell" },
  { value: "green-water", label: "Green water", hint: "The water itself is opaque green" },
  { value: "brown-snot", label: "Brown stringy snot", hint: "Bubbles and rust-coloured strings, usually reef" },
]
