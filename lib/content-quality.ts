/**
 * Read-only editorial data-quality rules shared by the audit script and tests.
 *
 * Nothing here mutates Sanity. The scanner classifies findings as hard publish
 * blockers (encoding, missing display name, invalid slug) or editorial review
 * warnings (taxonomy, scientific-name syntax, prose patterns) so a report can
 * be reviewed before any migration is approved.
 */

export type QualitySeverity = "blocker" | "review" | "info"

export interface QualityIssue {
  code: string
  severity: QualitySeverity
  field: string
  message: string
  match?: string
}

export interface QualityRecord {
  _id?: string
  _type?: string
  name?: string | null
  title?: string | null
  scientificName?: string | null
  slug?: string | null
  category?: string | null
  excerpt?: string | null
  description?: string | null
}

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/
// Mojibake produced when UTF-8 is decoded as Windows-1252.
const MOJIBAKE = /(?:\u00c3[\u0080-\u00bf]|\u00e2\u20ac[\u0080-\u00bf\u2013\u2014\u2018-\u201d\u00a6]|\u00e2\u201a[\u0080-\u00bf\u201a-\u201e]|\u00c2[\u00a0-\u00bf])/
const MISSING_SPACE_AFTER_PERIOD = /[a-z]\.[A-Z]/
// "a unique", "a user", "a one-off" are correct English; only flag a/e/i/o.
const A_BEFORE_VOWEL = /\b[Aa] [aeioAEIO]/

export const REDUNDANT_SLUG_PREFIXES = [
  "plant-",
  "coral-",
  "equip-",
  "equipment-",
  "problem-",
  "fish-",
  "invert-",
  "invertebrate-",
] as const

const PREFIXES_BY_TYPE: Record<string, string[]> = {
  coral: ["coral-"],
  plant: ["plant-"],
  equipment: ["equip-", "equipment-"],
  problem: ["problem-"],
  species: ["fish-"],
  invertebrate: ["invert-", "invertebrate-"],
}

/** Text-level encoding and prose checks. */
export function scanEditorialText(text: string | null | undefined, field = "text"): QualityIssue[] {
  if (typeof text !== "string" || !text.trim()) return []
  const issues: QualityIssue[] = []

  const cjk = text.match(CJK)
  if (cjk) {
    issues.push({
      code: "cjk-in-english",
      severity: "blocker",
      field,
      message: "CJK characters appear in an English editorial field.",
      match: cjk[0],
    })
  }

  const mojibake = text.match(MOJIBAKE)
  if (mojibake) {
    issues.push({
      code: "mojibake",
      severity: "blocker",
      field,
      message: "Text contains Windows-1252/UTF-8 mojibake such as a double-encoded em dash or CO2 subscript.",
      match: mojibake[0],
    })
  }

  if (MISSING_SPACE_AFTER_PERIOD.test(text)) {
    issues.push({
      code: "missing-space-after-period",
      severity: "review",
      field,
      message: "A lowercase word is followed by a period and a capital letter without a space.",
      match: text.match(MISSING_SPACE_AFTER_PERIOD)?.[0],
    })
  }

  if (A_BEFORE_VOWEL.test(text)) {
    issues.push({
      code: "article-a-before-vowel",
      severity: "review",
      field,
      message: 'Possible grammar issue: "a" before a vowel sound.',
      match: text.match(A_BEFORE_VOWEL)?.[0],
    })
  }

  return issues
}

/**
 * Scientific-name syntax: genus capitalised, species epithet lowercase.
 * Allows sp./spp./cf., hybrid markers and a trailing authority-free form.
 */
export function auditScientificName(value: string | null | undefined, field = "scientificName"): QualityIssue[] {
  if (typeof value !== "string" || !value.trim()) return []
  const name = value.trim()
  const issues: QualityIssue[] = []

  const match = name.match(/^([A-Z][a-zA-Z-]+)\s+(.+)$/)
  let valid = false
  if (match) {
    const rest = match[2].trim()
    if (/^(?:cf\.|sp\.|spp\.)\s*\S*$/.test(rest)) {
      // Genus-level identification such as "Palythoa spp." or "Xenia sp."
      valid = true
    } else {
      const withoutQualifier = rest.replace(/^(?:cf\.|sp\.|spp\.)\s+/, "")
      const epithet = withoutQualifier.split(/\s+/)[0] || ""
      valid =
        /^[a-z][a-zA-Z'’-]*$/.test(epithet) ||
        /^'[^']+'$/.test(withoutQualifier.trim())
    }
  }

  if (!valid) {
    issues.push({
      code: "scientific-name-syntax",
      severity: "review",
      field,
      message: "Scientific name does not start with a capitalised genus and a lowercase species epithet.",
      match: name,
    })
  }

  return issues
}

