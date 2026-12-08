export interface RelatedResource {
  href: string
  label: string
  section: "database" | "tool" | "learn"
}

const CATEGORY_RULES: { keywords: string[]; resources: RelatedResource[] }[] = [
  {
    keywords: ["fish", "stock", "community", "guppy", "tetra", "betta", "shrimp", "snail"],
    resources: [
      { href: "/species", label: "Species database", section: "database" },
      { href: "/tools/stocking", label: "Stocking calculator", section: "tool" },
    ],
  },
  {
    keywords: ["plant", "aquascap", "moss", "fertiliz", "dosing"],
    resources: [
      { href: "/plants", label: "Plant database", section: "database" },
      { href: "/tools/lighting", label: "Lighting calculator", section: "tool" },
      { href: "/tools/co2", label: "CO₂ calculator", section: "tool" },
    ],
  },
  {
    keywords: ["coral", "reef", "saltwater", "marine"],
    resources: [
      { href: "/corals", label: "Coral database", section: "database" },
      { href: "/tools/compatibility-checker", label: "Compatibility checker", section: "tool" },
      { href: "/tools/salt-mixing", label: "Salt mixing calculator", section: "tool" },
    ],
  },
  {
    keywords: ["water", "cycl", "ammonia", "nitrate", "nitrite", "chemistry", "param"],
    resources: [
      { href: "/tools/aquarium-volume", label: "Volume calculator", section: "tool" },
      { href: "/tools/water-change", label: "Water change calculator", section: "tool" },
      { href: "/learn", label: "Learn", section: "learn" },
    ],
  },
  {
    keywords: ["alga", "green", "diatom", "brown", "hair"],
    resources: [
      { href: "/tools/algae-identifier", label: "Algae identifier", section: "tool" },
      { href: "/problems/diagnose", label: "Problem diagnostic", section: "tool" },
      { href: "/problems", label: "Problem guides", section: "learn" },
    ],
  },
  {
    keywords: ["beginner", "setup", "first", "starter", "cycling", "new tank"],
    resources: [
      { href: "/setup-planner", label: "Setup planner", section: "tool" },
      { href: "/tools/aquarium-calculator", label: "Aquarium calculator", section: "tool" },
      { href: "/learn", label: "Learn", section: "learn" },
    ],
  },
  {
    keywords: ["equipment", "filter", "pump", "heater", "lighting", "led"],
    resources: [
      { href: "/tools/filter-finder", label: "Filter finder", section: "tool" },
      { href: "/equipment", label: "Equipment database", section: "database" },
      { href: "/tools/pump-flow", label: "Filter flow calculator", section: "tool" },
      { href: "/tools/lighting", label: "Lighting calculator", section: "tool" },
    ],
  },
  {
    keywords: ["disease", "health", "sick", "disease", "quarantine"],
    resources: [
      { href: "/problems/diagnose", label: "Problem diagnostic", section: "tool" },
      { href: "/problems", label: "Problem guides", section: "learn" },
    ],
  },
]

const DEFAULT_RESOURCES: RelatedResource[] = [
  { href: "/posts", label: "All articles", section: "learn" },
  { href: "/learn", label: "Learn", section: "learn" },
  { href: "/tools", label: "All tools", section: "tool" },
]

export function resourcesForCategory(slug: string, title: string): RelatedResource[] {
  const haystack = `${slug} ${title}`.toLowerCase()
  const matched = CATEGORY_RULES.find((rule) => rule.keywords.some((k) => haystack.includes(k)))
  if (!matched) return DEFAULT_RESOURCES
  const seen = new Set<string>()
  return [...matched.resources, ...DEFAULT_RESOURCES]
    .filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true)))
    .slice(0, 4)
}

