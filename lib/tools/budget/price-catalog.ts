import type { BudgetProfile, PriceCatalogItem } from "./types"

const REVIEWED = "2026-11-29"

function estimate(
  id: string,
  category: string,
  label: string,
  specDescription: string,
  requiredForProfiles: BudgetProfile[],
  low: number,
  median: number,
  high: number,
  notes: string,
  extra: Partial<PriceCatalogItem> = {}
): PriceCatalogItem {
  return {
    id,
    category,
    label,
    specDescription,
    requiredForProfiles,
    unit: "each",
    lowRegularPrice: low,
    medianRegularPrice: median,
    highRegularPrice: high,
    observations: [],
    priceConfidence: "estimate",
    sourceNotes: `${notes} Planning range, not a retailer quote.`,
    lastReviewedAt: REVIEWED,
    ...extra,
  }
}

export const PRICE_CATALOG: PriceCatalogItem[] = [
  {
    id: "starter-kit-10",
    category: "Tank & support",
    label: "10-gallon starter kit",
    specDescription: "Tank, hood/light, heater, filter and basic accessories; verify included contents.",
    requiredForProfiles: [],
    optionalForProfiles: ["freshwater-community"],
    unit: "each",
    lowRegularPrice: 89.99,
    medianRegularPrice: 89.99,
    highRegularPrice: 89.99,
    salePrice: 44.99,
    observations: [
      {
        retailer: "PetSmart",
        url: "https://www.petsmart.com/fish/starter-kits/top-fin-essentials-aquarium-starter-kit-40713.html",
        price: 89.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: false,
        specKey: "Top Fin 10-gallon essentials starter kit",
      },
      {
        retailer: "PetSmart",
        url: "https://www.petsmart.com/fish/starter-kits/top-fin-essentials-aquarium-starter-kit-40713.html",
        price: 44.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: true,
        specKey: "Top Fin 10-gallon essentials starter kit (promotional)",
      },
    ],
    priceConfidence: "limited",
    sourceNotes: "One regular-price observation; the $44.99 promotional price is excluded from the regular median. Kit contents vary.",
    lastReviewedAt: REVIEWED,
    includes: ["tank-10", "lid-10", "filter-hob", "heater-50w", "thermometer"],
  },
  estimate("tank-10", "Tank & support", "10-gallon tank", "Approx. 50 x 25 x 30 cm glass tank, no equipment.", [], 25, 45, 80, "Small tank range varies widely by glass/acrylic and rimless design."),
  estimate("tank-20", "Tank & support", "20-gallon tank", "Approx. 60 x 30 x 40 cm tank, no equipment.", [], 45, 85, 160, "Entry tanks versus rimless/aquascaping tanks differ materially."),
  estimate("tank-55", "Tank & support", "55-gallon tank", "Approx. 120 x 30 x 45 cm tank, no equipment.", [], 120, 240, 500, "Large tank prices depend on glass thickness, overflow and stand."),
  estimate("lid-10", "Tank & support", "Lid / cover", "Glass or polycarbonate lid sized to the tank.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 15, 30, 70, "Custom lids and mesh tops vary."),
  estimate("stand", "Tank & support", "Tank stand", "Load-rated stand sized to the tank footprint.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 50, 120, 350, "Never use unrated furniture; large tanks need a proper stand."),
  estimate("filter-hob", "Filtration", "Hang-on-back filter + media", "Rated for the tank volume; includes reusable/consumable media.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high"], 20, 40, 90, "Canister/filter alternatives change the price and maintenance."),
  estimate("heater-50w", "Heating & lighting", "50 W heater", "Adjustable heater with guard, sized for a small tank.", [], 18, 28, 50, "Heater wattage must match room/tank conditions.", { watts: 50, hoursPerDay: 24 }),
  estimate("heater-100w", "Heating & lighting", "100 W heater", "Adjustable heater with guard, sized for a medium tank.", [], 22, 35, 65, "Nameplate watts are maximum draw, not continuous use.", { watts: 100, hoursPerDay: 24 }),
  estimate("heater-200w", "Heating & lighting", "200 W heater", "Adjustable heater(s) for a large tank.", [], 30, 50, 100, "Large systems may need two heaters for redundancy.", { watts: 200, hoursPerDay: 24 }),
  estimate("thermometer", "Heating & lighting", "Thermometer", "Glass or digital thermometer.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 3, 8, 20, "Digital controllers cost more."),
  estimate("light-basic", "Heating & lighting", "Basic LED light", "Entry LED suitable for fish-only or low-light plants.", ["freshwater-community", "saltwater-fowlr"], 25, 55, 120, "Light requirements depend on plants/corals.", { watts: 15, hoursPerDay: 8 }),
  estimate("light-planted", "Heating & lighting", "Planted-tank LED", "Adjustable LED for low/medium-tech plants.", ["freshwater-planted-low", "freshwater-planted-high"], 60, 120, 250, "High-tech planted tanks may need stronger, programmable light.", { watts: 30, hoursPerDay: 8 }),
  estimate("light-reef", "Heating & lighting", "Reef-capable LED", "Reef spectrum/intensity light; coral needs vary.", ["reef"], 150, 300, 700, "Reef lighting is a major cost driver; coverage depends on tank dimensions.", { watts: 80, hoursPerDay: 9 }),
  estimate("co2-system", "Water care & testing", "CO2 system", "Regulator, solenoid, bubble counter and diffuser (cylinder excluded).", ["freshwater-planted-high"], 100, 180, 350, "Pressurized CO2 adds safety and refill considerations."),
  estimate("conditioner", "Water care & testing", "Water conditioner", "Dechlorinator/conditioner for water changes.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 6, 12, 25, "Dose depends on volume and product.", { recurring: { low: 8, median: 18, high: 40, note: "Conditioner consumption depends on water-change volume." } }),
  {
    id: "test-kit-liquid",
    category: "Water care & testing",
    label: "Liquid master test kit",
    specDescription: "Freshwater pH, ammonia, nitrite and nitrate liquid kit.",
    requiredForProfiles: ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high"],
    unit: "each",
    lowRegularPrice: 38.99,
    medianRegularPrice: 39.49,
    highRegularPrice: 39.99,
    observations: [
      {
        retailer: "PetSmart",
        url: "https://www.petsmart.com/fish/food-and-care/water-quality-testers/api-freshwater-aquarium-master-test-kit-for-ph-ammonia-nitrite-and-nitrate-2031130.html",
        price: 38.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: false,
        specKey: "API Freshwater Master Test Kit",
      },
      {
        retailer: "Petco",
        url: "https://www.petco.com/product/api-freshwater-master-test-kit-114146",
        price: 39.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: false,
        specKey: "API Freshwater Master Test Kit",
      },
    ],
    priceConfidence: "limited",
    sourceNotes: "Two regular-price observations from independent US retailers; fewer than three, so labelled limited.",
    lastReviewedAt: REVIEWED,
    recurring: { low: 12, median: 25, high: 45, note: "Reagent refills/replacement depend on test frequency." },
  },
  estimate("test-strips", "Water care & testing", "6-in-1 test strips", "Multi-parameter strips with resolution limits.", ["freshwater-community"], 9.99, 12.99, 16.99, "One regular observation; promotional price excluded. Strips are a screening method.", {
    observations: [
      {
        retailer: "PetSmart",
        url: "https://www.petsmart.com/fish/food-and-care/water-quality-testers/",
        price: 12.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: false,
        specKey: "Tetra 6-in-1 test strips",
      },
      {
        retailer: "PetSmart",
        url: "https://www.petsmart.com/fish/food-and-care/water-quality-testers/",
        price: 9.99,
        currency: "USD",
        region: "US",
        observedAt: REVIEWED,
        isSale: true,
        specKey: "Tetra 6-in-1 test strips (promotional)",
      },
    ],
    priceConfidence: "limited",
  }),
  estimate("reef-test-kit", "Water care & testing", "Reef test kit set", "Alkalinity, calcium and magnesium tests (separate kits may be needed).", ["reef"], 40, 80, 160, "Reef test coverage varies by brand; check the included parameters."),
  estimate("marine-test-kit", "Water care & testing", "Marine test kit", "pH, ammonia, nitrite and nitrate for marine water.", ["saltwater-fowlr"], 35, 55, 90, "Verify the kit is labelled for marine use."),
  estimate("substrate", "Substrate & hardscape", "Substrate", "Gravel or planted substrate for the tank footprint.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high"], 15, 35, 80, "Planted aquasoil costs more than gravel."),
  estimate("plants", "Livestock / plants", "Beginner plant pack", "Low-tech plants; species availability varies.", ["freshwater-planted-low", "freshwater-planted-high"], 20, 45, 100, "Livestock/plants are optional and not a fixed market basket."),
  estimate("hardscape", "Substrate & hardscape", "Hardscape pack", "Driftwood/rock; verify inertness for the target water.", ["freshwater-planted-low", "freshwater-planted-high"], 15, 40, 100, "Some rocks alter hardness/pH."),
  estimate("siphon", "Maintenance", "Gravel siphon", "Manual siphon for water changes.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 8, 16, 35, "Longer hoses and primers cost more."),
  estimate("bucket", "Maintenance", "Dedicated bucket", "Aquarium-only bucket, never shared with household chemicals.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 5, 10, 20, "Use separate buckets for marine mixing if possible."),
  estimate("net", "Maintenance", "Fish net", "Soft net sized to the fish.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 3, 7, 15, "Net material matters for delicate fish."),
  estimate("power-strip", "Maintenance", "GFCI / drip-loop power strip", "Electrical safety: drip loops and GFCI protection.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 15, 30, 70, "Never place powered strips where water can reach them."),
  estimate("food", "Running costs", "Food", "Staple food matched to the fish diet.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 8, 18, 40, "Food consumption depends on stocking.", { recurring: { low: 30, median: 70, high: 160, note: "Annual staple-food estimate; livestock count not included." } }),
  estimate("salt-mix", "Marine equipment", "Marine salt mix", "Salt mix for the target volume; excludes RODI water.", ["saltwater-fowlr", "reef"], 20, 40, 80, "Salt consumption depends on water changes and volume.", { recurring: { low: 40, median: 100, high: 240, note: "Annual salt estimate for a small system; large reefs cost more." } }),
  estimate("refractometer", "Marine equipment", "Refractometer", "Calibrated salinity refractometer.", ["saltwater-fowlr", "reef"], 20, 35, 70, "Verify calibration fluid and reference temperature."),
  estimate("rodi", "Marine equipment", "RODI unit", "4-stage RODI for source water; installation varies.", ["saltwater-fowlr", "reef"], 90, 160, 320, "Membrane/cartridge replacement is an additional recurring cost."),
  estimate("return-pump", "Marine equipment", "Return pump", "Sized to the tank overflow and desired turnover.", ["saltwater-fowlr", "reef"], 40, 90, 220, "Flow must match overflow and livestock needs.", { watts: 25, hoursPerDay: 24 }),
  estimate("skimmer", "Marine equipment", "Protein skimmer", "Sized to the system volume and bioload.", ["saltwater-fowlr", "reef"], 80, 180, 450, "Skimmer ratings are optimistic; size conservatively.", { watts: 15, hoursPerDay: 24 }),
  estimate("wavemaker", "Marine equipment", "Wavemaker / powerhead", "In-tank flow; coral needs vary.", ["reef"], 35, 80, 200, "Reef flow depends on coral type and rock layout.", { watts: 12, hoursPerDay: 24 }),
  estimate("filter-media", "Running costs", "Filter media / cartridges", "Replacement media for the selected filter.", ["freshwater-community", "freshwater-planted-low", "freshwater-planted-high", "saltwater-fowlr", "reef"], 10, 25, 60, "Do not replace all biofilter media at once.", { recurring: { low: 12, median: 30, high: 70, note: "Annual replacement estimate; reusable media costs less." } }),
  estimate("fertilizer", "Running costs", "Plant fertilizer", "Comprehensive liquid fertilizer for planted tanks.", ["freshwater-planted-low", "freshwater-planted-high"], 10, 22, 50, "Dose depends on plant mass and light/CO2.", { recurring: { low: 20, median: 50, high: 120, note: "Annual fertilizer estimate." } }),
]

export const CATALOG_BY_ID = Object.fromEntries(PRICE_CATALOG.map((item) => [item.id, item]))

export const CATEGORY_ORDER = [
  "Tank & support",
  "Filtration",
  "Heating & lighting",
  "Water care & testing",
  "Substrate & hardscape",
  "Livestock / plants",
  "Maintenance",
  "Marine equipment",
  "Running costs",
]

export const PROFILE_LABELS: Record<BudgetProfile, string> = {
  "freshwater-community": "Freshwater community",
  "freshwater-planted-low": "Freshwater planted low-tech",
  "freshwater-planted-high": "Freshwater planted high-tech / CO2",
  "saltwater-fowlr": "Saltwater fish-only (FOWLR)",
  reef: "Reef",
}

export function recommendedItemIds(profile: BudgetProfile, volumeL: number): string[] {
  const base = PRICE_CATALOG.filter((item) => item.requiredForProfiles.includes(profile)).map((item) => item.id)
  const tank = volumeL <= 15 ? "tank-10" : volumeL <= 30 ? "tank-20" : "tank-55"
  const heater = volumeL <= 15 ? "heater-50w" : volumeL <= 30 ? "heater-100w" : "heater-200w"
  return Array.from(new Set([...base, tank, heater, "stand"]))
}

