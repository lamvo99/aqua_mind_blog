"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Fish, Info, Minus, Plus, RotateCcw, Search, TriangleAlert, X } from "lucide-react"
import { celsiusToFahrenheit, cmToIn, fahrenheitToCelsius, gallonsToLiters, inToCm, litersToGallons, round, toCm } from "@/lib/calculators/units"
import {
  checkTank,
  verdictLabel,
  type AquariumSystem,
  type CompatSpecies,
  type SelectedSpecies,
  type TankContext,
} from "@/lib/tools/compatibility/engine"
import { CopyResultButton, CoverageNotice, StatusBadge, type UtilityStatus } from "./utility/UtilityUi"
import { useTankContext } from "@/lib/tank-context"

const SYSTEMS: { value: AquariumSystem; label: string }[] = [
  { value: "freshwater", label: "Freshwater" },
  { value: "saltwater", label: "Saltwater fish-only" },
  { value: "brackish", label: "Brackish" },
  { value: "reef", label: "Reef" },
]

function verdictStatus(verdict: string): UtilityStatus {
  if (verdict === "not-recommended") return "urgent"
  if (verdict === "caution") return "caution"
  if (verdict === "no-known-conflict") return "good"
  return "unknown"
}

export default function FishCompatibilityChecker({ species }: { species: CompatSpecies[] }) {
  const bySlug = useMemo(() => Object.fromEntries(species.map((s) => [s.slug, s])), [species])
  const [selected, setSelected] = useState<SelectedSpecies[]>([])
  const [query, setQuery] = useState("")
  const [system, setSystem] = useState<AquariumSystem>("freshwater")
  const [volume, setVolume] = useState("")
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric")
  const [length, setLength] = useState("")
  const [width, setWidth] = useState("")
  const [temperature, setTemperature] = useState("")
  const [ph, setPh] = useState("")
  const [gh, setGh] = useState("")
  const [result, setResult] = useState<ReturnType<typeof checkTank> | null>(null)
  const [error, setError] = useState("")
  const { tank } = useTankContext()

  useEffect(() => {
    if (volume !== "" || !tank.volumeL) return
    setVolume(
      String(
        round(tank.unitSystem === "imperial" ? litersToGallons(tank.volumeL) : tank.volumeL)
      )
    )
    if (tank.unitSystem === "imperial") setUnitSystem("imperial")
    if (tank.tankType === "saltwater" || tank.tankType === "reef") setSystem("saltwater")
  }, [tank.volumeL, tank.unitSystem, tank.tankType, volume])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return species
      .filter((s) => s.name.toLowerCase().includes(q) || (s.scientificName || "").toLowerCase().includes(q))
      .slice(0, 8)
  }, [query, species])

  const add = (s: CompatSpecies) => {
    if (selected.some((entry) => entry.species.slug === s.slug) || selected.length >= 8) return
    setSelected([...selected, { species: s, count: s.schooling ? 6 : 1 }])
    setQuery("")
    setResult(null)
  }

  const remove = (slug: string) => {
    setSelected(selected.filter((entry) => entry.species.slug !== slug))
    setResult(null)
  }

  const setCount = (slug: string, count: number) => {
    setSelected(selected.map((entry) => (entry.species.slug === slug ? { ...entry, count } : entry)))
    setResult(null)
  }

  const reset = () => {
    setSelected([])
    setQuery("")
    setVolume("")
    setLength("")
    setWidth("")
    setTemperature("")
    setPh("")
    setGh("")
    setResult(null)
    setError("")
  }

  const switchUnits = (next: "metric" | "imperial") => {
    if (next === unitSystem) return
    const convert = (value: string, convertValue: (n: number) => number) =>
      value === "" || !Number.isFinite(Number(value)) ? value : String(round(convertValue(Number(value))))

    const toImperial = next === "imperial"
    setVolume((value) => convert(value, toImperial ? litersToGallons : gallonsToLiters))
    setLength((value) => convert(value, toImperial ? cmToIn : inToCm))
    setWidth((value) => convert(value, toImperial ? cmToIn : inToCm))
    setTemperature((value) =>
      convert(value, toImperial ? celsiusToFahrenheit : fahrenheitToCelsius)
    )
    setUnitSystem(next)
  }

  const calculate = () => {
    const volumeL = unitSystem === "metric" ? Number(volume) : gallonsToLiters(Number(volume))
    if (!Number.isFinite(volumeL) || volumeL <= 0) {
      setError("Enter a valid tank volume.")
      return
    }
    if (selected.length < 2) {
      setError("Select at least two species to compare.")
      return
    }
    setError("")
    const context: TankContext = {
      system,
      volumeL,
      lengthCm: length === "" ? null : toCm(Number(length), unitSystem === "metric" ? "cm" : "in"),
      widthCm: width === "" ? null : toCm(Number(width), unitSystem === "metric" ? "cm" : "in"),
      temperatureC:
        temperature === ""
          ? null
          : unitSystem === "metric"
            ? Number(temperature)
            : fahrenheitToCelsius(Number(temperature)),
      ph: ph === "" ? null : Number(ph),
      gh: gh === "" ? null : Number(gh),
    }
    setResult(checkTank(selected, context))
  }

  const summaryText = result
    ? `${verdictLabel(result.verdict)}. ${result.pairs.length} pair(s) checked. ${result.coverage.map((c) => `${c.name}: ${c.score}% data`).join("; ")}.`
    : ""

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6">
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="compat-system" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Aquarium system</label>
            <select id="compat-system" value={system} onChange={(e) => setSystem(e.target.value as AquariumSystem)} className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              {SYSTEMS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="compat-volume" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Tank volume</label>
            <div className="flex gap-2">
              <input id="compat-volume" type="number" inputMode="decimal" value={volume} onChange={(e) => setVolume(e.target.value)} placeholder={unitSystem === "metric" ? "e.g. 100" : "e.g. 26"} className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
              <select aria-label="Unit system" value={unitSystem} onChange={(e) => switchUnits(e.target.value as "metric" | "imperial")} className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-2.5 text-sm">
                <option value="metric">Metric (L · cm · °C)</option>
                <option value="imperial">Imperial (US gal · in · °F)</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="compat-length" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Tank length ({unitSystem === "metric" ? "cm" : "in"}, optional)</label>
            <input id="compat-length" type="number" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder={unitSystem === "metric" ? "e.g. 80" : "e.g. 31"} className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="compat-width" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Tank width ({unitSystem === "metric" ? "cm" : "in"}, optional)</label>
            <input id="compat-width" type="number" inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} placeholder={unitSystem === "metric" ? "e.g. 35" : "e.g. 14"} className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="compat-temp" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Temperature ({unitSystem === "metric" ? "°C" : "°F"}, optional)</label>
            <input id="compat-temp" type="number" inputMode="decimal" value={temperature} onChange={(e) => setTemperature(e.target.value)} placeholder={unitSystem === "metric" ? "e.g. 25" : "e.g. 77"} className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="compat-ph" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">pH (optional)</label>
            <input id="compat-ph" type="number" inputMode="decimal" value={ph} onChange={(e) => setPh(e.target.value)} placeholder="e.g. 7.2" className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="compat-search" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Add species (2-8)</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input id="compat-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search common or scientific name" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            {query && matches.length > 0 && (
              <div className="absolute z-20 mt-1 w-full max-h-64 overflow-auto rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-lg">
                {matches.map((s) => (
                  <button key={s._id} type="button" onClick={() => add(s)} className="w-full text-left px-3 py-2.5 flex items-center gap-2 hover:bg-aqua-50 dark:hover:bg-slate-700">
                    <Fish className="w-4 h-4 text-aqua-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{s.name}</span>
                    <span className="ml-auto text-xs text-gray-400">{s.waterType || "type unknown"}</span>
                  </button>
                ))}
              </div>
            )}
            {query && matches.length === 0 && <p className="mt-2 text-xs text-gray-500">No species found. Check spelling or browse the species database.</p>}
          </div>
        </div>

        {selected.length > 0 && (
          <div className="mt-4 space-y-2">
            {selected.map((entry) => (
              <div key={entry.species.slug} className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2">
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{entry.species.name}</span>
                <span className="text-xs text-gray-500">{entry.species.scientificName || ""}</span>
                <div className="ml-auto flex items-center gap-1">
                  <button type="button" aria-label={`Decrease ${entry.species.name} count`} onClick={() => setCount(entry.species.slug, Math.max(1, entry.count - 1))} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700"><Minus className="w-3.5 h-3.5" /></button>
                  <span className="w-6 text-center text-sm">{entry.count}</span>
                  <button type="button" aria-label={`Increase ${entry.species.name} count`} onClick={() => setCount(entry.species.slug, Math.min(50, entry.count + 1))} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700"><Plus className="w-3.5 h-3.5" /></button>
                  <button type="button" aria-label={`Remove ${entry.species.name}`} onClick={() => remove(entry.species.slug)} className="ml-1 p-1 rounded hover:bg-red-50 dark:hover:bg-red-950"><X className="w-3.5 h-3.5 text-red-500" /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={calculate} className="flex-1 rounded-xl gradient-bg px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Check compatibility</button>
          <button type="button" onClick={reset} className="rounded-xl bg-gray-100 dark:bg-slate-700 px-4 py-3 text-gray-600 dark:text-slate-300" aria-label="Reset"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="rounded-2xl border border-aqua-100 dark:border-aqua-900/50 bg-gradient-to-br from-aqua-50 to-ocean-50 dark:from-aqua-950/30 dark:to-ocean-950/30 p-5 sm:p-6 lg:sticky lg:top-24" aria-live="polite">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Result</h2>
        {!result ? (
          <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">Add two or more species and your tank details. The result shows shared ranges, hard conflicts, missing data and what to verify before purchase.</p>
        ) : (
          <div className="space-y-4">
            <StatusBadge status={verdictStatus(result.verdict)} label={verdictLabel(result.verdict)} />
            <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed">This is a screening result from available care data, not a guarantee. Missing data is shown as unknown, never as a pass.</p>
            <CopyResultButton text={summaryText} />
            <div className="space-y-2">
              {result.tankFactors.map((factor) => (
                <FactorRow key={factor.id} factor={factor} />
              ))}
            </div>
            <div className="space-y-2">
              {result.pairs.map((pair) => {
                const a = selected.find((s) => s.species._id === pair.speciesAId)?.species
                const b = selected.find((s) => s.species._id === pair.speciesBId)?.species
                return (
                  <details key={`${pair.speciesAId}-${pair.speciesBId}`} className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3" open={pair.verdict === "not-recommended"}>
                    <summary className="cursor-pointer text-sm font-medium text-gray-900 dark:text-slate-100">
                      {a?.name} + {b?.name} — {verdictLabel(pair.verdict)}
                    </summary>
                    <div className="mt-2 space-y-1.5">
                      {pair.factors.filter((f) => f.status !== "pass").map((factor) => <FactorRow key={factor.id} factor={factor} compact />)}
                      {pair.factors.every((f) => f.status === "pass") && <p className="text-xs text-emerald-700 dark:text-emerald-300">No conflicts found in the available care data.</p>}
                    </div>
                    <p className="mt-2 text-[11px] text-gray-500 dark:text-slate-400">Data coverage: {pair.dataCoverage}</p>
                  </details>
                )
              })}
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Data coverage</h3>
              <div className="space-y-1.5">
                {result.coverage.map((c) => (
                  <div key={c.speciesId} className="text-xs text-gray-600 dark:text-slate-300">
                    <div className="flex justify-between"><span>{c.name}</span><span>{c.score}%</span></div>
                    {c.missing.length > 0 && <p className="text-[11px] text-gray-400">Missing: {c.missing.join(", ")}</p>}
                  </div>
                ))}
              </div>
            </div>
            <CoverageNotice>
              Always verify adult size, footprint, temperature, pH and social needs on the species profile. Quarantine new fish and observe behavior; individual temperament varies.
            </CoverageNotice>
            <div className="flex flex-wrap gap-2">
              {selected.slice(0, 4).map((entry) => (
                <Link key={entry.species.slug} href={`/species/${entry.species.slug}`} className="text-xs text-aqua-700 dark:text-aqua-300 underline">{entry.species.name} profile</Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function FactorRow({ factor, compact }: { factor: { status: string; severity: string; explanation: string }; compact?: boolean }) {
  const icon = factor.status === "conflict" ? <TriangleAlert className="w-3.5 h-3.5 text-red-500 shrink-0" /> : factor.status === "caution" ? <TriangleAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" /> : factor.status === "unknown" ? <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
  return (
    <div className={`flex items-start gap-2 rounded-lg ${compact ? "text-[11px]" : "text-xs"} text-gray-600 dark:text-slate-300`}>
      {icon}
      <span>{factor.explanation}</span>
    </div>
  )
}
