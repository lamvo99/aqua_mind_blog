"use client"

import { useState } from "react"
import { Check, Pencil, Ruler, Trash2, X } from "lucide-react"
import {
  TANK_TYPE_LABELS,
  useTankContext,
  volumeFromLiters,
  volumeToLiters,
  type TankType,
  type UnitSystem,
} from "@/lib/tank-context"

const TANK_TYPES: TankType[] = ["community", "planted", "shrimp", "saltwater", "reef", "unknown"]

export default function TankContextBar() {
  const { tank, hydrated, hasTank, updateTank, clearTank, formattedVolume, typeLabel } = useTankContext()
  const [open, setOpen] = useState(false)
  const [volume, setVolume] = useState("")
  const [type, setType] = useState<TankType>(tank.tankType)
  const [unit, setUnit] = useState<UnitSystem>(tank.unitSystem)

  if (!hydrated) return null

  const openEditor = () => {
    setVolume(tank.volumeL ? String(Math.round(volumeFromLiters(tank.volumeL, tank.unitSystem) * 10) / 10) : "")
    setType(tank.tankType)
    setUnit(tank.unitSystem)
    setOpen(true)
  }

  const switchUnit = (next: UnitSystem) => {
    if (next === unit) return
    const numeric = Number(volume)
    if (Number.isFinite(numeric) && numeric > 0) {
      const litres = volumeToLiters(numeric, unit)
      setVolume(String(Math.round(volumeFromLiters(litres, next) * 10) / 10))
    }
    setUnit(next)
  }

  const save = () => {
    const numeric = Number(volume)
    const volumeL = Number.isFinite(numeric) && numeric > 0 ? volumeToLiters(numeric, unit) : null
    updateTank({ volumeL, tankType: type, unitSystem: unit })
    setOpen(false)
  }

  return (
    <div className="mb-5 rounded-2xl border border-aqua-100 bg-aqua-50/60 px-4 py-3 dark:border-aqua-900/60 dark:bg-aqua-950/20">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm">
            <Ruler className="h-4 w-4 text-aqua-600 dark:text-aqua-400" />
            {hasTank ? (
              <span className="text-gray-700 dark:text-slate-300">
                <strong className="font-semibold text-gray-900 dark:text-slate-100">Tank:</strong>{" "}
                {formattedVolume} · {typeLabel}
              </span>
            ) : (
              <span className="text-gray-600 dark:text-slate-300">
                Set your tank once — every calculator can use it.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasTank && (
              <button
                type="button"
                onClick={clearTank}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-500 hover:bg-white hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-aqua-200 bg-white px-3 py-1.5 text-xs font-semibold text-aqua-700 hover:bg-aqua-50 dark:border-aqua-900 dark:bg-slate-800 dark:text-aqua-300 dark:hover:bg-slate-900"
            >
              <Pencil className="h-3.5 w-3.5" />
              {hasTank ? "Edit tank" : "Set tank"}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">Your tank context</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tank context"
              className="rounded-lg p-1 text-gray-500 hover:bg-white dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">
                Volume ({unit === "imperial" ? "gal" : "L"})
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                placeholder={unit === "imperial" ? "26" : "100"}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Tank type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as TankType)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {TANK_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {TANK_TYPE_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Units</span>
              <div className="inline-flex rounded-xl border border-gray-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
                {(["metric", "imperial"] as UnitSystem[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={unit === option}
                    onClick={() => switchUnit(option)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      unit === option
                        ? "bg-aqua-600 text-white"
                        : "text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-700"
                    }`}
                  >
                    {option === "metric" ? "L · cm · °C" : "gal · in · °F"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] leading-relaxed text-gray-500 dark:text-slate-400">
              Stored only in this browser. No account, no cloud sync.
            </p>
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-xl bg-aqua-700 px-4 py-2 text-xs font-semibold text-white hover:bg-aqua-800"
            >
              <Check className="h-3.5 w-3.5" />
              Save tank
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
