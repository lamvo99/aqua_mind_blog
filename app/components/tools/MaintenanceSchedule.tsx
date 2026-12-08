"use client"

import { useEffect, useState } from "react"
import { Calendar, Download, Printer } from "lucide-react"
import {
  buildMaintenanceIcs,
  buildMaintenanceSchedule,
  frequencyLabel,
  type MaintenanceInput,
  type MaintenanceStocking,
  type MaintenanceTask,
  type MaintenanceTankType,
} from "@/lib/calculators/maintenance"
import { useTankContext } from "@/lib/tank-context"
import { ActionButtons, ResultPanel, SegmentedControl } from "./ToolForm"
import VolumeField from "./VolumeField"

const tankOptions: { value: MaintenanceTankType; label: string }[] = [
  { value: "community", label: "Community" },
  { value: "planted", label: "Planted" },
  { value: "shrimp", label: "Shrimp" },
  { value: "saltwater", label: "Saltwater" },
  { value: "reef", label: "Reef" },
]
const stockingOptions: { value: MaintenanceStocking; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "heavy", label: "Heavy" },
]

const initialInput: MaintenanceInput = {
  tankType: "community",
  volumeL: null,
  stocking: "medium",
  filterType: "hob",
}

export default function MaintenanceSchedule() {
  const [input, setInput] = useState<MaintenanceInput>(initialInput)
  const [tasks, setTasks] = useState<MaintenanceTask[] | null>(null)
  const { tank } = useTankContext()

  useEffect(() => {
    setInput((prev) => ({
      ...prev,
      volumeL: prev.volumeL ?? tank.volumeL,
      tankType:
        tank.tankType === "planted"
          ? "planted"
          : tank.tankType === "shrimp"
            ? "shrimp"
            : tank.tankType === "reef"
              ? "reef"
              : tank.tankType === "saltwater"
                ? "saltwater"
                : prev.tankType,
    }))
  }, [tank.volumeL, tank.tankType])

  const generate = () => {
    if (!input.volumeL || input.volumeL <= 0) return
    setTasks(buildMaintenanceSchedule(input))
  }

  const download = () => {
    if (!tasks) return
    const blob = new Blob([buildMaintenanceIcs(tasks)], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "aquamind-maintenance.ics"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const grouped = tasks
    ? (["daily", "weekly", "biweekly", "monthly"] as const)
        .map((frequency) => ({ frequency, items: tasks.filter((task) => task.frequency === frequency) }))
        .filter((group) => group.items.length > 0)
    : []

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <SegmentedControl
          name="maint-type"
          label="Tank type"
          options={tankOptions}
          value={input.tankType}
          onChange={(value) => {
            setInput((prev) => ({ ...prev, tankType: value }))
            setTasks(null)
          }}
        />
        <VolumeField
          id="maint-volume"
          valueL={input.volumeL}
          onChangeL={(value) => {
            setInput((prev) => ({ ...prev, volumeL: value }))
            setTasks(null)
          }}
        />
        <div className="mt-4">
          <SegmentedControl
            name="maint-stocking"
            label="Stocking level"
            options={stockingOptions}
            value={input.stocking}
            onChange={(value) => {
              setInput((prev) => ({ ...prev, stocking: value }))
              setTasks(null)
            }}
          />
        </div>
        <label className="mt-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
          Filter type
          <select
            value={input.filterType}
            onChange={(event) => {
              setInput((prev) => ({ ...prev, filterType: event.target.value as MaintenanceInput["filterType"] }))
              setTasks(null)
            }}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="sponge">Sponge</option>
            <option value="hob">Hang-on-back</option>
            <option value="internal">Internal</option>
            <option value="canister">Canister</option>
            <option value="sump">Sump</option>
            <option value="other">Other / mixed</option>
          </select>
        </label>
        <ActionButtons
          onCalculate={generate}
          onReset={() => {
            setInput(initialInput)
            setTasks(null)
          }}
          calculateLabel="Build schedule"
        />
        <p className="mt-4 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          The schedule is a starting routine, not a fixed law. Adjust water-change volume and testing frequency
          based on nitrate, livestock and plant growth.
        </p>
      </div>

      <ResultPanel emptyText="Choose the tank type, volume and stocking level to build a routine.">
        {tasks && (
          <div className="space-y-4" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Your routine</h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={download}
                  className="inline-flex items-center gap-1 rounded-lg bg-aqua-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-aqua-800"
                >
                  <Download className="h-3.5 w-3.5" /> .ics
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  aria-label="Print schedule"
                  className="rounded-lg bg-white px-2 py-1.5 text-gray-600 hover:bg-gray-50 dark:bg-slate-900/60 dark:text-slate-300"
                >
                  <Printer className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            {grouped.map((group) => (
              <div key={group.frequency}>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">
                  {frequencyLabel(group.frequency)}
                </p>
                <div className="space-y-2">
                  {group.items.map((task) => (
                    <div key={task.id} className="rounded-xl border border-aqua-100 bg-white p-3 dark:border-aqua-900/50 dark:bg-slate-900/60">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-slate-100">
                        <Calendar className="h-3.5 w-3.5 text-aqua-600" />
                        {task.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-gray-600 dark:text-slate-300">{task.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <p className="border-t border-aqua-200 pt-2 text-[11px] leading-relaxed text-gray-500 dark:text-slate-400 dark:border-aqua-800/50">
              Import the .ics into your calendar, then edit the reminder time to suit your routine.
            </p>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
