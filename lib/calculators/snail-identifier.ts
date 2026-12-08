export type SnailAppearance =
  | "small-pointed"
  | "flat-spiral"
  | "long-cone"
  | "large-round"
  | "patterned-nerite"
  | "assassin-cone"

export interface SnailResult {
  name: string
  status: "beneficial" | "pest" | "mixed"
  summary: string
  whatToDo: string[]
  caution?: string
  links: { href: string; label: string }[]
}

export const SNAIL_OPTIONS: { value: SnailAppearance; label: string; hint: string }[] = [
  {
    value: "small-pointed",
    label: "Tiny pointed spiral",
    hint: "Small, fast, often on glass or plants; shell tapers to a point",
  },
  {
    value: "flat-spiral",
    label: "Flat spiral / ramshorn",
    hint: "Coiled flat like a ram's horn, often red or brown",
  },
  {
    value: "long-cone",
    label: "Long cone in the substrate",
    hint: "Long, narrow spiral shell; often buried in sand or gravel",
  },
  {
    value: "large-round",
    label: "Large round shell",
    hint: "Apple/mystery snail size; round body whorl, often 3–5 cm",
  },
  {
    value: "patterned-nerite",
    label: "Patterned nerite",
    hint: "Round shell with stripes or spots; often on glass and hardscape",
  },
  {
    value: "assassin-cone",
    label: "Pointed assassin-like cone",
    hint: "Elongated cone, often near other snails; may be a predator",
  },
]

const RESULTS: Record<SnailAppearance, SnailResult> = {
  "small-pointed": {
    name: "Bladder or pond snail",
    status: "mixed",
    summary:
      "Small pointed snails are usually bladder snails (Physella) or pond snails (Lymnaea). They are harmless detritivores but can multiply quickly when food is abundant.",
    whatToDo: [
      "Reduce uneaten food and decaying plant matter",
      "Remove visible adults by hand or trap",
      "Avoid overfeeding; population usually follows food supply",
      "Keep a few if you want a cleanup crew, but monitor numbers",
    ],
    caution: "They can clog filter intakes; keep an eye on equipment.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/tools/aquarium-water-test-interpreter", label: "Check water quality" },
    ],
  },
  "flat-spiral": {
    name: "Ramshorn snail",
    status: "mixed",
    summary:
      "Flat-coiled ramshorn snails are algae and detritus grazers. They are useful cleanup crew but can breed quickly when food is plentiful.",
    whatToDo: [
      "Control feeding and remove excess organic matter",
      "Hand-pick or trap if numbers become excessive",
      "Keep them if you want glass/plant cleaning",
      "Check that copper-based medications are not used",
    ],
    caution: "Some ramshorn species can reach a noticeable size; confirm the species.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/tools/algae-identifier", label: "Algae identifier" },
    ],
  },
  "long-cone": {
    name: "Malaysian trumpet snail",
    status: "beneficial",
    summary:
      "Long cone-shaped snails that burrow in the substrate are usually Malaysian trumpet snails. They aerate the substrate and eat detritus, but can become numerous.",
    whatToDo: [
      "Avoid overfeeding and deep organic buildup",
      "Do not crush them in the tank; remove if needed",
      "Keep them if you want substrate turnover",
      "Monitor population after changing feeding",
    ],
    caution: "They can scratch delicate roots and become a nuisance in overfed tanks.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/posts/aquarium-fish-food-types-and-how-to-use-them", label: "Feeding guide" },
    ],
  },
  "large-round": {
    name: "Apple / mystery snail",
    status: "beneficial",
    summary:
      "A large round snail is likely an apple or mystery snail. They graze algae and detritus and are interesting display animals, but produce a noticeable bioload.",
    whatToDo: [
      "Provide enough calcium for shell health",
      "Keep the lid secure; they can climb out",
      "Avoid copper-based medications",
      "Account for their waste in the stocking plan",
    ],
    caution: "They can eat soft plants if other food is scarce.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/tools/stocking-planner", label: "Stocking planner" },
    ],
  },
  "patterned-nerite": {
    name: "Nerite snail",
    status: "beneficial",
    summary:
      "Patterned round snails on glass and hardscape are often nerites. They are excellent algae grazers and do not usually breed in freshwater.",
    whatToDo: [
      "Provide biofilm/algae and stable water parameters",
      "Keep a secure lid; they can climb out",
      "Do not use copper-based medications",
      "Expect small white egg capsules that do not hatch in freshwater",
    ],
    caution: "Some nerites need brackish water for larval development; eggs are usually harmless.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/tools/algae-identifier", label: "Algae identifier" },
    ],
  },
  "assassin-cone": {
    name: "Assassin snail",
    status: "beneficial",
    summary:
      "An elongated cone-shaped snail that preys on other snails is likely an assassin snail (Clea). It can control pest snail numbers but will also eat beneficial snails.",
    whatToDo: [
      "Decide whether you want snail population control",
      "Do not add it to a tank with prized ornamental snails",
      "Provide stable water and avoid overfeeding",
      "Monitor the prey population after adding it",
    ],
    caution: "It is a predator, not a general cleanup crew.",
    links: [
      { href: "/invertebrates", label: "Invertebrate database" },
      { href: "/tools/stocking-planner", label: "Stocking planner" },
    ],
  },
}

export function identifySnail(appearance: SnailAppearance | null): SnailResult | null {
  if (!appearance) return null
  return RESULTS[appearance] ?? null
}
