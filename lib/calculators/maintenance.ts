export type MaintenanceTankType = "community" | "planted" | "shrimp" | "saltwater" | "reef"
export type MaintenanceStocking = "light" | "medium" | "heavy"
export type MaintenanceFrequency = "daily" | "weekly" | "biweekly" | "monthly"

export interface MaintenanceInput {
  tankType: MaintenanceTankType
  volumeL: number | null
  stocking: MaintenanceStocking
  filterType: "sponge" | "hob" | "internal" | "canister" | "sump" | "other"
}

export interface MaintenanceTask {
  id: string
  title: string
  detail: string
  frequency: MaintenanceFrequency
  /** iCalendar RRULE value, e.g. FREQ=WEEKLY;INTERVAL=1 */
  rule: string
}

const FREQUENCY_LABEL: Record<MaintenanceFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  monthly: "Monthly",
}

export function frequencyLabel(frequency: MaintenanceFrequency): string {
  return FREQUENCY_LABEL[frequency]
}

export function buildMaintenanceSchedule(input: MaintenanceInput): MaintenanceTask[] {
  const volume = input.volumeL ?? 0
  const heavy = input.stocking === "heavy"
  const tasks: MaintenanceTask[] = [
    {
      id: "observe",
      title: "Observe livestock and equipment",
      detail: "Look for gasping, hiding, appetite changes, leaks, unusual noise or temperature drift.",
      frequency: "daily",
      rule: "FREQ=DAILY;INTERVAL=1",
    },
    {
      id: "water-change",
      title: "Water change",
      detail:
        input.tankType === "reef"
          ? "Change roughly 10–20% with matched salinity and temperature."
          : input.tankType === "shrimp"
            ? "Change roughly 10–20% with matched temperature and GH/KH."
            : heavy
              ? "Change roughly 30–50%, or increase frequency, based on nitrate trend."
              : "Change roughly 20–30% with matched temperature and dechlorinator.",
      frequency: "weekly",
      rule: "FREQ=WEEKLY;INTERVAL=1",
    },
    {
      id: "test",
      title: "Test water",
      detail:
        input.tankType === "reef"
          ? "Test alkalinity, calcium, magnesium, nitrate and phosphate; log the results."
          : "Test ammonia, nitrite, nitrate and pH; log the results. Add GH/KH for shrimp.",
      frequency: "weekly",
      rule: "FREQ=WEEKLY;INTERVAL=1",
    },
    {
      id: "glass",
      title: "Clean glass and remove debris",
      detail: "Wipe the glass, remove obvious detritus and check plant leaves for algae.",
      frequency: "weekly",
      rule: "FREQ=WEEKLY;INTERVAL=1",
    },
  ]

  if (input.tankType === "planted" || input.tankType === "reef") {
    tasks.push({
      id: "top-off",
      title: "Top off evaporation",
      detail:
        input.tankType === "reef"
          ? "Top off with RO/DI water; do not use saltwater for evaporation replacement."
          : "Top off with dechlorinated water or RO/DI; keep the water line stable.",
      frequency: "daily",
      rule: "FREQ=DAILY;INTERVAL=1",
    })
  }

  if (input.tankType === "planted") {
    tasks.push({
      id: "trim",
      title: "Trim and replant",
      detail: "Trim fast growth, remove dead leaves and replant cuttings where useful.",
      frequency: "biweekly",
      rule: "FREQ=WEEKLY;INTERVAL=2",
    })
    tasks.push({
      id: "fertilise",
      title: "Check fertiliser and CO₂",
      detail: "Review plant growth, algae and CO₂ stability; adjust gradually rather than changing everything at once.",
      frequency: "weekly",
      rule: "FREQ=WEEKLY;INTERVAL=1",
    })
  }

  if (input.tankType === "reef") {
    tasks.push({
      id: "salt-mix",
      title: "Mix and check saltwater",
      detail: "Mix to the target salinity, aerate and confirm with a calibrated refractometer.",
      frequency: "weekly",
      rule: "FREQ=WEEKLY;INTERVAL=1",
    })
  }

  const filterDetail =
    input.filterType === "sponge"
      ? "Rinse the sponge in old tank water; never use tap water."
      : input.filterType === "canister"
        ? "Rinse the prefilter; service the main biological media only every 4–8 weeks in old tank water."
        : input.filterType === "sump"
          ? "Clean the filter sock and check the return pump; trim macroalgae if present."
          : "Rinse mechanical media in old tank water; do not replace all biological media at once."
  tasks.push({
    id: "filter",
    title: "Service the filter",
    detail: filterDetail,
    frequency: input.filterType === "sump" ? "weekly" : "biweekly",
    rule: input.filterType === "sump" ? "FREQ=WEEKLY;INTERVAL=1" : "FREQ=WEEKLY;INTERVAL=2",
  })

  tasks.push({
    id: "equipment",
    title: "Check heater, pump and thermometer",
    detail: "Confirm the heater is responding, clean the impeller if flow drops, and compare the heater dial with a separate thermometer.",
    frequency: "monthly",
    rule: "FREQ=MONTHLY;INTERVAL=1",
  })

  if (volume >= 200) {
    tasks.push({
      id: "large-tank",
      title: "Inspect seams, stand and large equipment",
      detail: "Check for salt creep, leaks, stand movement and tubing wear on a larger system.",
      frequency: "monthly",
      rule: "FREQ=MONTHLY;INTERVAL=1",
    })
  }

  return tasks
}

function icsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;")
}

/**
 * Build a calendar file with recurring maintenance tasks. The first occurrence
 * starts tomorrow at 09:00 UTC; users can edit the time after importing.
 */
export function buildMaintenanceIcs(tasks: MaintenanceTask[], start = new Date()): string {
  const first = new Date(start)
  first.setUTCDate(first.getUTCDate() + 1)
  first.setUTCHours(9, 0, 0, 0)
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AquaMind//Maintenance Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:AquaMind Maintenance",
  ]
  for (const task of tasks) {
    const end = new Date(first.getTime() + 30 * 60 * 1000)
    lines.push(
      "BEGIN:VEVENT",
      `UID:${task.id}-${first.getTime()}@aquamind.life`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${icsDate(first)}`,
      `DTEND:${icsDate(end)}`,
      `RRULE:${task.rule}`,
      `SUMMARY:${icsEscape(`AquaMind: ${task.title}`)}`,
      `DESCRIPTION:${icsEscape(task.detail)}`,
      "END:VEVENT"
    )
  }
  lines.push("END:VCALENDAR")
  return `${lines.join("\r\n")}\r\n`
}
