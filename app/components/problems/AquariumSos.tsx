"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, RotateCcw, ShieldAlert, Stethoscope } from "lucide-react"
import { evaluateSos, SYMPTOM_LABELS, type SosProblem } from "@/lib/tools/sos/engine"
import { SYMPTOM_GROUPS, type SosInput, type SosRecentChange, type SosSystem, type SosTankAge } from "@/lib/tools/sos/rules"
import { StatusBadge, type UtilityStatus } from "@/app/components/tools/utility/UtilityUi"

function urgencyStatus(urgency: string): UtilityStatus {
  if (urgency === "emergency" || urgency === "urgent") return "urgent"
  if (urgency === "soon") return "caution"
  return "info"
}

const STEPS = ["Symptoms", "Context", "Water readings", "Results"] as const

export default function AquariumSos({ problems }: { problems: SosProblem[] }) {
  const [step, setStep] = useState(0)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [system, setSystem] = useState<SosSystem>("freshwater")
  const [tankAge, setTankAge] = useState<SosTankAge>("mature")
  const [recentChange, setRecentChange] = useState<SosRecentChange>("none")
  const [affected, setAffected] = useState<"one" | "several" | "all" | "unknown">("unknown")
  const [onset, setOnset] = useState<"sudden" | "gradual" | "unknown">("unknown")
  const [readings, setReadings] = useState({ ammonia: "", nitrite: "", nitrate: "", ph: "", tempC: "" })
  const [result, setResult] = useState<ReturnType<typeof evaluateSos> | null>(null)

  const input: SosInput = useMemo(
    () => ({
      symptoms,
      system,
      tankAge,
      recentChange,
      affected,
      onset,
      readings: {
        ammonia: readings.ammonia === "" ? null : Number(readings.ammonia),
        nitrite: readings.nitrite === "" ? null : Number(readings.nitrite),
        nitrate: readings.nitrate === "" ? null : Number(readings.nitrate),
        ph: readings.ph === "" ? null : Number(readings.ph),
        tempC: readings.tempC === "" ? null : Number(readings.tempC),
      },
    }),
    [symptoms, system, tankAge, recentChange, affected, onset, readings]
  )

  const urgentSelected = symptoms.some((id) => ["gasping", "multiple-distressed", "contamination", "temp-failure", "electrical", "leak"].includes(id))
  const emergencyPreview = useMemo(() => (urgentSelected ? evaluateSos(input, problems) : null), [urgentSelected, input, problems])

  const finish = () => {
    setResult(evaluateSos(input, problems))
    setStep(3)
  }

  const reset = () => {
    setSymptoms([])
    setSystem("freshwater")
    setTankAge("mature")
    setRecentChange("none")
    setAffected("unknown")
    setOnset("unknown")
    setReadings({ ammonia: "", nitrite: "", nitrate: "", ph: "", tempC: "" })
    setResult(null)
    setStep(0)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-aqua-700 dark:text-aqua-300">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
          <div className="h-1.5 w-40 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="SOS progress">
            <div className="h-full gradient-bg" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>

        {step === 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-1">What are you seeing?</h2>
            <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">Select every symptom you can observe. Urgent signs are checked first.</p>
            <div className="space-y-4">
              {SYMPTOM_GROUPS.map((group) => (
                <fieldset key={group.id} className={`rounded-xl border p-3 ${group.id === "urgent" ? "border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20" : "border-gray-200 dark:border-slate-700"}`}>
                  <legend className={`px-1 text-xs font-semibold uppercase tracking-wide ${group.id === "urgent" ? "text-red-700 dark:text-red-300" : "text-gray-500 dark:text-slate-400"}`}>{group.label}</legend>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.symptoms.map((symptom) => (
                      <label key={symptom.id} className="flex items-start gap-2 text-sm text-gray-700 dark:text-slate-300">
                        <input type="checkbox" checked={symptoms.includes(symptom.id)} onChange={() => setSymptoms((prev) => prev.includes(symptom.id) ? prev.filter((id) => id !== symptom.id) : [...prev, symptom.id])} className="mt-0.5 h-4 w-4 rounded border-gray-300 text-aqua-600" />
                        {symptom.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            {urgentSelected && emergencyPreview && (
              <div className="mt-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4" role="alert">
                <h3 className="flex items-center gap-2 text-sm font-bold text-red-800 dark:text-red-200"><ShieldAlert className="w-4 h-4" /> Safe-first guidance</h3>
                <ul className="mt-2 list-disc pl-5 text-xs text-red-800 dark:text-red-200 space-y-1">
                  {emergencyPreview.matches[0]?.safeImmediateActions.slice(0, 4).map((action) => <li key={action}>{action}</li>)}
                </ul>
                <button type="button" onClick={finish} className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white">See urgent result now</button>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Tank context</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">System
                <select value={system} onChange={(e) => setSystem(e.target.value as SosSystem)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
                  <option value="freshwater">Freshwater</option>
                  <option value="saltwater">Saltwater / reef</option>
                  <option value="brackish">Brackish</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Tank age
                <select value={tankAge} onChange={(e) => setTankAge(e.target.value as SosTankAge)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
                  <option value="new">Less than 2 weeks</option>
                  <option value="young">2-6 weeks</option>
                  <option value="mature">More than 6 weeks</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Recent change
                <select value={recentChange} onChange={(e) => setRecentChange(e.target.value as SosRecentChange)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
                  <option value="none">None / unknown</option>
                  <option value="new-fish">New fish</option>
                  <option value="water-change">Water change</option>
                  <option value="medication">Medication</option>
                  <option value="filter-clean">Filter cleaning</option>
                  <option value="power-outage">Power outage</option>
                  <option value="new-decor">New decor</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Fish affected
                <select value={affected} onChange={(e) => setAffected(e.target.value as typeof affected)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
                  <option value="one">One fish</option>
                  <option value="several">Several fish</option>
                  <option value="all">All / most fish</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Onset
                <select value={onset} onChange={(e) => setOnset(e.target.value as typeof onset)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm">
                  <option value="sudden">Sudden</option>
                  <option value="gradual">Gradual</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Water readings (optional)</h2>
            <p className="mt-1 mb-4 text-sm text-gray-600 dark:text-slate-300">No test kit? Skip this step. Urgent guidance is not blocked on readings.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ["ammonia", "Ammonia / TAN (mg/L)"],
                ["nitrite", "Nitrite (mg/L)"],
                ["nitrate", "Nitrate (mg/L)"],
                ["ph", "pH"],
                ["tempC", "Temperature (C)"],
              ].map(([key, label]) => (
                <label key={key} className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  {label}
                  <input type="number" inputMode="decimal" value={readings[key as keyof typeof readings]} onChange={(e) => setReadings((prev) => ({ ...prev, [key]: e.target.value }))} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm" />
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div aria-live="polite">
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Most relevant possibilities</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-slate-300 mb-4">{result.headline}</p>
            {result.noMatch ? (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-4">
                <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-200">No specific rule matched</h3>
                <ul className="mt-2 list-disc pl-5 text-xs text-amber-800 dark:text-amber-200 space-y-1">
                  {result.genericChecks.map((check) => <li key={check}>{check}</li>)}
                </ul>
                <Link href="/problems" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-100 underline">Browse all problem guides <ArrowRight className="w-3 h-3" /></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {result.matches.slice(0, 6).map((match) => (
                  <div key={match.ruleId} className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={urgencyStatus(match.urgency)} label={match.urgency} />
                      <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">{match.title}</h3>
                      <span className="ml-auto text-[11px] font-medium text-gray-500 dark:text-slate-400">Confidence: {match.confidence}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <h4 className="font-semibold text-gray-700 dark:text-slate-200">Why it matched</h4>
                        <ul className="mt-1 list-disc pl-4 text-gray-600 dark:text-slate-300 space-y-0.5">{match.whyMatched.map((why) => <li key={why}>{why}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-700 dark:text-slate-200">Check next</h4>
                        <ul className="mt-1 list-disc pl-4 text-gray-600 dark:text-slate-300 space-y-0.5">{match.nextChecks.map((check) => <li key={check}>{check}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-700 dark:text-emerald-300">Safe immediate actions</h4>
                        <ul className="mt-1 list-disc pl-4 text-emerald-800 dark:text-emerald-200 space-y-0.5">{match.safeImmediateActions.map((action) => <li key={action}>{action}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-red-700 dark:text-red-300">Do not</h4>
                        <ul className="mt-1 list-disc pl-4 text-red-800 dark:text-red-200 space-y-0.5">{match.doNotDo.map((action) => <li key={action}>{action}</li>)}</ul>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                      {match.problem && <Link href={`/problems/${match.problem.slug}`} className="font-medium text-aqua-700 dark:text-aqua-300 underline">{match.problem.title}</Link>}
                      <Link href="/tools/aquarium-water-test-interpreter" className="font-medium text-aqua-700 dark:text-aqua-300 underline">Water Test Interpreter</Link>
                    </div>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[11px] text-gray-500">Sources</summary>
                      <ul className="mt-1 space-y-0.5">{match.sourceRefs.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-gray-500 underline">{source.label}</a></li>)}</ul>
                    </details>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-[11px] text-gray-500 dark:text-slate-400">This is not a veterinarian diagnosis and does not recommend medication or dosing. Seek qualified fish-health help for severe or persistent signs.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setStep(0)} className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 dark:bg-slate-700 px-3 py-2 text-xs font-medium"><ArrowLeft className="w-3.5 h-3.5" /> Edit answers</button>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 dark:bg-slate-700 px-3 py-2 text-xs font-medium"><RotateCcw className="w-3.5 h-3.5" /> Restart</button>
            </div>
          </div>
        )}

        {step < 3 && (
          <div className="mt-6 flex gap-2">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 dark:bg-slate-700 px-4 py-3 text-sm font-medium"><ArrowLeft className="w-4 h-4" /> Back</button>}
            {step < 2 ? (
              <button type="button" onClick={() => setStep(step + 1)} className="flex-1 rounded-xl gradient-bg px-5 py-3 text-sm font-semibold text-white">Continue <ArrowRight className="inline w-4 h-4" /></button>
            ) : (
              <button type="button" onClick={finish} className="flex-1 rounded-xl gradient-bg px-5 py-3 text-sm font-semibold text-white">See possibilities</button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-aqua-100 dark:border-aqua-900/50 bg-gradient-to-br from-aqua-50 to-ocean-50 dark:from-aqua-950/30 dark:to-ocean-950/30 p-5 lg:sticky lg:top-24">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3"><Stethoscope className="w-4 h-4 text-aqua-500" /> Your answers</h2>
        <p className="text-xs text-gray-600 dark:text-slate-300">{symptoms.length ? symptoms.map((id) => SYMPTOM_LABELS[id]).join("; ") : "No symptoms selected yet."}</p>
        <div className="mt-3 space-y-1 text-[11px] text-gray-500 dark:text-slate-400">
          <p>System: {system}</p>
          <p>Tank age: {tankAge}</p>
          <p>Recent change: {recentChange}</p>
          <p>Affected: {affected}</p>
        </div>
        <p className="mt-3 text-[11px] text-gray-500 dark:text-slate-400">Emergency guidance is shown as soon as an urgent sign is selected. Do not wait for optional readings.</p>
      </div>
    </div>
  )
}
