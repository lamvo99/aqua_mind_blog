"use client"

import { useMemo, useState } from "react"
import { RotateCcw } from "lucide-react"
import { interpretWater } from "@/lib/tools/water/interpreter"
import type { ReadingBasis, SpeciesWaterRange, TankStage, WaterReading, WaterSystem } from "@/lib/tools/water/types"
import { CopyResultButton, StatusBadge, type UtilityStatus } from "./utility/UtilityUi"

const SYSTEMS: { value: WaterSystem; label: string }[] = [
  { value: "freshwater-community", label: "Freshwater community" },
  { value: "freshwater-planted", label: "Freshwater planted" },
  { value: "brackish", label: "Brackish" },
  { value: "saltwater-fish", label: "Saltwater fish-only" },
  { value: "reef", label: "Reef" },
  { value: "unknown", label: "Other / unknown" },
]

const STAGES: { value: TankStage; label: string }[] = [
  { value: "cycling", label: "Cycling / new" },
  { value: "established", label: "Established" },
  { value: "disrupted", label: "Recently disrupted" },
  { value: "unknown", label: "Unknown" },
]

function statusFor(value: string): UtilityStatus {
  if (value === "outside-profile") return "urgent"
  if (value === "potential-concern") return "caution"
  if (value === "within-profile") return "good"
  return "unknown"
}

