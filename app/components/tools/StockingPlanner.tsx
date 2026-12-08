"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle2, HelpCircle, Plus, RotateCcw, Trash2 } from "lucide-react"
import {
  screenStockingPlan,
  type StockingPlanEntry,
  type StockingPlanSpecies,
} from "@/lib/calculators/stocking-planner"
import { useTankContext } from "@/lib/tank-context"
import { NumberField, ResultPanel } from "./ToolForm"
import VolumeField from "./VolumeField"

const STORAGE_KEY = "aquamind_stocking_planner_v1"

function statusIcon(status: "pass" | "review" | "unknown") {
  if (status === "pass") return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
  if (status === "review") return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
  return <HelpCircle className="h-4 w-4 shrink-0 text-gray-400" />
}

export default function StockingPlanner({ species }: { species: StockingPlanSpecies[] }) {
  const { tank } = useTankContext()
  const [volumeL, setVolumeL] = useState<number | null>(tank.volumeL)
  const [lengthCm, setLengthCm] = useState<number | null>(null)
  const [widthCm, setWidthCm] = useState<number | null>(null)
  const [turnover, setTurnover] = useState<number | null>(null)
  const [entries, setEntries] = useState<StockingPlanEntry[]>([])
  const [query, setQuery] = useState("")
  const [result, setResult] = useState<ReturnType<typeof screenStockingPlan> | null>(null)
  const [shareState, setShareState] = useState<"idle" | "copied">("idle")

  useEffect(() => {
    if (volumeL === null && tank.volumeL) setVolumeL(tank.volumeL)
  }, [tank.volumeL, volumeL])

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const sharedVolume = Number(params.get("v"))
      const sharedSpecies = params.get("s")
      if (Number.isFinite(sharedVolume) && sharedVolume > 0) setVolumeL(sharedVolume)
      if (sharedSpecies) {
        const sharedEntries: StockingPlanEntry[] = sharedSpecies
          .split(",")
          .map((part) => {
            const [slug, rawCount] = part.split(":")
            const match = species.find((item) => item.slug === slug)
            return match ? { species: match, count: Math.max(1, Math.min(50, Number(rawCount) || 1)) } : null
          })
          .filter((entry): entry is StockingPlanEntry => entry !== null)
        if (sharedEntries.length > 0) {
          setEntries(sharedEntries)
          return
        }
      }

      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const saved = JSON.parse(raw)
      if (Array.isArray(saved?.entries)) {
        const hydrated: StockingPlanEntry[] = saved.entries
          .map((entry: any) => {
            const match = species.find((item) => item.slug === entry.slug)
            return match ? { species: match, count: Math.max(1, Math.min(50, Number(entry.count) || 1)) } : null
          })
          .filter(Boolean)
        if (hydrated.length > 0) setEntries(hydrated)
      }
      if (typeof saved?.volumeL === "number") setVolumeL(saved.volumeL)
      if (typeof saved?.lengthCm === "number") setLengthCm(saved.lengthCm)
      if (typeof saved?.widthCm === "number") setWidthCm(saved.widthCm)
      if (typeof saved?.turnover === "number") setTurnover(saved.turnover)
    } catch {
      // ignore malformed local state
    }
  }, [species])

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []
    return species
      .filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          (item.scientificName || "").toLowerCase().includes(term)
      )
      .slice(0, 8)
  }, [query, species])

  const persist = (next: {
    volumeL?: number | null
    lengthCm?: number | null
    widthCm?: number | null
    turnover?: number | null
    entries?: StockingPlanEntry[]
  }) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          volumeL,
          lengthCm,
          widthCm,
          turnover,
          entries: entries.map((entry) => ({ slug: entry.species.slug, count: entry.count })),
          ...next,
        })
      )
    } catch {
      // ignore
    }
  }

  const add = (item: StockingPlanSpecies) => {
    if (entries.some((entry) => entry.species.slug === item.slug)) return
    const next = [...entries, { species: item, count: item.groupSize?.min ?? 1 }]
    setEntries(next)
    setQuery("")
    setResult(null)
    persist({ entries: next })
  }

  const setCount = (slug: string, count: number) => {
    const next = entries.map((entry) =>
      entry.species.slug === slug ? { ...entry, count: Math.max(1, Math.min(50, count)) } : entry
    )
    setEntries(next)
    setResult(null)
    persist({ entries: next })
  }

  const remove = (slug: string) => {
    const next = entries.filter((entry) => entry.species.slug !== slug)
    setEntries(next)
    setResult(null)
    persist({ entries: next })
  }

  const calculate = () => {
    setResult(
      screenStockingPlan({
        volumeL,
        lengthCm,
        widthCm,
        filtrationTurnover: turnover,
        entries,
      })
    )
  }

  const reset = () => {
    setVolumeL(tank.volumeL)
    setLengthCm(null)
    setWidthCm(null)
    setTurnover(null)
    setEntries([])
    setResult(null)
    setQuery("")
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  const share = async () => {
    const params = new URLSearchParams()
    if (volumeL) params.set("v", String(Math.round(volumeL)))
    if (lengthCm) params.set("l", String(lengthCm))
    if (widthCm) params.set("w", String(widthCm))
    if (turnover) params.set("t", String(turnover))
    if (entries.length) params.set("s", entries.map((entry) => `${entry.species.slug}:${entry.count}`).join(","))
    const url = `${window.location.origin}/tools/stocking-planner?${params.toString()}`
    try {
      await navigator.clipboard.writeText(url)
      setShareState("copied")
      setTimeout(() => setShareState("idle"), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <VolumeField
            id="planner-stock-volume"
            valueL={volumeL}
            onChangeL={(value) => {
              setVolumeL(value)
              setResult(null)
              persist({ volumeL: value })
            }}
          />
          <NumberField
            id="planner-stock-length"
            label="Tank length (cm, optional)"
            placeholder="80"
            value={lengthCm ?? ""}
            onChange={(value) => {
              const next = value === "" ? null : Number(value)
              setLengthCm(next)
              setResult(null)
              persist({ lengthCm: next })
            }}
          />
          <NumberField
            id="planner-stock-width"
            label="Tank width (cm, optional)"
            placeholder="35"
            value={widthCm ?? ""}
            onChange={(value) => {
              const next = value === "" ? null : Number(value)
              setWidthCm(next)
              setResult(null)
              persist({ widthCm: next })
            }}
          />
          <NumberField
            id="planner-stock-turnover"
            label="Filter turnover (×/h, optional)"
            placeholder="5"
            value={turnover ?? ""}
            onChange={(value) => {
              const next = value === "" ? null : Number(value)
              setTurnover(next)
              setResult(null)
              persist({ turnover: next })
            }}
          />
        </div>

        <div className="mt-6">
          <label htmlFor="planner-species-search" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">
            Add fish
          </label>
          <input
            id="planner-species-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search common or scientific name"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {matches.length > 0 && (
            <div className="mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              {matches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => add(item)}
                  className="flex w-full items-center justify-between gap-3 border-b border-gray-100 px-3 py-2.5 text-left last:border-0 hover:bg-aqua-50 dark:border-slate-700 dark:hover:bg-aqua-950/30"
                >
                  <span>
                    <span className="block text-sm font-medium text-gray-900 dark:text-slate-100">{item.name}</span>
                    {item.scientificName && <span className="block text-xs italic text-gray-500 dark:text-slate-400">{item.scientificName}</span>}
                  </span>
                  <span className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                    {item.sizeCm ? `${item.sizeCm} cm` : "size unknown"}
                    <Plus className="h-4 w-4 text-aqua-600" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {entries.length > 0 && (
          <div className="mt-5 space-y-2">
            {entries.map((entry) => (
              <div key={entry.species.slug} className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/40">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-slate-100">{entry.species.name}</p>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    {entry.species.sizeCm ? `Adult ${entry.species.sizeCm} cm` : "Adult size unknown"}
                    {entry.species.tankSizeMinL ? ` · min ${entry.species.tankSizeMinL} L` : ""}
                  </p>
                </div>
                <label className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
                  Count
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={entry.count}
                    onChange={(event) => setCount(entry.species.slug, Number(event.target.value))}
                    className="w-14 rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => remove(entry.species.slug)}
                  aria-label={`Remove ${entry.species.name}`}
                  className="rounded-lg p-1 text-gray-400 hover:bg-white hover:text-red-500 dark:hover:bg-slate-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={calculate}
            disabled={entries.length === 0 || !volumeL}
            className="flex-1 rounded-xl bg-aqua-700 px-5 py-3 text-sm font-semibold text-white hover:bg-aqua-800 disabled:opacity-50"
          >
            Screen this stocking plan
          </button>
          <button
            type="button"
            onClick={share}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {shareState === "copied" ? "Link copied" : "Share plan"}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset stocking plan"
            className="rounded-xl bg-gray-100 px-4 py-3 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          This planner screens the data you enter. It does not calculate a safe number of fish and it does not
          replace the compatibility checker or your own observation.
        </p>
      </div>

      <ResultPanel emptyText="Add at least one species and a tank volume, then screen the plan.">
        {result && (
          <div className="space-y-4" aria-live="polite">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Adult length density</p>
              <p className="mt-1 text-3xl font-bold gradient-text">
                {result.cmPer100L !== null ? `${result.cmPer100L} cm/100 L` : "—"}
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                {result.totalAdultCm} cm total adult length · {result.reviewCount} review flag{result.reviewCount === 1 ? "" : "s"}
              </p>
            </div>
            <div className="space-y-2.5 border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              {result.checks.map((check) => (
                <div key={check.id} className="flex gap-2 text-xs leading-relaxed">
                  {statusIcon(check.status)}
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-slate-100">{check.label}</p>
                    <p className="text-gray-600 dark:text-slate-300">{check.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-aqua-200 pt-3 dark:border-aqua-800/50">
              <Link
                href="/tools/compatibility-checker"
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-aqua-700 hover:bg-aqua-50 dark:bg-slate-900/60 dark:text-aqua-300"
              >
                Check compatibility in detail →
              </Link>
            </div>
          </div>
        )}
      </ResultPanel>
    </div>
  )
}
