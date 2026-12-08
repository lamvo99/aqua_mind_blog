export interface NavItem {
  href: string
  label: string
  description?: string
}

export const mainNav: NavItem[] = [
  { href: "/start-here", label: "Start Here", description: "The beginner's path to a thriving aquarium" },
  { href: "/posts", label: "Articles" },
  { href: "/videos", label: "Videos" },
  { href: "/learn", label: "Learn Paths" },
  { href: "/tools", label: "Tools" },
  { href: "/database", label: "Database" },
  { href: "/problems", label: "Problems" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/finder", label: "Stocking Finder", description: "Ranked stocking shortlist for your tank" },
  { href: "/about", label: "About" },
]

export const databaseNav: NavItem[] = [
  { href: "/wiki", label: "Wiki", description: "Search fish, invertebrates, plants, corals & equipment at once" },
  { href: "/hubs", label: "Knowledge Hubs", description: "Article-led paths for water, plants, problems & equipment" },
  { href: "/species", label: "Fish", description: "Freshwater & marine species with care parameters" },
  { href: "/invertebrates", label: "Invertebrates", description: "Shrimp, snails, crabs & reef invertebrates" },
  { href: "/plants", label: "Plants", description: "Aquatic plants by growth form & light" },
  { href: "/corals", label: "Corals", description: "Reef corals — soft, LPS, SPS & NPS" },
  { href: "/equipment", label: "Equipment", description: "Filters, lights, pumps & more" },
  { href: "/problems", label: "Problems", description: "Common issues with symptoms and checks" },
  { href: "/collections", label: "Collections", description: "Goal-based starting points for common setups" },
  { href: "/inspiration", label: "Inspiration", description: "Aquascaping styles and setups" },
  { href: "/finder", label: "Stocking Finder", description: "Ranked stocking shortlist for your tank" },
  { href: "/compare", label: "Compare", description: "Side-by-side comparison of database entries" },
]

export const databaseCategories = [
  { href: "/species", label: "Fish", icon: "fish", description: "Freshwater & marine species with care parameters" },
  { href: "/invertebrates", label: "Invertebrates", icon: "invertebrate", description: "Shrimp, snails, crabs & reef invertebrates" },
  { href: "/plants", label: "Plants", icon: "plant", description: "Aquatic plants by growth form & light requirements" },
  { href: "/corals", label: "Corals", icon: "coral", description: "Soft, LPS, SPS & non-photosynthetic corals" },
  { href: "/equipment", label: "Equipment", icon: "equipment", description: "Filters, heaters, lights, pumps & accessories" },
  { href: "/problems", label: "Problems", icon: "problem", description: "Common aquarium issues with diagnosis and checks" },
]

export const toolsNav: NavItem[] = [
  { href: "/setup-planner", label: "Setup Planner", description: "Personalized first-tank plan in minutes" },
  { href: "/tools/aquarium-calculator", label: "Aquarium Calculator", description: "Volume, substrate, stocking, water, CO₂ & light on one screen" },
  { href: "/tools/aquarium-volume", label: "Aquarium Volume", description: "Calculate tank water volume" },
  { href: "/tools/water-change", label: "Water Change", description: "Plan water changes & parameter impact" },
  { href: "/tools/maintenance-schedule", label: "Maintenance Schedule", description: "Build a routine and export calendar reminders" },
  { href: "/tools/co2", label: "CO₂ Estimator", description: "Estimate dissolved CO₂ from KH/pH" },
  { href: "/tools/dosing", label: "Dosing", description: "Measure liquid fertilizers & medications" },
  { href: "/tools/reef-dosing", label: "Reef Dosing", description: "Calcium, alkalinity & magnesium doses by brand" },
  { href: "/tools/pump-flow", label: "Pump & Filter Flow", description: "Pick the right flow rate for your tank" },
  { href: "/tools/heater-calculator", label: "Heater Size", description: "Estimate heater wattage from tank and room temperature" },
  { href: "/tools/salt-mixing", label: "Salt Mixing", description: "Batch marine salt for reef water changes" },
  { href: "/tools/lighting", label: "Lighting", description: "Estimate LED watts for planted tanks" },
  { href: "/tools/stocking", label: "Stocking Review", description: "Screen adult size, footprint, groups and filtration" },
  { href: "/tools/stocking-planner", label: "Stocking Planner", description: "Build and screen a multi-species stocking plan" },
  { href: "/tools/compatibility-checker", label: "Compatibility Checker", description: "Compare species care data, tank footprint and curated conflicts" },
  { href: "/tools/filter-finder", label: "Filter Finder", description: "Match a filter type, flow rate and media plan to your tank" },
  { href: "/tools/plant-finder", label: "Plant Finder", description: "Find plants by light, CO₂, experience and placement" },
  { href: "/tools/algae-identifier", label: "Algae Identifier", description: "Identify the algae and get the likely cause and first steps" },
  { href: "/tools/snail-identifier", label: "Snail Identifier", description: "Identify common aquarium snails by shell shape" },
  { href: "/tools/aquarium-water-test-interpreter", label: "Water Test Interpreter", description: "Interpret readings by system, species and units" },
  { href: "/tools/test-strip-decoder", label: "Test Strip Decoder", description: "Decode a test-strip band and see the next step" },
  { href: "/tools/aquarium-setup-cost-calculator", label: "Setup Cost Planner", description: "Estimate setup and running costs with editable US prices" },
]

export const problemCategories: string[] = [
  "water",
  "algae",
  "plants",
  "fish",
  "equipment",
]
