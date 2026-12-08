"use client"

import { NumberField } from "./ToolForm"
import { useTankContext, volumeFromLiters, volumeToLiters } from "@/lib/tank-context"

interface VolumeFieldProps {
  id: string
  label?: string
  valueL: number | null
  onChangeL: (value: number | null) => void
  error?: string
  placeholder?: string
  hint?: string
}

/**
 * Volume input that respects the shared tank unit preference while keeping
 * every calculator's internal value in litres.
 */
export default function VolumeField({
  id,
  label = "Tank volume",
  valueL,
  onChangeL,
  error,
  placeholder,
  hint,
}: VolumeFieldProps) {
  const { tank } = useTankContext()
  const unitSystem = tank.unitSystem
  const unit = unitSystem === "imperial" ? "gal" : "L"
  const displayValue =
    valueL === null || valueL === undefined
      ? ""
      : Math.round(volumeFromLiters(valueL, unitSystem) * 10) / 10

  const defaultHint =
    unitSystem === "imperial" ? "1 US gallon ≈ 3.785 L" : "Use the actual water volume, not the empty tank size"

  return (
    <NumberField
      id={id}
      label={`${label} (${unit})`}
      placeholder={placeholder ?? (unitSystem === "imperial" ? "26" : "100")}
      value={displayValue}
      onChange={(value) => {
        if (value.trim() === "") {
          onChangeL(null)
          return
        }
        const parsed = Number(value)
        if (!Number.isFinite(parsed)) {
          onChangeL(null)
          return
        }
        onChangeL(volumeToLiters(parsed, unitSystem))
      }}
      error={error}
      hint={hint ?? defaultHint}
    />
  )
}
