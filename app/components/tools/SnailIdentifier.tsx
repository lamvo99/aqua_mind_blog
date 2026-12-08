"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react"
import {
  identifySnail,
  SNAIL_OPTIONS,
  type SnailAppearance,
} from "@/lib/calculators/snail-identifier"
import { ActionButtons, ResultPanel } from "./ToolForm"

export default function SnailIdentifier() {
  const [appearance, setAppearance] = useState<SnailAppearance | null>(null)
  const [result, setResult] = useState<ReturnType<typeof identifySnail> | null>(null)
  const [error, setError] = useState("")

  const identify = () => {
    if (!appearance) {
      setError("Choose the description that matches the snail")
      return
    }
    setError("")
    setResult(identifySnail(appearance))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <fieldset>
          <legend className="mb-3 text-sm font-medium text-gray-700 dark:text-slate-300">What does the shell look like?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SNAIL_OPTIONS.map((option) => {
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
                  <span className="mt-0.5 block text-xs leading-relaxed text-gray-500 dark:text-slate-400">{option.hint}</span>
                </button>
              )
            })}
          </div>
          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
        </fieldset>

        <ActionButtons
          onCalculate={identify}
          onReset={() => {
            setAppearance(null)
            setResult(null)
            setError("")
          }}
          calculateLabel="Identify snail"
        />
        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          Shell shape is a starting point. Colour, size, behaviour and where the snail lives help confirm the
          identification.
        </p>
      </div>

      <ResultPanel emptyText="Choose the closest shell description, then identify the snail.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">Most likely</p>
              <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-slate-100">{result.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-slate-300">{result.summary}</p>
              <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                result.status === "beneficial"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : result.status === "pest"
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                    : "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300"
              }`}>
                {result.status}
              </span>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">What to do</h3>
              <ul className="mt-1.5 space-y-1">
                {result.whatToDo.map((step) => (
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
              {result.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300"
                >
                  {link.label} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
