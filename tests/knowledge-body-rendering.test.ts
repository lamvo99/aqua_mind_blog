import { describe, expect, it } from 'vitest'
import { knowledgeBodySections } from '@/lib/species-facts'

const block = (text: string) => ({
  _type: 'block',
  _key: text,
  children: [{ _type: 'span', text }],
})

describe('Knowledge Body section handling', () => {
  it('keeps stable known-section ordering', () => {
    const sections = knowledgeBodySections({
      practicalVerdict: [block('v')],
      overview: [block('o')],
      waterParameters: [block('w')],
    })
    expect(sections.map((s) => s.title)).toEqual(['Overview', 'Water Parameters', 'Practical Verdict'])
  })

  it('appends unknown sections in deterministic alphabetical order', () => {
    const sections = knowledgeBodySections({
      zeta: [block('z')],
      alpha: [block('a')],
      overview: [block('o')],
    })
    expect(sections.map((s) => s.title)).toEqual(['Overview', 'Alpha', 'Zeta'])
  })

  it('deduplicates colliding humanized titles', () => {
    const sections = knowledgeBodySections({ foo: [block('one')], Foo: [block('two')] })
    const titles = sections.map((s) => s.title)
    expect(new Set(titles).size).toBe(titles.length)
    expect(titles).toContain('Foo')
  })

  it('drops empty and malformed sections/blocks', () => {
    const sections = knowledgeBodySections({
      overview: [null, {}, { _type: 'block' }, { _type: 'block', children: [] }, block('valid')],
      empty: [],
      bad: [null, { _type: 'unknown' }],
    } as any)
    expect(sections).toHaveLength(1)
    expect(sections[0].title).toBe('Overview')
    expect(sections[0].blocks).toHaveLength(1)
  })

  it('returns no sections for missing or non-object bodies', () => {
    expect(knowledgeBodySections(undefined)).toEqual([])
    expect(knowledgeBodySections(null)).toEqual([])
    expect(knowledgeBodySections({} as any)).toEqual([])
  })
})