export const TOOL_LEARN_LINKS: Record<string, { href: string; label: string }[]> = {
  "/tools/aquarium-calculator": [
    { href: "/learn/beginner-s-first-freshwater-aquarium", label: "Beginner aquarium guide" },
    { href: "/setup-planner", label: "Setup planner" },
  ],
  "/tools/aquarium-volume": [
    { href: "/posts/setting-up-a-40cm-aquarium-for-beginners-step-by-step", label: "Setting up your first aquarium" },
  ],
  "/tools/stocking": [
    { href: "/species", label: "Species database" },
    { href: "/posts/the-easiest-aquarium-fish-for-beginners", label: "Easiest fish for beginners" },
  ],
  "/tools/water-change": [
    { href: "/posts/how-often-should-you-change-aquarium-water", label: "How often to change water" },
    { href: "/posts/how-to-change-aquarium-water-without-stressing-fish", label: "Water changes without stress" },
  ],
  "/tools/co2": [
    { href: "/plants", label: "Plant database" },
    { href: "/learn/planted-tank-essentials", label: "Planted tank essentials" },
  ],
  "/tools/lighting": [
    { href: "/plants", label: "Plant database" },
    { href: "/learn/planted-tank-essentials", label: "Planted tank essentials" },
  ],
  "/tools/pump-flow": [
    { href: "/equipment", label: "Equipment database" },
  ],
  "/tools/salt-mixing": [
    { href: "/corals", label: "Coral database" },
    { href: "/learn/marine-and-reef-fundamentals", label: "Marine & reef fundamentals" },
  ],
  "/tools/dosing": [
    { href: "/plants", label: "Plant database" },
  ],
  "/tools/reef-dosing": [
    { href: "/corals", label: "Coral database" },
    { href: "/learn/marine-and-reef-fundamentals", label: "Marine & reef fundamentals" },
  ],
  "/tools/compatibility-checker": [
    { href: "/species", label: "Species database" },
    { href: "/corals", label: "Coral database" },
  ],
  "/tools/filter-finder": [
    { href: "/posts/different-types-of-aquarium-filters-pros-and-cons", label: "Filter types compared" },
    { href: "/equipment", label: "Equipment database" },
    { href: "/posts/first-aquarium-equipment-checklist", label: "First equipment checklist" },
  ],
  "/tools/stocking-planner": [
    { href: "/species", label: "Fish database" },
    { href: "/posts/the-nitrogen-cycle-explained-simply", label: "Nitrogen cycle" },
    { href: "/problems/high-ammonia", label: "High ammonia" },
  ],
  "/tools/plant-finder": [
    { href: "/plants", label: "Plant database" },
    { href: "/posts/low-tech-aquarium", label: "Low-tech aquarium" },
    { href: "/learn/planted-tank-essentials", label: "Planted tank essentials" },
  ],
  "/tools/heater-calculator": [
    { href: "/equipment", label: "Equipment database" },
    { href: "/posts/first-aquarium-equipment-checklist", label: "First equipment checklist" },
    { href: "/problems/temperature-shock", label: "Temperature shock" },
  ],
  "/tools/snail-identifier": [
    { href: "/invertebrates", label: "Invertebrate database" },
    { href: "/problems/planaria-infestation", label: "Planaria & pests" },
    { href: "/posts/aquarium-fish-food-types-and-how-to-use-them", label: "Feeding guide" },
  ],
  "/tools/maintenance-schedule": [
    { href: "/posts/how-often-should-you-change-aquarium-water", label: "Water-change frequency" },
    { href: "/posts/first-aquarium-equipment-checklist", label: "Equipment checklist" },
    { href: "/problems/high-nitrate", label: "High nitrate" },
  ],
  "/tools/test-strip-decoder": [
    { href: "/posts/ph-gh-kh-tds-and-ammonia-explained-simply", label: "Water parameters explained" },
    { href: "/posts/the-nitrogen-cycle-explained-simply", label: "Nitrogen cycle" },
    { href: "/problems/high-ammonia", label: "High ammonia" },
  ],
  "/tools/algae-identifier": [
    { href: "/posts/aquarium-algae-types-causes-identification", label: "Algae identification guide" },
    { href: "/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it", label: "Black beard algae" },
    { href: "/problems", label: "Problem guides" },
  ],
}
