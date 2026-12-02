/**
 * SPEC 24 — QA detector for legacy evidence markers.
 *
 * `(E1)`-style markers are unresolved identifiers, not citations. This module
 * only detects and reports them. It must never map, rewrite, remove or resolve
 * them to S1–S9.
 */

export const UNRESOLVED_MARKER_PATTERN = /\((E\d+)(?::[^)]*)?\)/g

export interface UnresolvedMarker {
  marker: string
  index: number
  context: string
}

export interface UnresolvedMarkerRecord {
  id: string
  markers: string[]
  fields: string[]
}

function textFromPortableText(value: unknown): string {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  return value
    .map((block: any) => {
      if (!block || typeof block !== 'object') return ''
      if (Array.isArray(block.children)) {
        return block.children.map((child: any) => (typeof child?.text === 'string' ? child.text : '')).join('')
      }
      return ''
    })
    .filter(Boolean)
    .join('\n')
}

export function findUnresolvedMarkers(text: string): UnresolvedMarker[] {
  if (!text) return []
  const results: UnresolvedMarker[] = []
  const pattern = new RegExp(UNRESOLVED_MARKER_PATTERN.source, 'g')
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text)) !== null) {
    const start = Math.max(0, match.index - 40)
    const end = Math.min(text.length, match.index + match[0].length + 40)
    results.push({
      marker: match[1],
      index: match.index,
      context: text.slice(start, end).replace(/\s+/g, ' ').trim(),
    })
  }
  return results
}

export function scanRecordForUnresolvedMarkers(
  record: Record<string, unknown>,
  id = String(record._id || record.slug || 'unknown')
): UnresolvedMarkerRecord {
  const markers = new Set<string>()
  const fields = new Set<string>()
  for (const [key, value] of Object.entries(record)) {
    const text = textFromPortableText(value)
    if (!text) continue
    const found = findUnresolvedMarkers(text)
    if (found.length === 0) continue
    fields.add(key)
    for (const item of found) markers.add(item.marker)
  }
  return { id, markers: Array.from(markers).sort(), fields: Array.from(fields).sort() }
}

export function collectUnresolvedMarkers(records: Record<string, unknown>[]): UnresolvedMarkerRecord[] {
  return records
    .map((record) => scanRecordForUnresolvedMarkers(record))
    .filter((record) => record.markers.length > 0)
}

export function summarizeUnresolvedMarkers(records: Record<string, unknown>[]): {
  recordsWithMarkers: number
  totalMarkers: number
  markers: string[]
} {
  const found = collectUnresolvedMarkers(records)
  const markers = new Set<string>()
  for (const record of found) for (const marker of record.markers) markers.add(marker)
  return {
    recordsWithMarkers: found.length,
    totalMarkers: found.reduce((total, record) => total + record.markers.length, 0),
    markers: Array.from(markers).sort(),
  }
}
