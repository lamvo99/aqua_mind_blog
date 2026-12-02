// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest'
import React from 'react'
import { render, cleanup } from '@testing-library/react'
import CareClaims from '@/app/components/care/CareClaims'

afterEach(() => cleanup())

describe('CareClaims reef compatibility rendering', () => {
  it('labels a legacy true boolean as unconfirmed', () => {
    const { container } = render(<CareClaims reefCompatibility={true} growthRisk="UNKNOWN" />)
    const text = container.textContent || ''
    expect(text).toContain('Reef compatibility')
    expect(text).toContain('Legacy flag: Yes')
    expect(text).toContain('meaning not established')
    expect(text).not.toContain('Yes \u2014 meaning recorded')
  })

  it('labels a legacy false boolean as unconfirmed', () => {
    const { container } = render(<CareClaims reefCompatibility={false} growthRisk="UNKNOWN" />)
    const text = container.textContent || ''
    expect(text).toContain('Legacy flag: No')
    expect(text).toContain('not a confirmed reef-safety conclusion')
  })

  it('does not invent a yes/no conclusion from a note alone', () => {
    const { container } = render(<CareClaims reefSafetyMeaning="Conditional compatibility note." growthRisk="UNKNOWN" />)
    const text = container.textContent || ''
    expect(text).toContain('Compatibility note only')
    expect(text).not.toMatch(/Reef compatibility\s*Yes/)
    expect(text).not.toMatch(/Reef compatibility\s*No/)
  })

  it('renders no reef block when both values are absent', () => {
    const { container } = render(<CareClaims />)
    expect(container.textContent || '').not.toContain('Reef compatibility')
  })
})
