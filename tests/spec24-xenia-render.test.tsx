// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import CareClaims from '@/app/components/care/CareClaims'
import { XENIA_PILOT } from '@/lib/pilots/spec24-fixtures'

afterEach(() => {
  cleanup()
})

function renderXenia() {
  return render(
    <CareClaims
      careBasis={XENIA_PILOT.careBasis}
      careConfidence={XENIA_PILOT.careConfidence}
      sources={XENIA_PILOT.evidenceSources}
      reviewStatus={XENIA_PILOT.reviewStatus}
      lastReviewedAt={XENIA_PILOT.lastReviewedAt}
      growthRisk={XENIA_PILOT.growthRisk}
      growthRiskNote={XENIA_PILOT.growthRiskNote}
      reefCompatibility={XENIA_PILOT.reefCompatibility}
      reefSafetyMeaning={XENIA_PILOT.reefSafetyMeaning}
    />
  )
}

describe('SPEC 24 — Xenia care claim renderer', () => {
  it('renders supported claims with basis, confidence and sources', () => {
    renderXenia()
    expect(screen.getByText('Care claims and evidence')).toBeTruthy()
    expect(screen.getByText('Temperature target')).toBeTruthy()
    expect(screen.getByText('24–27 °C')).toBeTruthy()
    expect(screen.getAllByText('Target').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Medium confidence').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Evidence supported').length).toBeGreaterThan(0)
    expect(screen.getByText(/Confidence describes the evidence for this individual claim/)).toBeTruthy()
    expect(screen.getByText(/does not mean the value is a\s+universally accepted aquarium target/)).toBeTruthy()
    expect(screen.getByText(/WoRMS taxon page/)).toBeTruthy()
  })

  it('renders the PAR disagreement without averaging it', () => {
    renderXenia()
    expect(screen.getByText('PAR')).toBeTruthy()
    expect(
      screen.getAllByText('Sources disagree — ranges are shown separately, never averaged').length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText(/50–150/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/100–200/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/75–175/)).toBeNull()
  })

  it('renders unresolved nitrate and phosphate as unverified', () => {
    renderXenia()
    expect(screen.getByText('Nitrate')).toBeTruthy()
    expect(screen.getByText('Phosphate')).toBeTruthy()
    expect(screen.getAllByText('Unverified').length).toBeGreaterThanOrEqual(3)
  })

  it('shows the growth risk and reef-safety caveat', () => {
    renderXenia()
    expect(screen.getByText('Growth / space risk: HIGH')).toBeTruthy()
    expect(screen.getByText(/not a guarantee of safety/)).toBeTruthy()
  })

  it('does not show a reviewed date when the draft is in review', () => {
    renderXenia()
    expect(screen.getByText('Draft / in review')).toBeTruthy()
    expect(screen.queryByText(/^Reviewed /)).toBeNull()
  })

  it('does not render evidence claims for a legacy coral with no evidence fields', () => {
    render(<CareClaims careBasis={[]} careConfidence={[]} sources={[]} reefCompatibility={true} />)
    expect(screen.queryByText('Care claims and evidence')).toBeNull()
  })
})
