const LITERS_PER_GALLON = 3.785411784

function round(value: number, digits = 1): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function dualLength(cm: number | null | undefined): string | undefined {
  if (cm == null || !Number.isFinite(cm)) return undefined
  return `${round(cm)} cm (${round(cm / 2.54)} in)`
}

export function dualVolume(liters: number | null | undefined): string | undefined {
  if (liters == null || !Number.isFinite(liters)) return undefined
  return `${round(liters)} L (${round(liters / LITERS_PER_GALLON)} gal)`
}

export function dualTemperature(celsius: number | null | undefined): string | undefined {
  if (celsius == null || !Number.isFinite(celsius)) return undefined
  return `${round(celsius)} °C (${round((celsius * 9) / 5 + 32)} °F)`
}

export function dualTemperatureRange(
  min: number | null | undefined,
  max: number | null | undefined
): string | undefined {
  if (min == null && max == null) return undefined
  if (min != null && max != null) {
    return `${round(min)}–${round(max)} °C (${round((min * 9) / 5 + 32)}–${round((max * 9) / 5 + 32)} °F)`
  }
  return dualTemperature(min ?? max)
}

export function dualVolumeRange(
  min: number | null | undefined,
  max: number | null | undefined
): string | undefined {
  if (min == null && max == null) return undefined
  if (min != null && max != null) {
    return `${round(min)}–${round(max)} L (${round(min / LITERS_PER_GALLON)}–${round(max / LITERS_PER_GALLON)} gal)`
  }
  return dualVolume(min ?? max)
}

export function dualFlow(litersPerHour: number | null | undefined): string | undefined {
  if (litersPerHour == null || !Number.isFinite(litersPerHour)) return undefined
  return `${round(litersPerHour)} L/h (${round(litersPerHour / LITERS_PER_GALLON)} gph)`
}
