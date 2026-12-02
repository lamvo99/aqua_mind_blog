import overlayData from './spec28-overlay.json'
import coreCompletionData from './core-completion-overlay.json'

export type Spec28OverlayType = 'species' | 'plant' | 'coral' | 'invertebrate' | 'equipment' | 'problem'

export interface Spec28OverlayEntry {
  type: Spec28OverlayType
  slug: string
  recordId: string
  disposition: 'REMEDIATED'
  rationale: string
  sourceIds: string[]
  fields: Record<string, unknown>
  heldFields?: string[]
  provenance?: string
}

export interface Spec28Overlay {
  spec: string
  status: string
  productionWrites: boolean
  note: string
  entries: Spec28OverlayEntry[]
}

export const SPEC28_OVERLAY = overlayData as Spec28Overlay
export const CORE_COMPLETION_OVERLAY = coreCompletionData as Spec28Overlay

const overlayIndex = new Map<string, Spec28OverlayEntry>(
  SPEC28_OVERLAY.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry])
)
const coreCompletionIndex = new Map<string, Spec28OverlayEntry>(
  CORE_COMPLETION_OVERLAY.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry])
)

export function getSpec28OverlayEntry(type: Spec28OverlayType, slug?: string | null): Spec28OverlayEntry | undefined {
  if (!slug) return undefined
  return overlayIndex.get(`${type}:${slug}`)
}

export function getCoreCompletionOverlayEntry(type: Spec28OverlayType, slug?: string | null): Spec28OverlayEntry | undefined {
  if (!slug) return undefined
  return coreCompletionIndex.get(`${type}:${slug}`)
}

/**
 * Apply the local SPEC28 overlay and then the additive Core Completion overlay.
 *
 * Field values are replaced wholesale (portable text arrays and source objects
 * are complete replacements, not deep merges). The Core Completion overlay never
 * duplicates a SPEC28 field; it fills remaining gaps such as aliases, knowledge
 * bodies and species SEO/difficulty context. The input record is never mutated.
 */
export function applySpec28Overlay<T extends Record<string, any>>(type: Spec28OverlayType, record: T | null | undefined): T | null {
  if (!record) return record ?? null
  const slug = record.slug?.current ?? record.slugCurrent
  const overlay = getSpec28OverlayEntry(type, slug)
  const core = getCoreCompletionOverlayEntry(type, slug)
  if (!overlay && !core) return record
  const next: Record<string, any> = { ...record }
  if (overlay) {
    for (const [field, value] of Object.entries(overlay.fields)) next[field] = value
  }
  if (core) {
    for (const [field, value] of Object.entries(core.fields)) next[field] = value
  }
  return next as T
}

export function applySpec28OverlayList<T extends Record<string, any>>(
  type: Spec28OverlayType,
  records: T[] | null | undefined
): T[] {
  if (!Array.isArray(records)) return []
  return records.map((record) => applySpec28Overlay(type, record) as T)
}
