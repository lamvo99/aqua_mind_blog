"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react"
import {
  calculateFilterFinder,
  validateFilterFinderInput,
  type Bioload,
  type BudgetTier,
  type FilterFinderInput,
  type NoiseTolerance,
  type TankType,
} from "@/lib/calculators/filter-finder"
import { ActionButtons, ResultPanel, SegmentedControl } from "./ToolForm"
import VolumeField from "./VolumeField"
import { useTankContext, type TankType as ContextTankType } from "@/lib/tank-context"

const initialInput: FilterFinderInput = {
  volumeL: null,
  tankType: "freshwater",
  bioload: "medium",
  noise: "normal",
  budget: "medium",
}

const tankOptions: { value: TankType; label: string }[] = [
  { value: "freshwater", label: "Community" },
  { value: "planted", label: "Planted" },
  { value: "shrimp", label: "Shrimp / fry" },
  { value: "saltwater", label: "Marine" },
]

const bioloadOptions: { value: Bioload; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "heavy", label: "Heavy" },
]

const noiseOptions: { value: NoiseTolerance; label: string }[] = [
  { value: "quiet", label: "Must be quiet" },
  { value: "normal", label: "Normal noise OK" },
]

const budgetOptions: { value: BudgetTier; label: string }[] = [
  { value: "low", label: "Budget" },
  { value: "medium", label: "Mid-range" },
  { value: "high", label: "Premium" },
]

function tankTypeToFilterType(type: ContextTankType): FilterFinderInput["tankType"] {
  if (type === "planted") return "planted"
  if (type === "shrimp") return "shrimp"
  if (type === "saltwater" || type === "reef") return "saltwater"
  return "freshwater"
}

export default function FilterFinder() {
  const [input, setInput] = useState<FilterFinderInput>(initialInput)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ReturnType<typeof calculateFilterFinder> | null>(null)
  const { tank } = useTankContext()

  useEffect(() => {
    setInput((prev) => ({
      ...prev,
      volumeL: prev.volumeL ?? tank.volumeL,
      tankType: tank.tankType === "unknown" ? prev.tankType : tankTypeToFilterType(tank.tankType),
    }))
  }, [tank.volumeL, tank.tankType])

  const update = <K extends keyof FilterFinderInput>(field: K, value: FilterFinderInput[K]) => {
    setInput((prev) => ({ ...prev, [field]: value }))
    setResult(null)
  }

  const handleCalculate = () => {
    const nextErrors = validateFilterFinderInput(input)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setResult(calculateFilterFinder(input))
    } else {
      setResult(null)
    }
  }

  const reset = () => {
    setInput(initialInput)
    setErrors({})
    setResult(null)
  }

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6">
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-5 sm:p-6">
        <VolumeField
          id="filter-volume"
          valueL={input.volumeL}
          onChangeL={(value) => {
            setInput((prev) => ({ ...prev, volumeL: value }))
            setResult(null)
          }}
          error={errors.volumeL}
        />

        <div className="mt-5">
          <SegmentedControl
            name="tank-type"
            label="Tank type"
            options={tankOptions}
            value={input.tankType}
            onChange={(value) => update("tankType", value)}
          />
        </div>

        <SegmentedControl
          name="bioload"
          label="Stocking level"
          options={bioloadOptions}
          value={input.bioload}
          onChange={(value) => update("bioload", value)}
        />

        <SegmentedControl
          name="noise"
          label="Noise tolerance"
          options={noiseOptions}
          value={input.noise}
          onChange={(value) => update("noise", value)}
        />

        <SegmentedControl
          name="budget"
          label="Budget"
          options={budgetOptions}
          value={input.budget}
          onChange={(value) => update("budget", value)}
        />

        <ActionButtons onCalculate={handleCalculate} onReset={reset} calculateLabel="Recommend a filter" />

        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          This is a shortlist based on tank size, stocking and maintenance trade-offs — not a product
          endorsement. Brand availability and price vary by country.
        </p>
      </div>

      <ResultPanel emptyText="Enter your tank volume, then choose tank type, stocking level, noise tolerance and budget.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">
                {result.flowMinLh.toLocaleString()}–{result.flowMaxLh.toLocaleString()} L/h
              </div>
              <div className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Target flow ({result.turnoverMin}–{result.turnoverMax}× turnover)
              </div>
            </div>

            <div className="space-y-3">
              {result.recommendations.map((rec, index) => (
                <div
                  key={rec.type}
                  className="rounded-xl border border-aqua-100 bg-white p-4 dark:border-aqua-900/50 dark:bg-slate-900/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                      {index + 1}. {rec.type}
                    </h3>
                    <span className="rounded-full bg-aqua-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-aqua-700 dark:bg-aqua-950/60 dark:text-aqua-300">
                      {index === 0 ? "Best fit" : "Alternative"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-aqua-700 dark:text-aqua-300">{rec.summary}</p>
                  <ul className="mt-2 space-y-1">
                    {rec.why.slice(0, 3).map((reason) => (
                      <li key={reason} className="flex gap-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] leading-relaxed text-gray-500 dark:text-slate-400">
                    <strong>Watch out:</strong> {rec.watchOut}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-slate-400">
                    <strong>Maintenance:</strong> {rec.maintenance}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-white/70 p-3 text-xs leading-relaxed text-gray-600 dark:bg-slate-900/60 dark:text-slate-300">
              <strong className="text-gray-900 dark:text-slate-100">Media plan:</strong> {result.mediaPlan}
            </div>

            {result.warning && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {result.warning}
              </div>
            )}

            <div className="space-y-2 border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              <Link
                href="/posts/different-types-of-aquarium-filters-pros-and-cons"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
              >
                Read the full filter comparison
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/tools/pump-flow"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
              >
                Check pump and filter flow
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/problems/filter-crash"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
              >
                Filter crashed? Triage it now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
