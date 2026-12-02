import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  CORAL_KNOWLEDGE_BODY_SECTIONS,
  PLANT_KNOWLEDGE_BODY_SECTIONS,
  coralKnowledgeBodySections,
  knowledgeBodySections,
  linkedProblemsHeading,
  plantKnowledgeBodySections,
} from '@/lib/species-facts'

const ROOT = path.resolve(__dirname, '..')

const block = (text: string) => ({
  _type: 'block',
  _key: text,
  children: [{ _type: 'span', text }],
})

describe('detail page Knowledge Body labels', () => {
  it('uses readable Plant labels and schema order', () => {
    const sections = plantKnowledgeBodySections({
      practicalVerdict: [block('v')],
      growthAndTrimming: [block('g')],
      commonDeficiencies: [block('d')],
      co2: [block('c')],
      overview: [block('o')],
    })

    expect(sections.map((section) => section.title)).toEqual([
      'Overview',
      'CO₂',
      'Growth & Trimming',
      'Common Deficiencies',
      'Practical Verdict',
    ])
    expect(PLANT_KNOWLEDGE_BODY_SECTIONS.map((section) => section.key)).toContain('algaeSensitivity')
    expect(PLANT_KNOWLEDGE_BODY_SECTIONS.map((section) => section.title)).not.toContain('Co2')
  })

  it('uses readable Coral labels and schema order', () => {
    const sections = coralKnowledgeBodySections({
      aggressionSpacing: [block('a')],
      waterChemistry: [block('w')],
      nutrition: [block('n')],
      lightingPar: [block('l')],
      flow: [block('f')],
      overview: [block('o')],
    })

    expect(sections.map((section) => section.title)).toEqual([
      'Overview',
      'Lighting & PAR',
      'Flow',
      'Water Chemistry',
      'Nutrition',
      'Aggression & Spacing',
    ])
    expect(CORAL_KNOWLEDGE_BODY_SECTIONS.map((section) => section.title)).not.toContain('LightingPar')
    expect(CORAL_KNOWLEDGE_BODY_SECTIONS.map((section) => section.title)).not.toContain('WaterChemistry')
    expect(CORAL_KNOWLEDGE_BODY_SECTIONS.map((section) => section.title)).not.toContain('AggressionSpacing')
  })

  it('preserves the existing Species labels and ordering', () => {
    const sections = knowledgeBodySections({
      practicalVerdict: [block('v')],
      overview: [block('o')],
      adultSizeGrowth: [block('a')],
      commonProblems: [block('p')],
    })

    expect(sections.map((section) => section.title)).toEqual([
      'Overview',
      'Adult Size & Growth',
      'Common Problems',
      'Practical Verdict',
    ])
  })

  it('keeps the humanized fallback for genuinely unknown keys', () => {
    const sections = coralKnowledgeBodySections({ customSection: [block('x')] })
    expect(sections.map((section) => section.title)).toEqual(['CustomSection'])
  })
})

describe('linked Problems heading', () => {
  it('renames the linked list when a narrative Common Problems section exists', () => {
    expect(linkedProblemsHeading([{ title: 'Overview' }, { title: 'Common Problems' }])).toBe(
      'Related Problems',
    )
    expect(linkedProblemsHeading([{ title: 'Common Problems (2)' }])).toBe('Related Problems')
  })

  it('keeps Common Problems when the Knowledge Body has no such section', () => {
    expect(linkedProblemsHeading([])).toBe('Common Problems')
    expect(linkedProblemsHeading([{ title: 'Overview' }, { title: 'Compatibility' }])).toBe(
      'Common Problems',
    )
  })

  it('wires the helper into all three detail pages', () => {
    const pages = [
      'app/species/[slug]/page.tsx',
      'app/plants/[slug]/page.tsx',
      'app/corals/[slug]/page.tsx',
    ]

    for (const page of pages) {
      const source = fs.readFileSync(path.join(ROOT, page), 'utf8')
      expect(source).toContain('linkedProblemsHeading(bodySections)')
    }
  })
})
