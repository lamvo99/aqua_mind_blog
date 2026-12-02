import { describe, expect, it } from 'vitest'
import { interpretReefCompatibility } from '@/lib/coral-reef-compatibility'

describe('coral reef compatibility interpretation', () => {
  it('treats a boolean plus meaning as interpreted, not merely legacy', () => {
    const yes = interpretReefCompatibility({ reefCompatibility: true, reefSafetyMeaning: 'With caution around soft corals.' })
    expect(yes).toMatchObject({ source: 'INTERPRETED', confirmed: true, flag: true })
    expect(yes?.label).toContain('Yes')
    expect(yes?.detail).toBe('With caution around soft corals.')

    const no = interpretReefCompatibility({ reefCompatibility: false, reefSafetyMeaning: 'May eat sessile invertebrates.' })
    expect(no).toMatchObject({ source: 'INTERPRETED', confirmed: true, flag: false })
    expect(no?.label).toContain('No')
  })

  it('never confirms reef safety from a legacy boolean alone', () => {
    const yes = interpretReefCompatibility({ reefCompatibility: true })
    expect(yes).toMatchObject({ source: 'LEGACY_BOOLEAN', confirmed: false, flag: true })
    expect(yes?.label).toContain('Legacy flag: Yes')
    expect(yes?.label).toContain('meaning not established')
    expect(yes?.detail).toContain('not a confirmed reef-safety conclusion')

    const no = interpretReefCompatibility({ reefCompatibility: false })
    expect(no).toMatchObject({ source: 'LEGACY_BOOLEAN', confirmed: false, flag: false })
    expect(no?.label).toContain('Legacy flag: No')
    expect(no?.detail).toContain('not a confirmed reef-safety conclusion')
  })

  it('does not invent a yes/no flag when only a meaning is present', () => {
    const note = interpretReefCompatibility({ reefCompatibility: null, reefSafetyMeaning: 'Reef-safe only under specific conditions.' })
    expect(note).toMatchObject({ source: 'NOTE_ONLY', confirmed: false, flag: null })
    expect(note?.label).toContain('no confirmed reef-safe flag')
    expect(note?.label).not.toMatch(/^Yes|^No/)
  })

  it('returns nothing when both values are absent', () => {
    expect(interpretReefCompatibility({})).toBeNull()
    expect(interpretReefCompatibility({ reefCompatibility: null, reefSafetyMeaning: '   ' })).toBeNull()
  })
})
