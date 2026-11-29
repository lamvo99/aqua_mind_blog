import { SOS_RULES, SYMPTOM_GROUPS, type SosInput, type SosRule, type SosUrgency } from "./rules"

export interface SosProblem {
  _id: string
  title: string
  slug: { current: string }
  excerpt?: string | null
  symptomsText?: string | null
  category?: string | null
}

export interface SosMatch {
  ruleId: string
  title: string
  urgency: SosUrgency
  confidence: "strong" | "possible" | "limited"
  matchedSymptoms: string[]
  whyMatched: string[]
  nextChecks: string[]
  safeImmediateActions: string[]
  doNotDo: string[]
  problem?: { title: string; slug: string }
  sourceRefs: { label: string; url: string }[]
}

export interface SosResult {
  matches: SosMatch[]
  emergency: boolean
  noMatch: boolean
  headline: string
  genericChecks: string[]
}

export const SYMPTOM_LABELS: Record<string, string> = Object.fromEntries(
  SYMPTOM_GROUPS.flatMap((group) => group.symptoms.map((symptom) => [symptom.id, symptom.label]))
)

const URGENCY_RANK: Record<SosUrgency, number> = { emergency: 0, urgent: 1, soon: 2, routine: 3 }

function contextMatches(rule: SosRule, input: SosInput): boolean {
  if (rule.systemTypes && !rule.systemTypes.includes(input.system)) return false
  if (rule.tankAges && !rule.tankAges.includes(input.tankAge)) return false
  if (rule.recentChanges && !rule.recentChanges.includes(input.recentChange)) return false
  if (rule.affected && !rule.affected.includes(input.affected)) return false
  if (rule.onsets && !rule.onsets.includes(input.onset)) return false
  if (rule.parameter && !rule.parameter(input.readings)) return false
  return true
}

function findProblem(rule: SosRule, problems: SosProblem[]): SosMatch["problem"] | undefined {
  const keywords = rule.problemKeywords.map((keyword) => keyword.toLowerCase())
  for (const problem of problems) {
    // Only link when the editorial title names the issue; keyword matches in
    // excerpts/symptoms produced misleading links (e.g. flukes for gasping).
    const text = problem.title.toLowerCase()
    if (keywords.some((keyword) => text.includes(keyword))) {
      return { title: problem.title, slug: problem.slug.current }
    }
  }
  return undefined
}

const GENERIC_CHECKS = [
  "Confirm the filter/return and aeration are operating.",
  "Test ammonia and nitrite promptly, and check temperature and pH.",
  "Review any recent new fish, water change, medication or filter cleaning.",
  "If multiple fish are distressed or dying, treat it as urgent and seek qualified fish-health help.",
]

export function evaluateSos(input: SosInput, problems: SosProblem[]): SosResult {
  const selected = new Set(input.symptoms)
  const matches: SosMatch[] = []
  for (const rule of SOS_RULES) {
    const matched = rule.symptomIds.filter((id) => selected.has(id))
    if (matched.length === 0) continue
    if (!contextMatches(rule, input)) continue
    const problem = findProblem(rule, problems)
    matches.push({
      ruleId: rule.id,
      title: rule.title,
      urgency: rule.urgency,
      confidence: rule.confidence,
      matchedSymptoms: matched,
      whyMatched: [
        ...rule.whyMatched,
        `Matched symptoms: ${matched.map((id) => SYMPTOM_LABELS[id] || id).join("; ")}.`,
      ],
      nextChecks: rule.nextChecks,
      safeImmediateActions: rule.safeImmediateActions,
      doNotDo: rule.doNotDo,
      problem,
      sourceRefs: rule.sourceRefs,
    })
  }

  matches.sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || b.matchedSymptoms.length - a.matchedSymptoms.length)
  const emergency = matches.some((match) => match.urgency === "emergency")
  const noMatch = matches.length === 0
  const headline = emergency
    ? "Urgent signs selected. Read the safe-first actions now; do not wait for optional test results."
    : noMatch
      ? "No specific rule matched these answers. Use the safe general checks and browse the problem guides."
      : "Review the most relevant possibilities, what matched and what to check next."

  return { matches, emergency, noMatch, headline, genericChecks: GENERIC_CHECKS }
}
