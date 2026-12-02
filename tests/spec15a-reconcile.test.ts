import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { RELATIONSHIP_FIELDS, allowedTargets } from '@/lib/relationship-plan'

// SPEC 15A - focused reconciliation test: the relationship plan and the Sanity schema
// must declare the same target types for parentSpecies on both species and invertebrate.
// Offline/static only: parses local schema source text; no network, no production mutation.

const ROOT = process.cwd()
const readAt = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')

/** Extract the `to: [...]` target type list from the defineField block that defines `name`. */
function schemaRefTargets(source: string, fieldName: string): string[] {
  const start = source.indexOf(`name: '${fieldName}'`)
  if (start < 0) throw new Error(`field ${fieldName} not found in schema source`)
  const block = source.slice(start, start + 600)
  const toMatch = /to:\s*\[([^\]]+)\]/.exec(block)
  if (!toMatch) throw new Error(`no to:[...] target list found for ${fieldName}`)
  return [...toMatch[1].matchAll(/type:\s*'([^']+)'/g)].map((m) => m[1])
}

const invertebrateSchema = readAt('sanity/schemaTypes/invertebrate.ts')
const speciesSchema = readAt('sanity/schemaTypes/species.ts')

describe('SPEC 15A - parentSpecies plan/schema reconciliation', () => {
  it('schema declares invertebrate.parentSpecies targets the invertebrate type (canonical morph parent within its own collection)', () => {
    expect(schemaRefTargets(invertebrateSchema, 'parentSpecies')).toEqual(['invertebrate'])
  })

  it('schema declares species.parentSpecies targets the species type (unchanged same-type canonical parent)', () => {
    expect(schemaRefTargets(speciesSchema, 'parentSpecies')).toEqual(['species'])
  })

  it('relationship plan agrees with the schema for invertebrate.parentSpecies (reconciled: was stale [species])', () => {
    expect(RELATIONSHIP_FIELDS.invertebrate?.parentSpecies?.targets).toEqual(['invertebrate'])
    expect(allowedTargets('invertebrate', 'parentSpecies')).toEqual(['invertebrate'])
  })

  it('relationship plan agrees with the schema for species.parentSpecies (unchanged)', () => {
    expect(RELATIONSHIP_FIELDS.species?.parentSpecies?.targets).toEqual(['species'])
    expect(allowedTargets('species', 'parentSpecies')).toEqual(['species'])
  })

  it('all invertebrate.parentSpecies declarations agree across plan and schema', () => {
    const schemaTargets = schemaRefTargets(invertebrateSchema, 'parentSpecies')
    const planTargets = RELATIONSHIP_FIELDS.invertebrate?.parentSpecies?.targets ?? []
    expect(planTargets).toEqual(schemaTargets)
  })

  it('parentSpecies stays a plain ref kind on both types (no entry-object shape drift)', () => {
    expect(RELATIONSHIP_FIELDS.invertebrate?.parentSpecies?.kind).toBe('ref')
    expect(RELATIONSHIP_FIELDS.species?.parentSpecies?.kind).toBe('ref')
  })
})
