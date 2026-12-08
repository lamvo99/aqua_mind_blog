"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { RotateCcw } from "lucide-react"
import { calculateBudget, formatUsd } from "@/lib/tools/budget/calculator"
import { CATEGORY_ORDER, PRICE_CATALOG, PROFILE_LABELS, recommendedItemIds } from "@/lib/tools/budget/price-catalog"
import type { BudgetProfile, BudgetTier } from "@/lib/tools/budget/types"
import { CopyResultButton, CoverageNotice, StatusBadge } from "./utility/UtilityUi"
import { useTankContext } from "@/lib/tank-context"

const TIERS: { value: BudgetTier; label: string }[] = [
  { value: "budget", label: "Budget" },
  { value: "balanced", label: "Balanced" },
  { value: "premium", label: "Premium" },
  { value: "custom", label: "Custom" },
]

export default function SetupCostCalculator() {
  const [profile, setProfile] = useState<BudgetProfile>("freshwater-community")
  const [volume, setVolume] = useState("20")
  const { tank } = useTankContext()
  const appliedTankContext = useRef(false)

  useEffect(() => {
    if (appliedTankContext.current || !tank.volumeL) return
    appliedTankContext.current = true
    const next = String(Math.round(tank.volumeL))
    setVolume(next)
    resetSelection(profile, Number(next), tier)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tank.volumeL])
  const [tier, setTier] = useState<BudgetTier>("balanced")
  const [selectedIds, setSelectedIds] = useState<string[]>(() => recommendedItemIds("freshwater-community", 20))
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [ownedIds, setOwnedIds] = useState<string[]>([])
  const [overrides, setOverrides] = useState<Record<string, number>>({})
  const [dutyCycle, setDutyCycle] = useState("25")
  const [rate, setRate] = useState("0.17")
  const [result, setResult] = useState<ReturnType<typeof calculateBudget> | null>(null)
  const [error, setError] = useState("")

  const volumeL = Number(volume)
  const groups = useMemo(
    () => CATEGORY_ORDER.map((category) => ({ category, items: PRICE_CATALOG.filter((item) => item.category === category) })).filter((g) => g.items.length > 0),
    []
  )

  const resetSelection = (nextProfile: BudgetProfile, nextVolume: number, nextTier: BudgetTier) => {
    let ids = recommendedItemIds(nextProfile, nextVolume)
    if (nextTier === "premium") {
      const optional = PRICE_CATALOG.filter((item) => item.optionalForProfiles?.includes(nextProfile)).map((item) => item.id)
      ids = Array.from(new Set([...ids, ...optional]))
    }
    if (nextTier === "budget") {
      ids = ids.filter((id) => !PRICE_CATALOG.find((item) => item.id === id)?.optionalForProfiles?.includes(nextProfile))
    }
    setSelectedIds(ids)
    setResult(null)
  }

  const toggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    setResult(null)
  }

  const calculate = () => {
    if (!Number.isFinite(volumeL) || volumeL <= 0) {
      setError("Enter a valid tank volume.")
      return
    }
    const duty = Number(dutyCycle)
    const price = Number(rate)
    if (!Number.isFinite(duty) || duty < 0 || duty > 100) {
      setError("Heater duty cycle must be between 0 and 100%.")
      return
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("Electricity price must be a valid non-negative number.")
      return
    }
    setError("")
    setResult(
      calculateBudget({
        profile,
        tier,
        volumeL,
        selectedIds,
        quantities,
        ownedIds,
        overrides,
        heaterDutyCycle: duty / 100,
        electricityRate: price,
      })
    )
  }

  const reset = () => {
    setProfile("freshwater-community")
    setVolume("20")
    setTier("balanced")
    setSelectedIds(recommendedItemIds("freshwater-community", 20))
    setQuantities({})
    setOwnedIds([])
    setOverrides({})
    setDutyCycle("25")
    setRate("0.17")
    setResult(null)
    setError("")
  }

  const copyText = result
    ? `${PROFILE_LABELS[profile]} ${volume} L: ${formatUsd(result.low)}-${formatUsd(result.high)} (median ${formatUsd(result.median)}); monthly ${formatUsd(result.monthlyRecurring.median)}. US price estimates.`
    : ""

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6">
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Setup profile
            <select value={profile} onChange={(e) => { const p = e.target.value as BudgetProfile; setProfile(p); resetSelection(p, volumeL, tier) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              {Object.entries(PROFILE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Tank volume (L)
            <input type="number" inputMode="decimal" value={volume} onChange={(e) => { setVolume(e.target.value); resetSelection(profile, Number(e.target.value), tier) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </label>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Budget tier
            <select value={tier} onChange={(e) => { const t = e.target.value as BudgetTier; setTier(t); resetSelection(profile, volumeL, t) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              {TIERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
          <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 px-3 py-2 text-xs text-gray-600 dark:text-slate-300">
            Estimate region: <strong>US (USD)</strong>. Sale prices are excluded from regular-price bands.
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
            Heater duty cycle (%)
            <input type="number" inputMode="decimal" value={dutyCycle} onChange={(e) => setDutyCycle(e.target.value)} className="mt-1 w-28 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
            Electricity (USD/kWh)
            <input type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className="mt-1 w-28 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </label>
          <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">Heater nameplate watts are maximum draw; adjust duty cycle to match your climate and room temperature.</p>
        </div>

        <div className="mt-6 space-y-3">
          {groups.map((group) => (
            <details key={group.category} className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800" open={group.category === "Tank & support" || group.category === "Filtration"}>
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-gray-900 dark:text-slate-100">{group.category}</summary>
              <div className="divide-y divide-gray-100 dark:divide-slate-700">
                {group.items.map((item) => {
                  const selected = selectedIds.includes(item.id)
                  const owned = ownedIds.includes(item.id)
                  const median = item.medianRegularPrice ?? item.lowRegularPrice ?? 0
                  return (
                    <div key={item.id} className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        <input id={`budget-${item.id}`} type="checkbox" checked={selected} onChange={() => toggle(item.id)} className="mt-1 h-4 w-4 rounded border-gray-300 text-aqua-600" />
                        <div className="min-w-0 flex-1">
                          <label htmlFor={`budget-${item.id}`} className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.label}</label>
                          <p className="text-xs text-gray-500 dark:text-slate-400">{item.specDescription}</p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                            {item.lowRegularPrice != null ? `${formatUsd(item.lowRegularPrice)}-${formatUsd(item.highRegularPrice ?? median)}` : "Price not set"}
                            {" · "}
                            <span className={item.priceConfidence === "verified" ? "text-emerald-600" : "text-amber-600"}>{item.priceConfidence}</span>
                            {" · reviewed "}{item.lastReviewedAt}
                          </p>
                          {item.includes && <p className="mt-1 text-[11px] text-sky-700 dark:text-sky-300">Includes: {item.includes.join(", ")}. Selecting this kit avoids double-counting those items.</p>}
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <label className="text-[11px] text-gray-500">Qty
                            <input type="number" min={0} max={99} value={quantities[item.id] ?? 1} onChange={(e) => { setQuantities((prev) => ({ ...prev, [item.id]: Math.max(0, Number(e.target.value)) })); setResult(null) }} className="ml-1 w-14 rounded border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-xs" />
                          </label>
                          <label className="text-[11px] text-gray-500">Owned
                            <input type="checkbox" checked={owned} onChange={() => { setOwnedIds((prev) => owned ? prev.filter((x) => x !== item.id) : [...prev, item.id]); setResult(null) }} className="ml-1 h-3.5 w-3.5" />
                          </label>
                          {selected && (
                            <label className="text-[11px] text-gray-500">Price
                              <input type="number" min={0} placeholder={String(median)} value={overrides[item.id] ?? ""} onChange={(e) => { const v = e.target.value === "" ? undefined : Number(e.target.value); setOverrides((prev) => { const next = { ...prev }; if (v == null || !Number.isFinite(v)) delete next[item.id]; else next[item.id] = v; return next }); setResult(null) }} className="ml-1 w-20 rounded border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-xs" />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </details>
          ))}
        </div>

        {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={calculate} className="flex-1 rounded-xl gradient-bg px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Estimate setup cost</button>
          <button type="button" onClick={reset} aria-label="Reset" className="rounded-xl bg-gray-100 dark:bg-slate-700 px-4 py-3 text-gray-600 dark:text-slate-300"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="rounded-2xl border border-aqua-100 dark:border-aqua-900/50 bg-gradient-to-br from-aqua-50 to-ocean-50 dark:from-aqua-950/30 dark:to-ocean-950/30 p-5 sm:p-6 lg:sticky lg:top-24" aria-live="polite">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Budget estimate</h2>
        {!result ? (
          <p className="text-sm text-gray-500 dark:text-slate-400">Select items and calculate to see low/median/high upfront and recurring estimates.</p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/70 dark:bg-slate-900/40 p-2"><div className="text-[11px] text-gray-500">Low</div><div className="text-sm font-bold">{formatUsd(result.low)}</div></div>
              <div className="rounded-xl bg-white/70 dark:bg-slate-900/40 p-2"><div className="text-[11px] text-gray-500">Median</div><div className="text-sm font-bold">{formatUsd(result.median)}</div></div>
              <div className="rounded-xl bg-white/70 dark:bg-slate-900/40 p-2"><div className="text-[11px] text-gray-500">High</div><div className="text-sm font-bold">{formatUsd(result.high)}</div></div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={result.low === 0 ? "unknown" : "info"} label={`${result.lines.length} lines`} />
              <CopyResultButton text={copyText} />
            </div>
            <div className="text-xs text-gray-600 dark:text-slate-300 space-y-1">
              <p>Monthly recurring: <strong>{formatUsd(result.monthlyRecurring.low)}-{formatUsd(result.monthlyRecurring.high)}</strong> (median {formatUsd(result.monthlyRecurring.median)})</p>
              <p>Annual recurring: {formatUsd(result.annualRecurring.low)}-{formatUsd(result.annualRecurring.high)}</p>
              <p>Electricity: {result.electricity.kwhPerDay.toFixed(2)} kWh/day · {formatUsd(result.electricity.median)}/yr</p>
            </div>
            {result.missingEssentials.length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-200">
                Missing essentials: {result.missingEssentials.join(", ")}
              </div>
            )}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">Category totals (median)</h3>
              <div className="space-y-1">
                {result.categoryTotals.map((c) => (
                  <div key={c.category} className="flex justify-between text-xs text-gray-600 dark:text-slate-300"><span>{c.category}</span><span>{formatUsd(c.median)}</span></div>
                ))}
              </div>
            </div>
            <ul className="list-disc pl-4 text-[11px] text-gray-500 dark:text-slate-400 space-y-1">
              {result.notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
            <CoverageNotice>
              US regular-price snapshot. Low/high are planning bands, not a quote. Tax, shipping, livestock and local availability are excluded unless you add an override.
            </CoverageNotice>
          </div>
        )}
      </div>
    </div>
  )
}