/** Slug syntax, redundant collection prefixes and known malformed values. */
export function auditSlug(
  value: string | null | undefined,
  field = "slug",
  entityType?: string
): QualityIssue[] {
  if (typeof value !== "string" || !value.trim()) {
    return [
      {
        code: "missing-slug",
        severity: "blocker",
        field,
        message: "Record has no slug and cannot be published as a detail page.",
      },
    ]
  }
  const slug = value.trim()
  const issues: QualityIssue[] = []

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    issues.push({
      code: "invalid-slug",
      severity: "blocker",
      field,
      message: "Slug must be lowercase ASCII words separated by single hyphens.",
      match: slug,
    })
  }

  const candidates = (entityType && PREFIXES_BY_TYPE[entityType]) || REDUNDANT_SLUG_PREFIXES
  const prefix = candidates.find((candidate) => slug.startsWith(candidate))
  if (prefix) {
    issues.push({
      code: "redundant-slug-prefix",
      severity: "review",
      field,
      message: `Slug repeats the collection prefix "${prefix}"; the route already provides the collection.`,
      match: slug,
    })
  }

  if (slug === "co-cylinder" || slug.includes("co-cylinder")) {
    issues.push({
      code: "malformed-co2-slug",
      severity: "review",
      field,
      message: "CO₂ slug lost its subscript/number; prefer a stable ASCII form such as co2-cylinder.",
      match: slug,
    })
  }

  return issues
}

const CORAL_PROBLEM_TERMS = [
  "brown jelly",
  "coral bleaching",
  "bleaching",
  "rtn",
  "stn",
  "rapid tissue necrosis",
  "slow tissue necrosis",
]
const PEST_PROBLEM_TERMS = ["aiptasia", "hydra", "planaria", "flatworm", "bristleworm", "majano"]

/**
 * The audit found coral disease and pest guides stored under the Algae
 * category. This is a review warning, not an automatic rewrite: a human must
 * confirm the intended taxonomy before migrating.
 */
export function auditProblemCategory(
  title: string | null | undefined,
  category: string | null | undefined,
  field = "category"
): QualityIssue[] {
  const normalized = (category || "").toLowerCase()
  const haystack = (title || "").toLowerCase()
  if (normalized !== "algae") return []

  if (CORAL_PROBLEM_TERMS.some((term) => haystack.includes(term))) {
    return [
      {
        code: "coral-problem-labelled-algae",
        severity: "review",
        field,
        message: "Coral-health problem is labelled Algae; confirm and migrate to the coral-health category.",
        match: title || undefined,
      },
    ]
  }
  if (PEST_PROBLEM_TERMS.some((term) => haystack.includes(term))) {
    return [
      {
        code: "pest-problem-labelled-algae",
        severity: "review",
        field,
        message: "Pest guide is labelled Algae; confirm and migrate to the pests category.",
        match: title || undefined,
      },
    ]
  }
  return []
}

/** Case-insensitive, semantic ordering for pH Crash / pH Drift style titles. */
export function compareProblemTitles(a: string, b: string): number {
  return a.localeCompare(b, "en", { sensitivity: "base", numeric: true })
}

/** Missing display name is a hard blocker for cards, search and detail pages. */
export function auditDisplayName(record: QualityRecord): QualityIssue[] {
  const name = (record.name || record.title || "").trim()
  if (name) return []
  return [
    {
      code: "missing-display-name",
      severity: "blocker",
      field: "name",
      message: "Record has no display name; cards would render blank or fall back to an icon.",
    },
  ]
}

/** Run every record-level rule and de-duplicate identical findings. */
export function auditRecord(record: QualityRecord): QualityIssue[] {
  const issues: QualityIssue[] = [
    ...auditDisplayName(record),
    ...auditSlug(record.slug, "slug", record._type),
    ...auditScientificName(record.scientificName),
    ...auditProblemCategory(record.title || record.name, record.category),
  ]

  const textFields: Array<[string, string | null | undefined]> = [
    ["name", record.name],
    ["title", record.title],
    ["excerpt", record.excerpt],
    ["description", record.description],
  ]
  for (const [field, value] of textFields) {
    issues.push(...scanEditorialText(value, field))
  }

  const seen = new Set<string>()
  return issues.filter((issue) => {
    const key = `${issue.code}|${issue.field}|${issue.match || ""}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function summarizeIssues(issues: QualityIssue[]) {
  return {
    total: issues.length,
    blockers: issues.filter((issue) => issue.severity === "blocker").length,
    review: issues.filter((issue) => issue.severity === "review").length,
    info: issues.filter((issue) => issue.severity === "info").length,
  }
}
