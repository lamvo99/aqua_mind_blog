import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import type { CoralDetail, PlantDetail, SpeciesDetail } from '@/lib/database'

const ROOT = path.resolve(__dirname, '..')

describe('detail data contracts and schema SEO', () => {
  it('accepts typed Species, Plant and Coral detail fixtures', () => {
    const species: SpeciesDetail = {
      _id: 'species.test',
      _type: 'species',
      name: 'Test Fish',
      slug: { current: 'test-fish' },
      seo: { metaTitle: 'Test Fish: care', metaDescription: 'Test description' },
      knowledgeBody: { _type: 'speciesKnowledgeBody', overview: [{ _type: 'block', children: [{ text: 'Overview' }] }] },
    }
    const plant: PlantDetail = {
      _id: 'plant.test',
      _type: 'plant',
      name: 'Test Plant',
      slug: { current: 'test-plant' },
      seo: { metaTitle: 'Test Plant: care' },
      knowledgeBody: { _type: 'plantKnowledgeBody', overview: [{ _type: 'block', children: [{ text: 'Overview' }] }] },
    }
    const coral: CoralDetail = {
      _id: 'coral.test',
      _type: 'coral',
      name: 'Test Coral',
      slug: { current: 'test-coral' },
      seo: { metaDescription: 'Test description' },
      reefCompatibility: true,
      reefSafetyMeaning: 'With caution.',
      knowledgeBody: { _type: 'coralKnowledgeBody', overview: [{ _type: 'block', children: [{ text: 'Overview' }] }] },
    }
    expect(species.seo?.metaTitle).toBe('Test Fish: care')
    expect(plant.knowledgeBody?._type).toBe('plantKnowledgeBody')
    expect(coral.reefSafetyMeaning).toBe('With caution.')
  })

  it('declares the shared SEO object on Plant and Coral schemas', () => {
    for (const file of ['plant.ts', 'coral.ts']) {
      const source = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', file), 'utf8')
      expect(source).toMatch(/name: 'seo'/)
      expect(source).toMatch(/name: 'metaTitle'/)
      expect(source).toMatch(/name: 'metaDescription'/)
    }
  })
})
