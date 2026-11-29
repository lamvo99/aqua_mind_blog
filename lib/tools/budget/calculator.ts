import { CATALOG_BY_ID, PRICE_CATALOG } from "./price-catalog"
import type { BudgetInput, BudgetLine, BudgetResult, PriceCatalogItem } from "./types"

function bands(item: PriceCatalogItem, override?: number): { low: number; median: number; high: number } {
  if (override != null && Number.isFinite(override) && override >= 0) {
    return { low: override, median: override, high: override }
  }
  const median = item.medianRegularPrice ?? item.lowRegularPrice ?? item.highRegularPrice ?? 0
  return {
    low: item.lowRegularPrice ?? median,
    median,
    high: item.highRegularPrice ?? median,
  }
}

function electricityFor(input: BudgetInput, selected: PriceCatalogItem[]): { low: number; median: number; high: number; kwhPerDay: number } {
  const duty = Math.max(0, Math.min(1, input.heaterDutyCycle))
  const rate = Math.max(0, input.electricityRate)
  let kwhPerDay = 0
  for (const item of selected) {
    if (!item.watts || !item.hoursPerDay) continue
    const cycle = item.id.startsWith("heater") ? duty : 1
    kwhPerDay += (item.watts * item.hoursPerDay * cycle) / 1000
  }
  const annualMedian = kwhPerDay * 365 * rate
  // Low/high reflect heater duty-cycle uncertainty around the selected value.
  const lowDuty = Math.max(0, duty - 0.15)
  const highDuty = Math.min(1, duty + 0.15)
  let lowKwh = 0
  let highKwh = 0
  for (const item of selected) {
    if (!item.watts || !item.hoursPerDay) continue
    const cycle = item.id.startsWith("heater") ? duty : 1
    const lowCycle = item.id.startsWith("heater") ? lowDuty : 1
    const highCycle = item.id.startsWith("heater") ? highDuty : 1
    lowKwh += (item.watts * item.hoursPerDay * lowCycle) / 1000
    highKwh += (item.watts * item.hoursPerDay * highCycle) / 1000
  }
  return {
    low: lowKwh * 365 * rate,
    median: annualMedian,
    high: highKwh * 365 * rate,
    kwhPerDay,
  }
}

export function calculateBudget(input: BudgetInput): BudgetResult {
  const selectedSet = new Set(input.selectedIds)
  const kitItem = CATALOG_BY_ID["starter-kit-10"]
  const included = selectedSet.has("starter-kit-10") && kitItem?.includes ? new Set(kitItem.includes) : new Set<string>()
  const selected = PRICE_CATALOG.filter((item) => selectedSet.has(item.id))
  const lines: BudgetLine[] = []
  const notes: string[] = []

  for (const item of selected) {
    const quantity = Math.max(0, Number(input.quantities[item.id] ?? 1))
    if (!Number.isFinite(quantity) || quantity === 0) continue
    const isIncluded = included.has(item.id) && item.id !== "starter-kit-10"
    if (isIncluded) {
      notes.push(`${item.label} is treated as included in the starter kit.`)
      continue
    }
    const owned = input.ownedIds.includes(item.id)
    const override = input.overrides[item.id]
    const price = bands(item, override)
    lines.push({
      id: item.id,
      label: item.label,
      category: item.category,
      quantity,
      low: owned ? 0 : price.low * quantity,
      median: owned ? 0 : price.median * quantity,
      high: owned ? 0 : price.high * quantity,
      owned,
      override,
    })
  }

  const totals = lines.reduce(
    (acc, line) => ({ low: acc.low + line.low, median: acc.median + line.median, high: acc.high + line.high }),
    { low: 0, median: 0, high: 0 }
  )

  const categoryMap = new Map<string, { low: number; median: number; high: number }>()
  for (const line of lines) {
    const current = categoryMap.get(line.category) ?? { low: 0, median: 0, high: 0 }
    current.low += line.low
    current.median += line.median
    current.high += line.high
    categoryMap.set(line.category, current)
  }
  const categoryTotals = [...categoryMap.entries()].map(([category, values]) => ({ category, ...values }))

  const required = PRICE_CATALOG.filter((item) => item.requiredForProfiles.includes(input.profile))
  const missingEssentials = required
    .filter((item) => !selectedSet.has(item.id) && !included.has(item.id))
    .map((item) => item.label)

  const recurringSelected = selected.filter((item) => !included.has(item.id))
  const recurring = recurringSelected.reduce(
    (acc, item) => {
      if (!item.recurring) return acc
      return {
        low: acc.low + item.recurring.low,
        median: acc.median + item.recurring.median,
        high: acc.high + item.recurring.high,
      }
    },
    { low: 0, median: 0, high: 0 }
  )
  const electricity = electricityFor(input, selected.filter((item) => !included.has(item.id)))
  const annual = {
    low: recurring.low + electricity.low,
    median: recurring.median + electricity.median,
    high: recurring.high + electricity.high,
  }
  const monthly = { low: annual.low / 12, median: annual.median / 12, high: annual.high / 12 }

  if (selected.some((item) => item.priceConfidence !== "verified")) {
    notes.push("Some prices are planning estimates or limited samples, not a market average.")
  }
  if (input.profile === "reef" || input.profile === "saltwater-fowlr") {
    notes.push("Marine/reef price coverage is limited; verify equipment sizing and current prices before purchase.")
  }
  if (lines.some((line) => line.owned)) {
    notes.push("Owned items are excluded from the purchase total.")
  }
  notes.push("Tax and shipping are excluded; add them in your local plan.")

  return {
    low: totals.low,
    median: totals.median,
    high: totals.high,
    lines,
    categoryTotals,
    missingEssentials,
    monthlyRecurring: monthly,
    annualRecurring: annual,
    electricity,
    notes,
  }
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value)
}

