// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import fs from 'node:fs'
import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import { DIFFICULTY_PILOTS, SPEC24_SOURCES } from '@/lib/pilots/spec24-fixtures'
import DifficultyContext from '@/app/components/database/DifficultyContext'

afterEach(() => {
  cleanup()
})

const pilot = (slug: string) => {
  const found = DIFFICULTY_PILOTS.find((item) => item.slug === slug)
  if (!found) throw new Error(`missing difficulty pilot ${slug}`)
  return found
}

describe('SPEC 24 — difficulty context pilots', () => {
  it('covers only Oscar, Koi and Xenia', () => {
    expect(DIFFICULTY_PILOTS.map((item) => item.slug)).toEqual(['oscar', 'koi', 'xenia-spp'])
  })

  it('keeps every stored enum unchanged', () => {
    for (const item of DIFFICULTY_PILOTS) {
      expect(item.storedDifficulty).toBe('Beginner')
    }
    const speciesSchema = fs.readFileSync('sanity/schemaTypes/species.ts', 'utf8')
    const coralSchema = fs.readFileSync('sanity/schemaTypes/coral.ts', 'utf8')
    for (const schema of [speciesSchema, coralSchema]) {
      expect(schema).toContain("list: ['Beginner', 'Intermediate', 'Advanced', 'Expert']")
    }
  })

  it('renders Oscar context with the contested-label qualification', () => {
    const item = pilot('oscar')
    const sources = SPEC24_SOURCES.filter((source) => item.sourceIds.includes(source.sourceId))
    render(
      <DifficultyContext
        difficulty={item.storedDifficulty}
        context={item.context}
        confidence={item.confidence}
        contested={item.contested}
        sources={sources}
        notRecommendedFor={item.notRecommendedFor}
      />
    )
    expect(screen.getByText('Stored label contested')).toBeTruthy()
    expect(screen.getByText('Draft context — not approved')).toBeTruthy()
    expect(screen.getByText(/approximately 540 L/)).toBeTruthy()
    expect(screen.getByText(/Stored difficulty remains/)).toBeTruthy()
    expect(screen.getByText('Tanks below ~540 L')).toBeTruthy()
    expect(screen.getByText(/Seriously Fish/)).toBeTruthy()
  })

  it('renders Koi as a pond fish, not a typical indoor aquarium fish', () => {
    const item = pilot('koi')
    render(<DifficultyContext difficulty={item.storedDifficulty} context={item.context} confidence={item.confidence} contested={item.contested} notRecommendedFor={item.notRecommendedFor} />)
    expect(screen.getByText(/outdoor ponds/)).toBeTruthy()
    expect(screen.getByText(/not suited to typical indoor aquariums/)).toBeTruthy()
    expect(screen.getByText('Typical indoor aquariums')).toBeTruthy()
  })

  it('renders Xenia containment context', () => {
    const item = pilot('xenia-spp')
    render(<DifficultyContext difficulty={item.storedDifficulty} context={item.context} confidence={item.confidence} />)
    expect(screen.getByText(/isolation\/containment/)).toBeTruthy()
    expect(screen.getByText(/not a set-and-forget coral/)).toBeTruthy()
  })

  it('does not silently rewrite the enum', () => {
    const item = pilot('oscar')
    render(<DifficultyContext difficulty={item.storedDifficulty} context={item.context} contested={item.contested} />)
    expect(screen.queryByText('Intermediate')).toBeNull()
    expect(screen.getAllByText(/Beginner/).length).toBeGreaterThan(0)
  })
})
