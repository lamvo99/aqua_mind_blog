import { describe, it, expect } from 'vitest'
import {
  aquariumStyleLabel,
  categoryLabel,
  coralTypeLabel,
  difficultyLabel,
  filterValueLabel,
  sortFilterValues,
  waterTypeLabel,
} from '@/lib/display-labels'

describe('display labels', () => {
  it('maps raw water-type values to reader-facing labels', () => {
    expect(waterTypeLabel('freshwater')).toBe('Freshwater')
    expect(waterTypeLabel('saltwater')).toBe('Saltwater')
    expect(waterTypeLabel('marine')).toBe('Saltwater')
    expect(waterTypeLabel('brackish')).toBe('Brackish')
    expect(waterTypeLabel(null)).toBe('')
  })

  it('maps coral growth forms instead of raw enum copy', () => {
    expect(coralTypeLabel('lps')).toBe('LPS coral')
    expect(coralTypeLabel('sps')).toBe('SPS coral')
    expect(coralTypeLabel('SOFT')).toBe('Soft coral')
    expect(coralTypeLabel('nps')).toBe('NPS coral')
  })

  it('maps difficulty values and preserves unknown values readably', () => {
    expect(difficultyLabel('beginner')).toBe('Beginner')
    expect(difficultyLabel('moderate')).toBe('Intermediate')
    expect(difficultyLabel(null)).toBe('')
  })

  it('collapses duplicate aquarium-style spellings', () => {
    expect(aquariumStyleLabel('Anemone / Clownfish')).toBe('Anemone / Clownfish')
    expect(aquariumStyleLabel('Anemone/Clownfish')).toBe('Anemone / Clownfish')
    expect(aquariumStyleLabel('Predator')).toBe('Predator')
    expect(aquariumStyleLabel('Marine Predator')).toBe('Predator')
  })

  it('labels equipment categories without leaking raw lowercase', () => {
    expect(categoryLabel('co2 system')).toBe('CO₂ system')
    expect(categoryLabel('heater')).toBe('Heater')
    expect(categoryLabel('Filter')).toBe('Filter')
    expect(categoryLabel(null)).toBe('')
  })

  it('sorts difficulty by rank rather than alphabetically', () => {
    expect(sortFilterValues('difficulty', ['Expert', 'Beginner', 'Advanced', 'Intermediate'])).toEqual([
      'Beginner',
      'Intermediate',
      'Advanced',
      'Expert',
    ])
  })

  it('keeps raw filter values while displaying readable labels', () => {
    expect(filterValueLabel('difficulty', 'beginner')).toBe('Beginner')
    expect(filterValueLabel('waterType', 'brackish')).toBe('Brackish')
    expect(filterValueLabel('aquariumStyle', 'Anemone/Clownfish')).toBe('Anemone / Clownfish')
  })
})
