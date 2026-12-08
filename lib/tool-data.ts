import { client } from "./sanity"
import { filterWave1RedirectDatabaseItems } from "./wave1-redirects"
import type { StockingPlanSpecies } from "./calculators/stocking-planner"

/**
 * Server-side data for the multi-species stocking planner. Kept separate from
 * the public listing query because the planner needs adult size, tank minimums,
 * group size and parameter ranges that the listing cards do not render.
 */
export async function getStockingSpecies(): Promise<StockingPlanSpecies[]> {
  const items: any[] = await client.fetch(
    `*[_type == "species" && defined(name) && defined(slug.current)] | order(name asc) {
      _id, name, scientificName, "slug": slug.current,
      sizeCm, tankSizeMinL, minTankLengthCm, minTankWidthCm,
      groupSize, tempMinC, tempMaxC, phMin, phMax,
      bioload, temperament, waterType
    }`
  )

  return filterWave1RedirectDatabaseItems("species", items).map((item: any) => ({
    id: item._id,
    slug: item.slug,
    name: item.name,
    scientificName: item.scientificName,
    sizeCm: item.sizeCm,
    tankSizeMinL: item.tankSizeMinL,
    minTankLengthCm: item.minTankLengthCm,
    minTankWidthCm: item.minTankWidthCm,
    groupSize: item.groupSize,
    tempMinC: item.tempMinC,
    tempMaxC: item.tempMaxC,
    phMin: item.phMin,
    phMax: item.phMax,
    bioload: item.bioload,
    temperament: item.temperament,
    waterType: item.waterType,
  }))
}
