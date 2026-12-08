"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react"
import {
  decodeStrip,
  getStripBands,
  STRIP_TESTS,
  type StripTest,
} from "@/lib/calculators/test-strip"
import { ResultPanel } from "./ToolForm"

export default function TestStripDecoder() {
  const [test, setTest] = useState<StripTest>("ammonia")
  const [bandIndex, setBandIndex] = useState<number | null>(null)
  const bands = useMemo(() => getStripBands(test), [test])
  const result = bandIndex === null ? null : decodeStrip(test, bandIndex)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
          Which strip result are you reading?
          <select
            value={test}
            onChange={(event) => {
              setTest(event.target.value as StripTest)
              setBandIndex(null)
            }}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {STRIP_TESTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-300">Match the closest band on your strip chart</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {bands.map((band, index) => (
              <button
                key={band.label}
                type="button"
                aria-pressed={bandIndex === index}
                onClick={() => setBandIndex(index)}
                className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-all ${
                  bandIndex === index
                    ? "border-aqua-500 bg-aqua-50 text-aqua-800 dark:border-aqua-500 dark:bg-aqua-950/40 dark:text-aqua-200"
                    : "border-gray-200 bg-white text-gray-700 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {band.label}
                <span className="mt-0.5 block text-[10px] font-normal text-gray-500 dark:text-slate-400">{band.status}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          This decoder uses generic bands, not a specific brand&apos;s colour chart. Always read the chart that came with
          your strips, and confirm ammonia/nitrite with a liquid kit when it matters.
        </p>
      </div>

      <ResultPanel emptyText="Choose a test and the closest band from your strip chart.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{result.testLabel}</p>
              <p className="mt-1 text-3xl font-bold gradient-text">{result.band.label}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">{result.summary}</p>
            </div>
            <div className="border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Next steps</p>
              <ul className="space-y-1.5">
                {result.nextSteps.map((step) => (
                  <li key={step} className="flex gap-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
                    {result.band.status === "urgent" ? (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    ) : result.band.status === "watch" ? (
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    )}
                    {step}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              <Link
                href="/tools/aquarium-water-test-interpreter"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300"
              >
                Interpret the full set of readings →
              </Link>
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
