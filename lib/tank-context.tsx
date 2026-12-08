"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

export type TankType = "community" | "planted" | "shrimp" | "saltwater" | "reef" | "unknown"
export type UnitSystem = "metric" | "imperial"

export interface TankContext {
  volumeL: number | null
  tankType: TankType
  unitSystem: UnitSystem
  updatedAt?: string
}

const STORAGE_KEY = "aquamind_tank_context_v1"
const LITERS_PER_GALLON = 3.785411784

const DEFAULT_TANK: TankContext = {
  volumeL: null,
  tankType: "unknown",
  unitSystem: "metric",
}

const VALID_TYPES: TankType[] = ["community", "planted", "shrimp", "saltwater", "reef", "unknown"]

export const TANK_TYPE_LABELS: Record<TankType, string> = {
  community: "Community",
  planted: "Planted",
  shrimp: "Shrimp / fry",
  saltwater: "Saltwater fish-only",
  reef: "Reef",
  unknown: "Not set",
}

export function volumeToLiters(value: number, unitSystem: UnitSystem): number {
  return unitSystem === "imperial" ? value * LITERS_PER_GALLON : value
}

export function volumeFromLiters(volumeL: number, unitSystem: UnitSystem): number {
  return unitSystem === "imperial" ? volumeL / LITERS_PER_GALLON : volumeL
}

export function formatVolume(volumeL: number | null | undefined, unitSystem: UnitSystem = "metric"): string {
  if (!volumeL || !Number.isFinite(volumeL)) return "—"
  if (unitSystem === "imperial") {
    const gallons = volumeFromLiters(volumeL, "imperial")
    return `${Math.round(gallons * 10) / 10} gal`
  }
  return `${Math.round(volumeL * 10) / 10} L`
}

export function formatTemperature(celsius: number | null | undefined): string {
  if (celsius == null || !Number.isFinite(celsius)) return "—"
  return `${Math.round(celsius * 10) / 10} °C (${Math.round((celsius * 9) / 5 + 32)} °F)`
}

export function formatLength(cm: number | null | undefined): string {
  if (cm == null || !Number.isFinite(cm)) return "—"
  return `${Math.round(cm * 10) / 10} cm (${Math.round((cm / 2.54) * 10) / 10} in)`
}

function parseStored(value: string | null): TankContext | null {
  if (!value) return null
  try {
    const parsed = JSON.parse(value) as Partial<TankContext>
    const volumeL =
      typeof parsed.volumeL === "number" && Number.isFinite(parsed.volumeL) && parsed.volumeL > 0
        ? parsed.volumeL
        : null
    const tankType = VALID_TYPES.includes(parsed.tankType as TankType)
      ? (parsed.tankType as TankType)
      : "unknown"
    const unitSystem: UnitSystem = parsed.unitSystem === "imperial" ? "imperial" : "metric"
    return { volumeL, tankType, unitSystem, updatedAt: parsed.updatedAt }
  } catch {
    return null
  }
}

interface TankContextValue {
  tank: TankContext
  hydrated: boolean
  /** True once the owner has entered at least a tank volume. */
  hasTank: boolean
  updateTank: (patch: Partial<TankContext>) => void
  clearTank: () => void
  formattedVolume: string
  typeLabel: string
}

const TankContextReact = createContext<TankContextValue | null>(null)

export function TankContextProvider({ children }: { children: React.ReactNode }) {
  const [tank, setTank] = useState<TankContext>(DEFAULT_TANK)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const stored = parseStored(window.localStorage.getItem(STORAGE_KEY))
    if (stored) setTank(stored)
    setHydrated(true)
  }, [])

  const persist = useCallback((next: TankContext) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage may be unavailable (private mode/quota); the in-memory value still works.
    }
  }, [])

  const updateTank = useCallback(
    (patch: Partial<TankContext>) => {
      setTank((prev) => {
        const next: TankContext = {
          ...prev,
          ...patch,
          updatedAt: new Date().toISOString(),
        }
        persist(next)
        return next
      })
    },
    [persist]
  )

  const clearTank = useCallback(() => {
    setTank(DEFAULT_TANK)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const value = useMemo<TankContextValue>(
    () => ({
      tank,
      hydrated,
      hasTank: Boolean(tank.volumeL),
      updateTank,
      clearTank,
      formattedVolume: formatVolume(tank.volumeL, tank.unitSystem),
      typeLabel: TANK_TYPE_LABELS[tank.tankType],
    }),
    [tank, hydrated, updateTank, clearTank]
  )

  return <TankContextReact.Provider value={value}>{children}</TankContextReact.Provider>
}

const FALLBACK_TANK_CONTEXT: TankContextValue = {
  tank: DEFAULT_TANK,
  hydrated: true,
  hasTank: false,
  updateTank: () => {},
  clearTank: () => {},
  formattedVolume: "—",
  typeLabel: TANK_TYPE_LABELS.unknown,
}

export function useTankContext(): TankContextValue {
  return useContext(TankContextReact) ?? FALLBACK_TANK_CONTEXT
}

/**
 * Shared tank context is deliberately local-only: no account, no server, no
 * livestock inventory. It exists to stop users re-entering tank volume/type in
 * every calculator.
 */
export function useTankDefaults() {
  const { tank } = useTankContext()
  return {
    volumeL: tank.volumeL,
    tankType: tank.tankType,
    unitSystem: tank.unitSystem,
  }
}
