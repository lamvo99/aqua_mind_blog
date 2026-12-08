export interface HeaterInput {
  volumeL: number | null
  roomTempC: number | null
  targetTempC: number | null
  covered: boolean
}

export interface HeaterResult {
  deltaC: number
  lowWatts: number
  highWatts: number
  suggestedWatts: number
  notes: string[]
}

/**
 * Heater sizing is an estimate, not a guarantee. The common hobby baseline is
 * roughly 1 W per litre for a 5 °C rise; larger rises and uncovered tanks need
 * more. Always use a thermostat and a separate thermometer.
 */
export function calculateHeater(input: HeaterInput): HeaterResult {
  const volume = input.volumeL ?? 0
  const room = input.roomTempC ?? 20
  const target = input.targetTempC ?? 25
  const deltaC = Math.max(0, target - room)
  const base = (volume * deltaC) / 5
  const coverFactor = input.covered ? 1 : 1.25
  const lowWatts = Math.round((base * 0.8 * coverFactor) / 5) * 5
  const highWatts = Math.round((base * 1.4 * coverFactor) / 5) * 5
  const suggestedWatts = Math.round(((lowWatts + highWatts) / 2) / 5) * 5

  const notes = [
    "Use a thermostat-controlled heater and a separate thermometer; never rely on the dial alone.",
    "For tanks over roughly 200 L, two smaller heaters can provide redundancy and better heat distribution.",
    "Keep the heater in flow, not in a dead corner, and unplug it during a water change if it could be exposed.",
  ]
  if (!input.covered) notes.push("An uncovered tank loses heat faster; the upper end of the range is more appropriate.")
  if (deltaC > 10) notes.push("A rise above 10 °C is a large load; consider room heating or two heaters rather than one oversized unit.")
  if (deltaC <= 0) notes.push("Target temperature must be above room temperature for a heater to run.")

  return { deltaC, lowWatts, highWatts, suggestedWatts, notes }
}

export function validateHeaterInput(input: HeaterInput): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.volumeL === null || !Number.isFinite(input.volumeL) || input.volumeL <= 0) {
    errors.volumeL = "Enter a tank volume greater than zero"
  }
  if (input.roomTempC === null || !Number.isFinite(input.roomTempC)) {
    errors.roomTempC = "Enter the room temperature"
  }
  if (input.targetTempC === null || !Number.isFinite(input.targetTempC)) {
    errors.targetTempC = "Enter the target temperature"
  }
  if (
    input.roomTempC !== null &&
    input.targetTempC !== null &&
    Number.isFinite(input.roomTempC) &&
    Number.isFinite(input.targetTempC) &&
    input.targetTempC <= input.roomTempC
  ) {
    errors.targetTempC = "Target must be above room temperature"
  }
  return errors
}
