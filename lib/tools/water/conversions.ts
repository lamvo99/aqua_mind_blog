export function cToF(c: number): number {
  return c * 9 / 5 + 32
}

export function fToC(f: number): number {
  return (f - 32) * 5 / 9
}

export function lToUsGal(l: number): number {
  return l / 3.785411784
}

export function usGalToL(gal: number): number {
  return gal * 3.785411784
}

/** Nitrate expressed as NO3 from nitrate-nitrogen (NO3-N). */
export function nitrateNToNitrate(n: number): number {
  return n * 4.43
}

/** Nitrate-nitrogen (NO3-N) from nitrate expressed as NO3. */
export function nitrateToNitrateN(no3: number): number {
  return no3 / 4.43
}

/** Nitrite expressed as NO2 from nitrite-nitrogen (NO2-N). */
export function nitriteNToNitrite(n: number): number {
  return n * 3.29
}

export function nitriteToNitriteN(no2: number): number {
  return no2 / 3.29
}

export function isFinitePositive(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}

export function round(value: number, digits = 2): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function formatReading(value: number, unit: string): string {
  return `${round(value, 3)} ${unit}`
}
