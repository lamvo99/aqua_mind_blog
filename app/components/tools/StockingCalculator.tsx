"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react"
import {
  screenStocking,
  validateStockingInput,
  type StockingInput,
} from "@/lib/calculators/stocking"
import { ActionButtons, NumberField, ResultPanel, ResultRow } from "./ToolForm"
import VolumeField from "./VolumeField"
import { useTankContext } from "@/lib/tank-context"

const initialInput: StockingInput = {
  volumeL: null,
  fishCount: null,
  adultCm: null,
  tankLengthCm: null,
  groupSize: null,
  schooling: false,
  filtrationTurnover: null,
}

const statusStyles = {
  pass: "text-emerald-700 dark:text-emerald-300",
  review: "text-amber-700 dark:text-amber-300",
  unknown: "text-gray-500 dark:text-slate-400",
}

function StatusIcon({ status }: { status: "pass" | "review" | "unknown" }) {
  if (status === "pass") return <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" aria-hidden="true" />
  if (status === "review") return <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
  return <HelpCircle className="w-4 h-4 shrink-0 text-gray-400" aria-hidden="true" />
}

export default function StockingCalculator() {
  const [input, setInput] = useState<StockingInput>(initialInput)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ReturnType<typeof screenStocking> | null>(null)
  const { tank } = useTankContext()

  useEffect(() => {
    if (input.volumeL === null && tank.volumeL) {
      setInput((prev) => ({ ...prev, volumeL: tank.volumeL }))
    }
  }, [tank.volumeL, input.volumeL])

  const setNum = (field: "volumeL" | "fishCount" | "adultCm" | "tankLengthCm" | "groupSize" | "filtrationTurnover", value: string) => {
    const parsed = value === "" ? null : Number(value)
    setInput((prev) => ({ ...prev, [field]: parsed }))
    setResult(null)
  }

  const handleCalculate = () => {
    const errs = validateStockingInput(input)
    setErrors(errs)
    if (Object.keys(errs).length === 0) {
      setResult(screenStocking(input))
    } else {
      setResult(null)
    }
  }

  const reset = () => {
    setInput(initialInput)
    setErrors({})
    setResult(null)
  }

  const statusText =
    result?.status === "review"
      ? "Review the flagged checks before buying"
      : result?.status === "insufficient-data"
        ? "Some data is unknown"
        : result?.status === "no-red-flags"
          ? "No red flags in the entered data"
          : null

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6">
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-5 sm:p-6">
        <VolumeField
          id="stock-volume"
          valueL={input.volumeL}
          onChangeL={(value) => {
            setInput((prev) => ({ ...prev, volumeL: value }))
            setResult(null)
          }}
          error={errors.volumeL}
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            id="stock-count"
            label="Number of fish"
            placeholder="8"
            value={input.fishCount ?? ""}
            onChange={(v) => setNum("fishCount", v)}
            error={errors.fishCount}
          />
          <NumberField
            id="stock-size"
            label="Average adult size (cm)"
            placeholder="4"
            value={input.adultCm ?? ""}
            onChange={(v) => setNum("adultCm", v)}
            error={errors.adultCm}
          />
          <NumberField
            id="stock-length"
            label="Tank length (cm, optional)"
            placeholder="80"
            value={input.tankLengthCm ?? ""}
            onChange={(v) => setNum("tankLengthCm", v)}
            error={errors.tankLengthCm}
          />
          <NumberField
            id="stock-turnover"
            label="Filter turnover (×/h, optional)"
            placeholder="5"
            value={input.filtrationTurnover ?? ""}
            onChange={(v) => setNum("filtrationTurnover", v)}
            error={errors.filtrationTurnover}
          />
          <NumberField
            id="stock-group"
            label="Planned group size (optional)"
            placeholder="6"
            value={input.groupSize ?? ""}
            onChange={(v) => setNum("groupSize", v)}
            error={errors.groupSize}
          />
          <label className="flex items-start gap-2 self-end pb-2 text-sm text-gray-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(input.schooling)}
              onChange={(event) => {
                setInput((prev) => ({ ...prev, schooling: event.target.checked }))
                setResult(null)
              }}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-aqua-600 focus:ring-aqua-500"
            />
            Schooling species
          </label>
        </div>
        <ActionButtons onCalculate={handleCalculate} onReset={reset} calculateLabel="Screen stocking" />
      </div>

      <ResultPanel emptyText="Enter the tank and fish data, then screen the plan. This is not a fish-count guarantee.">
        {result && (
          <div className="space-y-3">
            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">{statusText}</div>
              <div className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                {result.reviewCount} review · {result.unknownCount} unknown
              </div>
            </div>

            {result.totalAdultLengthCm !== null && (
              <div className="border-t border-aqua-200 dark:border-aqua-800/50 pt-3 text-xs text-gray-600 dark:text-slate-300 space-y-1">
                <ResultRow label="Total adult length" value={`${result.totalAdultLengthCm} cm`} strong />
                {result.litersPerFish !== null && <ResultRow label="Litres per fish" value={`${result.litersPerFish} L`} />}
              </div>
            )}

            <ul className="space-y-2 border-t border-aqua-200 dark:border-aqua-800/50 pt-3">
              {result.checks.map((check) => (
                <li key={check.id} className="flex items-start gap-2">
                  <StatusIcon status={check.status} />
                  <div>
                    <div className={`text-xs font-semibold ${statusStyles[check.status]}`}>{check.label}</div>
                    <div className="text-xs leading-relaxed text-gray-600 dark:text-slate-300">{check.detail}</div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-aqua-200 dark:border-aqua-800/50 pt-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Assumptions</div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] text-gray-500 dark:text-slate-400">
                {result.assumptions.map((assumption) => (
                  <li key={assumption}>{assumption}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
