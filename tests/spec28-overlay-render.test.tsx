// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import CareClaims from '@/app/components/care/CareClaims'
import DifficultyContext from '@/app/components/database/DifficultyContext'
import { getSpec28OverlayEntry } from '@/lib/content/spec28-overlay'

afterEach(() => {
  cleanup()
})

describe('SPEC28 overlay render compatibility', () => {
  it('renders the Xenia claim layer from the local overlay', () => {
    const fields = getSpec28OverlayEntry('coral', 'xenia-spp')!.fields as Record<string, any>
    render(
      <CareClaims
        careBasis={fields.careBasis}
        careConfidence={fields.careConfidence}
        sources={fields.evidenceSources}
        reviewStatus={fields.reviewStatus}
        lastReviewedAt={undefined}
        growthRisk={fields.growthRisk}
        growthRiskNote={fields.growthRiskNote}
        reefCompatibility={true}
        reefSafetyMeaning={fields.reefSafetyMeaning}
      />
    )
    expect(screen.getByText('Care claims and evidence')).toBeTruthy()
    expect(screen.getByText('Temperature tolerance')).toBeTruthy()
    expect(screen.getByText(/never an aquarium target/)).toBeTruthy()
    expect(screen.getByText(/Growth \/ space risk: HIGH/)).toBeTruthy()
    expect(screen.getByText(/not a guarantee of safety with all sessile invertebrates/)).toBeTruthy()
    expect(screen.getAllByText('Not verified').length).toBeGreaterThan(0)
    expect(screen.getByText('Draft / in review')).toBeTruthy()
  }, 20000)

  it('renders the Oscar difficulty qualification without rewriting the enum', () => {
    const fields = getSpec28OverlayEntry('species', 'oscar')!.fields as Record<string, any>
    render(
      <DifficultyContext
        difficulty="Beginner"
        context={fields.difficultyContext}
        notRecommendedFor={fields.notRecommendedFor}
      />
    )
    expect(screen.getByText(/Stored difficulty remains/)).toBeTruthy()
    expect(screen.getByText(/large, predatory, long-lived fish/)).toBeTruthy()
    expect(screen.getByText(/Tanks below ~540 L/)).toBeTruthy()
  })

  it('renders the Koi pond-first excerpt wording', () => {
    const fields = getSpec28OverlayEntry('species', 'koi')!.fields as Record<string, any>
    expect(fields.excerpt).toMatch(/not suitable for typical indoor aquariums/)
    expect(fields.excerpt).not.toMatch(/large indoor tanks/)
  })

  it('does not render reef compatibility as a universal livestock-safety guarantee', () => {
    const fields = getSpec28OverlayEntry('coral', 'galaxea')!.fields as Record<string, any>
    render(
      <CareClaims
        reefCompatibility={true}
        reefSafetyMeaning={fields.reefSafetyMeaning}
        growthRisk="UNKNOWN"
      />
    )
    const text = document.body.textContent || ''
    expect(text).toContain('Reef compatibility')
    expect(text).toContain('does not establish universal safety')
    expect(text).toContain('mechanism and scope')
    expect(text).toContain('unverified')
    expect(text).not.toContain('guarantee of safety')
    expect(text).not.toContain('safe with all')
  }, 20000)
})
