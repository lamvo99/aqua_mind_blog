"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react"
import {
  ALGAE_OPTIONS,
  identifyAlgae,
  type AlgaeAppearance,
  type AlgaeTankAge,
} from "@/lib/calculators/algae-identifier"
import { ActionButtons, ResultPanel, SegmentedControl } from "./ToolForm"

const ageOptions: { value: AlgaeTankAge; label: string }[] = [
  { value: "new", label: "New (<8 weeks)" },
  { value: "established", label: "Established" },
  { value: "reef", label: "Reef / marine" },
]

export default function AlgaeIdentifier() {
  const [appearance, setAppearance] = useState<AlgaeAppearance | null>(null)
  const [tankAge, setTankAge] = useState<AlgaeTankAge>("established")
  const [result, setResult] = useState<ReturnType<typeof identifyAlgae> | null>(null)
  const [error, setError] = useState("")

  const handleIdentify = () => {
    if (!appearance) {
      setError("Choose the description that matches what you see")
      setResult(null)
      return
    }
    setError("")
    setResult(identifyAlgae({ appearance, tankAge }))
  }

  const reset = () => {
    setAppearance(null)
    setTankAge("established")
    setResult(null)
    setError("")
  }

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6">
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-5 sm:p-6">
        <fieldset>
          <legend className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">
            What does it look like?
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ALGAE_OPTIONS.map((option) => {
              const selected = appearance === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setAppearance(option.value)
                    setResult(null)
                    setError("")
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? "border-aqua-500 bg-aqua-50 dark:border-aqua-500 dark:bg-aqua-950/40"
                      : "border-gray-200 bg-white hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-aqua-800"
                  }`}
                >
                  <span className="block text-sm font-semibold text-gray-900 dark:text-slate-100">{option.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                    {option.hint}
                  </span>
                </button>
              )
            })}
          </div>
          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
        </fieldset>

        <div className="mt-5">
          <SegmentedControl
            name="tank-age"
            label="How old is the tank?"
            options={ageOptions}
            value={tankAge}
            onChange={(value) => {
              setTankAge(value)
              setResult(null)
            }}
          />
        </div>

        <ActionButtons onCalculate={handleIdentify} onReset={reset} calculateLabel="Identify algae" />

        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          This is a visual triage aid. Confirm the cause with water tests and a close look at the growth
          before treating the tank.
        </p>
      </div>

      <ResultPanel emptyText="Pick the closest description and the tank age, then press Identify algae.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">
                Most likely
              </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-slate-100">{result.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-slate-300">{result.summary}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Likely causes
              </h3>
              <ul className="mt-1.5 space-y-1">
                {result.causes.map((cause) => (
                  <li key={cause} className="flex gap-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-aqua-500" />
                    {cause}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                First steps
              </h3>
              <ul className="mt-1.5 space-y-1">
                {result.firstSteps.map((step) => (
                  <li key={step} className="flex gap-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            {result.caution && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {result.caution}
              </div>
            )}

            <div className="space-y-2 border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              {result.article && (
                <Link
                  href={result.article.href}
                  className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
                >
                  {result.article.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {result.problem && (
                <Link
                  href={result.problem.href}
                  className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
                >
                  {result.problem.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              <Link
                href="/tools/aquarium-water-test-interpreter"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300 dark:hover:bg-slate-900"
              >
                Interpret your water test results
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
