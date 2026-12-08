"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import {
  findPlants,
  type PlantCandidate,
  type PlantCo2,
  type PlantDifficulty,
  type PlantFinderInput,
  type PlantLight,
  type PlantMatch,
  type PlantPlacement,
} from "@/lib/calculators/plant-finder"
import { ActionButtons, ResultPanel, SegmentedControl } from "./ToolForm"

const initialInput: PlantFinderInput = {
  light: "medium",
  co2: "low",
  difficulty: "beginner",
  placement: "any",
}

const lightOptions: { value: PlantLight; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]
const co2Options: { value: PlantCo2; label: string }[] = [
  { value: "none", label: "No CO₂" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]
const difficultyOptions: { value: PlantDifficulty; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
]
const placementOptions: { value: PlantPlacement; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "foreground", label: "Foreground" },
  { value: "midground", label: "Midground" },
  { value: "background", label: "Background" },
  { value: "floating", label: "Floating" },
]

export default function PlantFinder({ plants }: { plants: PlantCandidate[] }) {
  const [input, setInput] = useState<PlantFinderInput>(initialInput)
  const [result, setResult] = useState<PlantMatch[] | null>(null)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <SegmentedControl
          name="plant-light"
          label="Your light level"
          options={lightOptions}
          value={input.light}
          onChange={(value) => {
            setInput((prev) => ({ ...prev, light: value }))
            setResult(null)
          }}
        />
        <SegmentedControl
          name="plant-co2"
          label="CO₂ available"
          options={co2Options}
          value={input.co2}
          onChange={(value) => {
            setInput((prev) => ({ ...prev, co2: value }))
            setResult(null)
          }}
        />
        <SegmentedControl
          name="plant-difficulty"
          label="Experience level"
          options={difficultyOptions}
          value={input.difficulty}
          onChange={(value) => {
            setInput((prev) => ({ ...prev, difficulty: value }))
            setResult(null)
          }}
        />
        <SegmentedControl
          name="plant-placement"
          label="Where should it go?"
          options={placementOptions}
          value={input.placement}
          onChange={(value) => {
            setInput((prev) => ({ ...prev, placement: value }))
            setResult(null)
          }}
        />
        <ActionButtons
          onCalculate={() => setResult(findPlants(plants, input))}
          onReset={() => {
            setInput(initialInput)
            setResult(null)
          }}
          calculateLabel="Find plants"
        />
        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          Results are ranked from the published plant care fields. Light and CO₂ labels are broad categories, not
          PAR measurements; confirm the plant&apos;s needs before buying.
        </p>
      </div>

      <ResultPanel emptyText="Choose your light, CO₂ and placement, then find matching plants.">
        {result && (
          <div className="space-y-3" aria-live="polite">
            {result.length === 0 && <p className="text-sm text-gray-500 dark:text-slate-400">No matching plants found.</p>}
            {result.map((match) => (
              <div key={match.plant.id} className="rounded-xl border border-aqua-100 bg-white p-3 dark:border-aqua-900/50 dark:bg-slate-900/60">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/plants/${match.plant.slug}`} className="text-sm font-bold text-gray-900 hover:text-aqua-700 dark:text-slate-100 dark:hover:text-aqua-300">
                    {match.plant.name}
                  </Link>
                  <span className="rounded-full bg-aqua-50 px-2 py-0.5 text-[10px] font-semibold text-aqua-700 dark:bg-aqua-950/60 dark:text-aqua-300">
                    {match.plant.difficulty || "—"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-gray-500 dark:text-slate-400">
                  {match.plant.light || "light unknown"} · CO₂ {match.plant.co2 || "unknown"} · {match.plant.placement || "placement unknown"}
                </p>
                <ul className="mt-2 space-y-1">
                  {match.reasons.slice(0, 3).map((reason) => (
                    <li key={reason} className="flex gap-1.5 text-[11px] leading-relaxed text-gray-600 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                      {reason}
                    </li>
                  ))}
                </ul>
                <Link href={`/plants/${match.plant.slug}`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-aqua-700 dark:text-aqua-300">
                  Care profile <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
