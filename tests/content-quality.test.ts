import { describe, it, expect } from 'vitest'
import {
  scanEditorialText,
  auditScientificName,
  auditSlug,
  auditProblemCategory,
  auditDisplayName,
  auditRecord,
  compareProblemTitles,
  summarizeIssues,
} from '@/lib/content-quality'

const mojibake = (...codes: number[]) => String.fromCharCode(...codes)

describe('content quality — encoding and prose', () => {
  it('flags CJK characters in English editorial text as a blocker', () => {
    const issues = scanEditorialText('Frogbit absorbs nutrient 吸收 quickly.', 'excerpt')
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ code: 'cjk-in-english', severity: 'blocker', field: 'excerpt' })
  })

  it('flags UTF-8 read as Windows-1252 mojibake as a blocker', () => {
    // "CO₂" and an em dash double-encoded as Windows-1252.
    const text = `CO${mojibake(0xe2, 0x201a, 0x201a)} and ${mojibake(0xe2, 0x20ac, 0x201d)}`
    const codes = scanEditorialText(text).map((issue) => issue.code)
    expect(codes).toContain('mojibake')
    expect(scanEditorialText(text)[0].severity).toBe('blocker')
  })

  it('does not flag legitimate accents or units', () => {
    expect(scanEditorialText('Température 24 °C; pH 6.8; 30 cm.')).toEqual([])
  })

  it('flags a lower-case word glued to a new sentence as review', () => {
    const issues = scanEditorialText('It has orange lips.Active fish may nip.')
    expect(issues.some((issue) => issue.code === 'missing-space-after-period')).toBe(true)
  })

  it('flags "a" before a vowel as review', () => {
    const issues = scanEditorialText('It has a orange body.')
    expect(issues.some((issue) => issue.code === 'article-a-before-vowel')).toBe(true)
  })

  it('does not flag "a unique" before a consonant sound', () => {
    expect(scanEditorialText('A unique aquascape with a user-friendly layout.')).toEqual([])
  })

  it('ignores empty and non-string values', () => {
    expect(scanEditorialText('')).toEqual([])
    expect(scanEditorialText(null)).toEqual([])
    expect(scanEditorialText(undefined)).toEqual([])
  })
})

describe('content quality — scientific names', () => {
  it('accepts canonical binomials and qualifiers', () => {
    expect(auditScientificName('Betta splendens')).toEqual([])
    expect(auditScientificName('Pocillopora damicornis')).toEqual([])
    expect(auditScientificName('Caridina cf. dennerli')).toEqual([])
    expect(auditScientificName('Palythoa spp.')).toEqual([])
    expect(auditScientificName('Xenia sp.')).toEqual([])
    expect(auditScientificName('Anubias barteri var. nana')).toEqual([])
    expect(auditScientificName("Microsorum pteropus 'Narrow'")).toEqual([])
    expect(auditScientificName("Rotala sp. h'ra")).toEqual([])
    expect(auditScientificName('Alternanthera reineckii')).toEqual([])
  })

  it('flags a capitalised species epithet for review', () => {
    const issues = auditScientificName('Rotala Macrandra')
    expect(issues.some((issue) => issue.code === 'scientific-name-syntax' || issue.code === 'scientific-name-capitalisation')).toBe(true)
    expect(issues[0].severity).toBe('review')
  })

  it('flags a single-word or malformed name', () => {
    expect(auditScientificName('Pavona cactusis').some((issue) => issue.code === 'scientific-name-syntax')).toBe(false)
    expect(auditScientificName('Duckweed').some((issue) => issue.code === 'scientific-name-syntax')).toBe(true)
  })
})

describe('content quality — slugs', () => {
  it('accepts clean lowercase slugs', () => {
    expect(auditSlug('neocaridina-davidi')).toEqual([])
    expect(auditSlug('co2-cylinder')).toEqual([])
  })

  it('treats missing and invalid slugs as blockers', () => {
    expect(auditSlug(null)[0]).toMatchObject({ code: 'missing-slug', severity: 'blocker' })
    expect(auditSlug('Plant With Spaces')[0]).toMatchObject({ code: 'invalid-slug', severity: 'blocker' })
    expect(auditSlug('double--hyphen')[0].code).toBe('invalid-slug')
  })

  it('flags redundant collection prefixes and malformed CO2 slugs for review', () => {
    expect(auditSlug('plant-java-fern')[0]).toMatchObject({ code: 'redundant-slug-prefix', severity: 'review' })
    expect(auditSlug('problem-high-nitrate', 'slug', 'problem')[0].code).toBe('redundant-slug-prefix')
    expect(auditSlug('fish-gasping-surface', 'slug', 'problem')).toEqual([])
    expect(auditSlug('co-cylinder')[0].code).toBe('malformed-co2-slug')
  })
})

describe('content quality — problem taxonomy', () => {
  it('flags coral disease stored under Algae', () => {
    for (const title of ['Brown Jelly Disease', 'Coral Bleaching', 'RTN (Rapid Tissue Necrosis)']) {
      expect(auditProblemCategory(title, 'algae')[0]?.code).toBe('coral-problem-labelled-algae')
    }
  })

  it('flags pest guides stored under Algae', () => {
    for (const title of ['Aiptasia', 'Hydra', 'Planaria']) {
      expect(auditProblemCategory(title, 'algae')[0]?.code).toBe('pest-problem-labelled-algae')
    }
  })

  it('does not flag true algae or already-correct categories', () => {
    expect(auditProblemCategory('Black Beard Algae', 'algae')).toEqual([])
    expect(auditProblemCategory('Hydra', 'pest')).toEqual([])
  })

  it('orders pH Crash and pH Drift case-insensitively', () => {
    const titles = ['pH Drift', 'Algae', 'pH Crash']
    expect([...titles].sort(compareProblemTitles)).toEqual(['Algae', 'pH Crash', 'pH Drift'])
  })
})

describe('content quality — record summary', () => {
  it('requires a display name', () => {
    expect(auditDisplayName({ name: '  ', title: null })[0].code).toBe('missing-display-name')
    expect(auditDisplayName({ name: 'Betta splendens' })).toEqual([])
  })

  it('deduplicates identical findings across fields', () => {
    const issues = auditRecord({
      name: 'Frogbit',
      slug: 'frogbit',
      excerpt: 'Nutrient 吸收',
      description: 'Nutrient 吸收',
    })
    const cjk = issues.filter((issue) => issue.code === 'cjk-in-english')
    expect(cjk).toHaveLength(2) // excerpt + description are distinct fields
  })

  it('summarises blockers and review warnings', () => {
    const summary = summarizeIssues([
      { code: 'a', severity: 'blocker', field: 'x', message: '' },
      { code: 'b', severity: 'review', field: 'x', message: '' },
      { code: 'c', severity: 'review', field: 'y', message: '' },
    ])
    expect(summary).toEqual({ total: 3, blockers: 1, review: 2, info: 0 })
  })
})