export default function WaterTestInterpreter({ species }: { species: SpeciesWaterRange[] }) {
  const [system, setSystem] = useState<WaterSystem>("freshwater-community")
  const [stage, setStage] = useState<TankStage>("established")
  const [method, setMethod] = useState<"liquid" | "strip" | "digital" | "lab" | "unknown">("liquid")
  const [selectedSpecies, setSelectedSpecies] = useState<string[]>([])
  const [values, setValues] = useState<Record<string, string>>({})
  const [bases, setBases] = useState<Record<string, ReadingBasis>>({ ammonia: "TAN", nitrite: "as-ion", nitrate: "as-ion" })
  const [tempUnit, setTempUnit] = useState<"C" | "F">("C")
  const [salinityUnit, setSalinityUnit] = useState<"sg" | "ppt">("sg")
  const [result, setResult] = useState<ReturnType<typeof interpretWater> | null>(null)
  const [error, setError] = useState("")

  const isMarine = system === "saltwater-fish" || system === "reef"
  const isReef = system === "reef"
  const isBrackish = system === "brackish"
  const speciesRanges = useMemo(() => species.filter((s) => selectedSpecies.includes(s.slug)), [species, selectedSpecies])

  const setValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setResult(null)
  }

  const calculate = () => {
    const readings: WaterReading[] = []
    let invalid = false
    const add = (parameter: WaterReading["parameter"], key: string, unit: string, basis?: ReadingBasis) => {
      const raw = values[key]
      if (raw == null || raw.trim() === "") return
      const value = Number(raw)
      if (!Number.isFinite(value) || value < 0) {
        setError(`Enter a valid non-negative value for ${parameter}.`)
        invalid = true
        return
      }
      readings.push({ parameter, value, unit, basis, method })
    }
    setError("")
    add("temperature", "temperature", tempUnit)
    add("ph", "ph", "pH")
    add("ammonia", "ammonia", "mg/L", bases.ammonia)
    add("nitrite", "nitrite", "mg/L", bases.nitrite)
    add("nitrate", "nitrate", "mg/L", bases.nitrate)
    add("gh", "gh", "dGH")
    add("salinity", "salinity", salinityUnit === "sg" ? "SG" : "ppt")
    add("alkalinity", "alkalinity", "dKH")
    add("calcium", "calcium", "mg/L")
    add("magnesium", "magnesium", "mg/L")
    add("phosphate", "phosphate", "mg/L")
    add("oxygen", "oxygen", "mg/L")
    if (invalid) return
    if (readings.length === 0) {
      setError("Enter at least one water reading.")
      return
    }
    setResult(interpretWater({ system, stage, readings, species: speciesRanges }))
  }

  const reset = () => {
    setValues({})
    setResult(null)
    setError("")
    setSelectedSpecies([])
    setStage("established")
    setMethod("liquid")
  }

  const summary = result ? `${result.headline} ${result.interpretations.map((i) => `${i.label}: ${i.status}`).join("; ")}` : ""

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6">
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Aquarium type
            <select value={system} onChange={(e) => { setSystem(e.target.value as WaterSystem); setResult(null) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              {SYSTEMS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Tank stage
            <select value={stage} onChange={(e) => { setStage(e.target.value as TankStage); setResult(null) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
            Test method
            <select value={method} onChange={(e) => { setMethod(e.target.value as typeof method); setResult(null) }} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
              <option value="liquid">Liquid kit</option>
              <option value="strip">Test strip</option>
              <option value="digital">Digital meter</option>
              <option value="lab">Lab</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
        </div>

        <div className="mt-4">
          <label htmlFor="water-species" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Species context (optional, up to 3)</label>
          <select
            id="water-species"
            multiple
            value={selectedSpecies}
            onChange={(e) => { setSelectedSpecies(Array.from(e.target.selectedOptions).map((o) => o.value).slice(0, 3)); setResult(null) }}
            className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm h-28"
          >
            {species.map((s) => <option key={s._id} value={s.slug}>{s.name}</option>)}
          </select>
          <p className="mt-1 text-xs text-gray-500">Hold Ctrl/Cmd to select up to three species. Their published ranges are compared without averaging.</p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex gap-2">
            <label className="flex-1 text-sm font-medium text-gray-700 dark:text-slate-300">
              Temperature
              <input type="number" inputMode="decimal" value={values.temperature || ""} onChange={(e) => setValue("temperature", e.target.value)} placeholder="e.g. 25" className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
            </label>
            <select aria-label="Temperature unit" value={tempUnit} onChange={(e) => setTempUnit(e.target.value as "C" | "F")} className="mt-6 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-sm">
              <option value="C">C</option>
              <option value="F">F</option>
            </select>
          </div>
          <ReadingField label="pH" value={values.ph || ""} onChange={(v) => setValue("ph", v)} placeholder="e.g. 7.2" />
          <ReadingField label="Ammonia (mg/L)" value={values.ammonia || ""} onChange={(v) => setValue("ammonia", v)} placeholder="e.g. 0" basis={bases.ammonia} onBasis={(b) => setBases({ ...bases, ammonia: b })} />
          <ReadingField label="Nitrite (mg/L)" value={values.nitrite || ""} onChange={(v) => setValue("nitrite", v)} placeholder="e.g. 0" basis={bases.nitrite} onBasis={(b) => setBases({ ...bases, nitrite: b })} />
          <ReadingField label="Nitrate (mg/L)" value={values.nitrate || ""} onChange={(v) => setValue("nitrate", v)} placeholder="e.g. 10" basis={bases.nitrate} onBasis={(b) => setBases({ ...bases, nitrate: b })} />
          <ReadingField label="GH (dGH, optional)" value={values.gh || ""} onChange={(v) => setValue("gh", v)} placeholder="e.g. 8" />
          {(isMarine || isBrackish) && (
            <div className="flex gap-2">
              <label className="flex-1 text-sm font-medium text-gray-700 dark:text-slate-300">
                Salinity
                <input type="number" inputMode="decimal" value={values.salinity || ""} onChange={(e) => setValue("salinity", e.target.value)} placeholder={salinityUnit === "sg" ? "e.g. 1.024" : "e.g. 35"} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
              </label>
              <select aria-label="Salinity unit" value={salinityUnit} onChange={(e) => setSalinityUnit(e.target.value as "sg" | "ppt")} className="mt-6 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-sm">
                <option value="sg">SG</option>
                <option value="ppt">ppt</option>
              </select>
            </div>
          )}
          {isReef && (
            <>
              <ReadingField label="Alkalinity (dKH)" value={values.alkalinity || ""} onChange={(v) => setValue("alkalinity", v)} placeholder="e.g. 8" />
              <ReadingField label="Calcium (mg/L)" value={values.calcium || ""} onChange={(v) => setValue("calcium", v)} placeholder="e.g. 420" />
              <ReadingField label="Magnesium (mg/L)" value={values.magnesium || ""} onChange={(v) => setValue("magnesium", v)} placeholder="e.g. 1300" />
              <ReadingField label="Phosphate (mg/L)" value={values.phosphate || ""} onChange={(v) => setValue("phosphate", v)} placeholder="e.g. 0.03" />
            </>
          )}
          <ReadingField label="Dissolved oxygen (mg/L, optional)" value={values.oxygen || ""} onChange={(v) => setValue("oxygen", v)} placeholder="e.g. 7" />
        </div>

        {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={calculate} className="flex-1 rounded-xl gradient-bg px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Interpret readings</button>
          <button type="button" onClick={reset} aria-label="Reset" className="rounded-xl bg-gray-100 dark:bg-slate-700 px-4 py-3 text-gray-600 dark:text-slate-300"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="rounded-2xl border border-aqua-100 dark:border-aqua-900/50 bg-gradient-to-br from-aqua-50 to-ocean-50 dark:from-aqua-950/30 dark:to-ocean-950/30 p-5 sm:p-6 lg:sticky lg:top-24" aria-live="polite">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Interpretation</h2>
        {!result ? (
          <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">Enter the readings you have. Missing values are left unknown; the tool never invents a pass.</p>
        ) : (
          <div className="space-y-3">
            <StatusBadge status={result.urgency === "urgent" ? "urgent" : result.urgency === "caution" ? "caution" : result.urgency === "routine" ? "good" : "unknown"} label={result.urgency === "urgent" ? "Urgent review" : result.urgency === "caution" ? "Review" : result.urgency === "routine" ? "Within bands" : "Not enough data"} />
            <p className="text-sm text-gray-700 dark:text-slate-200 leading-relaxed">{result.headline}</p>
            <CopyResultButton text={summary} />
            <div className="space-y-2">
              {result.interpretations.map((item) => (
                <details key={item.parameter} className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3" open={item.status === "outside-profile" || item.status === "potential-concern"}>
                  <summary className="cursor-pointer text-sm font-medium text-gray-900 dark:text-slate-100 flex items-center gap-2">
                    <StatusBadge status={statusFor(item.status)} label={item.label} />
                    <span className="ml-auto text-xs text-gray-500">{item.entered}</span>
                  </summary>
                  <p className="mt-2 text-xs text-gray-600 dark:text-slate-300 leading-relaxed">{item.explanation}</p>
                  <ul className="mt-2 list-disc pl-4 text-[11px] text-gray-500 dark:text-slate-400 space-y-1">
                    {item.nextChecks.map((check) => <li key={check}>{check}</li>)}
                  </ul>
                </details>
              ))}
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-slate-900/40 p-3">
              <h3 className="text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1.5">Priority next steps</h3>
              <ul className="list-disc pl-4 text-xs text-gray-600 dark:text-slate-300 space-y-1">
                {result.priorityNextSteps.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-slate-400">These readings alone cannot diagnose disease. Ammonia toxicity depends on pH, temperature, species and exposure time.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function ReadingField({
  label,
  value,
  onChange,
  placeholder,
  basis,
  onBasis,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  basis?: ReadingBasis
  onBasis?: (basis: ReadingBasis) => void
}) {
  return (
    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
      {label}
      <input type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
      {basis && onBasis && (
        <select aria-label={`${label} basis`} value={basis} onChange={(e) => onBasis(e.target.value as ReadingBasis)} className="mt-1 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs">
          <option value="as-ion">as ion (NO3/NO2)</option>
          <option value="as-nitrogen">as nitrogen (N)</option>
          <option value="TAN">TAN (ammonia)</option>
          <option value="NH3">NH3</option>
          <option value="unknown">Unknown basis</option>
        </select>
      )}
    </label>
  )
}
