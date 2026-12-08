"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle2 } from "lucide-react"
import { calculateHeater, validateHeaterInput, type HeaterInput } from "@/lib/calculators/heater"
import { useTankContext } from "@/lib/tank-context"
import { ActionButtons, NumberField, ResultPanel, SegmentedControl } from "./ToolForm"
import VolumeField from "./VolumeField"

const initialInput: HeaterInput = {
  volumeL: null,
  roomTempC: 20,
  targetTempC: 25,
  covered: true,
}

export default function HeaterCalculator() {
  const [input, setInput] = useState<HeaterInput>(initialInput)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ReturnType<typeof calculateHeater> | null>(null)
  const { tank } = useTankContext()

  useEffect(() => {
    if (input.volumeL === null && tank.volumeL) {
      setInput((prev) => ({ ...prev, volumeL: tank.volumeL }))
    }
  }, [tank.volumeL, input.volumeL])

  const setNum = (field: "roomTempC" | "targetTempC", value: string) => {
    setInput((prev) => ({ ...prev, [field]: value === "" ? null : Number(value) }))
    setResult(null)
  }

  const calculate = () => {
    const nextErrors = validateHeaterInput(input)
    setErrors(nextErrors)
    setResult(Object.keys(nextErrors).length === 0 ? calculateHeater(input) : null)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <VolumeField
            id="heater-volume"
            valueL={input.volumeL}
            onChangeL={(value) => {
              setInput((prev) => ({ ...prev, volumeL: value }))
              setResult(null)
            }}
            error={errors.volumeL}
          />
          <NumberField
            id="heater-room"
            label="Room temperature (°C)"
            placeholder="20"
            value={input.roomTempC ?? ""}
            onChange={(value) => setNum("roomTempC", value)}
            error={errors.roomTempC}
          />
          <NumberField
            id="heater-target"
            label="Target water temperature (°C)"
            placeholder="25"
            value={input.targetTempC ?? ""}
            onChange={(value) => setNum("targetTempC", value)}
            error={errors.targetTempC}
            hint="Tropical community tanks often run around 24–26 °C"
          />
        </div>
        <div className="mt-4">
          <SegmentedControl
            name="heater-cover"
            label="Tank covered?"
            options={[
              { value: "yes", label: "Covered" },
              { value: "no", label: "Open top" },
            ]}
            value={input.covered ? "yes" : "no"}
            onChange={(value) => {
              setInput((prev) => ({ ...prev, covered: value === "yes" }))
              setResult(null)
            }}
          />
        </div>
        <ActionButtons onCalculate={calculate} onReset={() => { setInput(initialInput); setErrors({}); setResult(null) }} calculateLabel="Estimate heater size" />
        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          Heater sizing depends on room insulation, air movement, lid, substrate and how often the room changes.
          Treat the result as a starting range and use a thermostat plus a separate thermometer.
        </p>
      </div>

      <ResultPanel emptyText="Enter the tank volume and temperatures to estimate a heater range.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Suggested heater</p>
              <p className="mt-1 text-3xl font-bold gradient-text">
                {result.lowWatts}–{result.highWatts} W
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                About {result.suggestedWatts} W midpoint · ΔT {result.deltaC} °C
              </p>
            </div>
            <div className="space-y-2 border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              {result.notes.map((note) => (
                <p key={note} className="flex gap-2 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
                  {note.includes("never") || note.includes("Do not") ? (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  )}
                  {note}
                </p>
              ))}
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
