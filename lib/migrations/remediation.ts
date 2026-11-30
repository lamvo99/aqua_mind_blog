/**
 * Pure helpers for the audited Sanity remediation. No client calls here.
 * These functions are used by scripts/audit/remediate-data.mjs and tested
 * without touching production data.
 */

export const TAXONOMY_TARGETS: Record<string, "coral" | "pest"> = {
  "problem-coral-bleaching": "coral",
  "problem-brown-jelly-disease": "coral",
  "problem-rapid-tissue-necrosis-rtn": "coral",
  "problem-slow-tissue-necrosis-stn": "coral",
  "problem-aiptasia-infestation": "pest",
  "hydra-infestation": "pest",
  "planaria-infestation": "pest",
}

export const SLUG_FIXES: Array<{ type: string; from: string; to: string }> = [
  { type: "post", from: "Slug neocaridina-shrimp-reproduction-cycle", to: "neocaridina-shrimp-reproduction-cycle" },
  { type: "equipment", from: "co-cylinder", to: "co2-cylinder" },
]

export interface StringFix {
  slug: string
  field: "excerpt" | "description"
  from: string
  to: string
}

/**
 * Exact prose fixes confirmed by the audit. Keep this list narrow: every entry
 * must be a mechanical correction, not an editorial rewrite.
 */
export const TEXT_FIXES: StringFix[] = [
  { slug: "limnobium-laevigatum", field: "excerpt", from: "nutrient\u5438\u6536", to: "nutrient uptake" },
  { slug: "salvinia-cucullata", field: "excerpt", from: "nutrient\u5438\u6536", to: "nutrient uptake" },
  { slug: "briareum-asbestinum", field: "excerpt", from: "A encrusting", to: "An encrusting" },
  { slug: "limnophila-aromatica", field: "excerpt", from: "A aromatic", to: "An aromatic" },
  { slug: "pseudocheilinus-hexataenia", field: "excerpt", from: "on a orange body", to: "on an orange body" },
  { slug: "salarias-fasciatus", field: "excerpt", from: "lips.Active", to: "lips. Active" },
]

export const SCIENTIFIC_NAME_FIXES: Array<{ slug: string; from: string; to: string }> = [
  { slug: "alternanthera-reineckii-mini", from: "Alternanthera reineckii Mini", to: "Alternanthera reineckii 'Mini'" },
  { slug: "ludwigia-super-red", from: "Ludwigia sp. Super Red", to: "Ludwigia sp. 'Super Red'" },
  { slug: "scarlet-temple", from: "Alternanthera reineckii Rosanervig", to: "Alternanthera reineckii 'Rosanervig'" },
]

export function applyStringFix(value: unknown, from: string, to: string): { value: string; changed: boolean } {
  if (typeof value !== "string") return { value: "", changed: false }
  if (!value.includes(from)) return { value, changed: false }
  return { value: value.split(from).join(to), changed: true }
}

/** Recursively rewrite `{ _ref: dropId }` references to the keep id. */
export function replaceReferences<T>(value: T, dropId: string, keepId: string): { value: T; changed: boolean } {
  let changed = false
  const walk = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(walk)
    if (node && typeof node === "object") {
      const record = node as Record<string, unknown>
      if (record._ref === dropId) {
        changed = true
        return { ...record, _ref: keepId }
      }
      const next: Record<string, unknown> = {}
      for (const [key, child] of Object.entries(record)) next[key] = walk(child)
      return next
    }
    return node
  }
  const next = walk(value) as T
  return { value: next, changed }
}

/** Top-level keys whose JSON representation changed. */
export function changedTopLevelKeys(before: Record<string, unknown>, after: Record<string, unknown>): string[] {
  return Object.keys(after).filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
}

export function appendUnique(values: string[] | null | undefined, value: string): string[] {
  const list = Array.isArray(values) ? values : []
  return list.includes(value) ? list : [...list, value]
}

export function redirectFor(type: string, fromSlug: string, toSlug: string): { source: string; destination: string; statusCode: 301 } {
  const base =
    type === "species"
      ? "species"
      : type === "invertebrate"
        ? "invertebrates"
        : type === "problem"
          ? "problems"
          : type === "post"
            ? "posts"
            : `${type}s`
  return { source: `/${base}/${fromSlug}`, destination: `/${base}/${toSlug}`, statusCode: 301 }
}

export interface MergeInput {
  type: string
  keep: { id: string; slug: string; name: string; aliases?: string[] | null }
  drop: { id: string; slug: string; name: string; references: number }
}

export interface MergePlanOutput {
  keepPatch: { aliases: string[] }
  redirect: { source: string; destination: string; statusCode: 301 }
  deleteId: string
}

export function planMerge(merge: MergeInput): MergePlanOutput {
  return {
    keepPatch: { aliases: appendUnique(merge.keep.aliases, merge.drop.name) },
    redirect: redirectFor(merge.type, merge.drop.slug, merge.keep.slug),
    deleteId: merge.drop.id,
  }
}
