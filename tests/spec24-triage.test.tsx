// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import React from 'react'
import fs from 'node:fs'
import { render, screen, cleanup } from '@testing-library/react'
import { TRIAGE_PILOTS, TRIAGE_PILOT_SLUGS } from '@/lib/pilots/spec24-fixtures'
import {
  TRIAGE_DISCLAIMER,
  TRIAGE_SECTION_ORDER,
  deriveTriageCoverage,
  textToBlocks,
  validateTriageSafety,
} from '@/lib/problem-triage'
import {
  collectUnresolvedMarkers,
  findUnresolvedMarkers,
  scanRecordForUnresolvedMarkers,
  summarizeUnresolvedMarkers,
} from '@/lib/qa/unresolved-markers'
import ProblemTriage from '@/app/components/problems/ProblemTriage'

vi.mock('@/app/components/PortableText', async () => {
  const ReactModule = await import('react')
  return {
    default: ({ value }: any) =>
      ReactModule.createElement(
        'div',
        null,
        (value || [])
          .map((block: any) => (block.children || []).map((child: any) => child.text).join(''))
          .join(' ')
      ),
  }
})

afterEach(() => {
  cleanup()
})

const bySlug = (slug: string) => {
  const record = TRIAGE_PILOTS.find((item) => item.slug === slug)
  if (!record) throw new Error(`missing fixture ${slug}`)
  return record
}

describe('SPEC 24 — triage pilot scope', () => {
  it('contains exactly the four coral and three pest records', () => {
    expect(TRIAGE_PILOT_SLUGS).toEqual([
      'problem-coral-bleaching',
      'problem-brown-jelly-disease',
      'problem-rapid-tissue-necrosis-rtn',
      'problem-slow-tissue-necrosis-stn',
      'problem-aiptasia-infestation',
      'hydra-infestation',
      'planaria-infestation',
    ])
    expect(TRIAGE_PILOTS.filter((record) => record.category === 'coral')).toHaveLength(4)
    expect(TRIAGE_PILOTS.filter((record) => record.category === 'pest')).toHaveLength(3)
  })

  it('never fabricates treatment or medication content', () => {
    for (const record of TRIAGE_PILOTS) {
      expect(record.treatment, record.slug).toBeUndefined()
      expect(validateTriageSafety(record), record.slug).toEqual([])
    }
  })

  it('requires an escalation path for CRITICAL / ACT_NOW records', () => {
    const critical = {
      ...bySlug('problem-coral-bleaching'),
      severity: 'CRITICAL' as const,
      timeSensitivity: 'ACT_NOW' as const,
      escalation: [],
      whenToSeekHelp: undefined,
    }
    expect(validateTriageSafety(critical)).toContain(
      'problem-coral-bleaching: CRITICAL/ACT_NOW requires escalation or whenToSeekHelp'
    )
    expect(
      validateTriageSafety({
        ...critical,
        whenToSeekHelp: 'Escalate to a qualified coral-disease path. [VERIFY]',
      })
    ).toEqual([])
  })

  it('requires a coverage note for draft high urgency', () => {
    const draft = {
      ...bySlug('problem-coral-bleaching'),
      coverageNotes: {},
    }
    expect(validateTriageSafety(draft)).toContain(
      'problem-coral-bleaching: draft high urgency requires a severity or time-sensitivity coverage note'
    )
  })

  it('does not recommend unverified treatment in pilot checks', () => {
    expect(JSON.stringify(bySlug('problem-rapid-tissue-necrosis-rtn').whatToCheck)).not.toContain('cut back')
    expect(JSON.stringify(bySlug('problem-aiptasia-infestation').whatToCheck)).not.toContain('peppermint shrimp')
  })

  it('uses the required presentation order', () => {
    expect(TRIAGE_SECTION_ORDER.map((section) => section.key)).toEqual([
      'symptoms',
      'immediateAction',
      'whatToCheck',
      'causes',
      'whatNotToDo',
      'howToDistinguish',
      'treatment',
      'recovery',
      'monitoring',
      'escalation',
      'prevention',
    ])
  })

  it('distinguishes reviewed, draft, not-researched and not-yet-verified states', () => {
    const coverage = deriveTriageCoverage(bySlug('problem-rapid-tissue-necrosis-rtn'))
    const byKey = Object.fromEntries(coverage.map((item) => [item.key, item.state]))
    expect(byKey.symptoms).toBe('DRAFT_IN_REVIEW')
    expect(byKey.treatment).toBe('NOT_YET_VERIFIED')
    expect(byKey.prevention).toBe('NOT_YET_RESEARCHED')
    expect(byKey.immediateAction).toBe('NOT_YET_VERIFIED')
  })

  it('does not mark a record reviewed without a real review date', () => {
    for (const record of TRIAGE_PILOTS) {
      expect(record.lastReviewedAt).toBeUndefined()
      expect(record.reviewStatus).toBe('IN_REVIEW')
    }
  })
})

describe('SPEC 24 — triage rendering', () => {
  it('renders severity, time sensitivity, immediate actions and the disclaimer', () => {
    render(<ProblemTriage record={bySlug('problem-coral-bleaching')} sources={[]} />)
    expect(screen.getByText('Severity: HIGH')).toBeTruthy()
    expect(screen.getByText('Time sensitivity: ACT SOON')).toBeTruthy()
    expect(screen.getByText('Draft urgency — not clinically reviewed')).toBeTruthy()
    expect(screen.getByText(/Do not use draft urgency as verified guidance/)).toBeTruthy()
    expect(screen.getByText('Immediate actions')).toBeTruthy()
    expect(screen.getByText(TRIAGE_DISCLAIMER)).toBeTruthy()
    expect(screen.getByText(/Treatment not yet verified/)).toBeTruthy()
  })

  it('does not render fabricated immediate actions or escalation for RTN', () => {
    render(<ProblemTriage record={bySlug('problem-rapid-tissue-necrosis-rtn')} sources={[]} />)
    expect(screen.queryByText('Immediate actions')).toBeNull()
    expect(screen.queryByText('Escalation / when to seek help')).toBeNull()
    expect(screen.queryByText('Prevention')).toBeNull()
    expect(screen.getByText('Symptoms')).toBeTruthy()
    expect(screen.getByText('What to check')).toBeTruthy()
  })

  it('renders pest records without empty treatment headings', () => {
    render(<ProblemTriage record={bySlug('planaria-infestation')} sources={[]} />)
    expect(screen.getByText('Symptoms')).toBeTruthy()
    expect(screen.queryByText('Treatment / correction')).toBeNull()
    expect(screen.getByText(/Treatment not yet verified/)).toBeTruthy()
  })

  it('shows draft review status rather than a reviewed badge', () => {
    render(<ProblemTriage record={bySlug('hydra-infestation')} sources={[]} />)
    expect(screen.getAllByText('Draft / in review').length).toBeGreaterThan(0)
    expect(screen.queryByText(/^Reviewed /)).toBeNull()
  })

  it('keeps legacy (E1) markers visible and unresolved', () => {
    const record = bySlug('problem-coral-bleaching')
    render(<ProblemTriage record={record} sources={[]} />)
    expect(screen.getAllByText(/E1/).length).toBeGreaterThan(0)
    expect(findUnresolvedMarkers('Stress response (E1: test)').map((item) => item.marker)).toEqual(['E1'])
  })
})

describe('SPEC 24 — unresolved marker QA detector', () => {
  it('detects markers in legacy fields without resolving them', () => {
    const scan = scanRecordForUnresolvedMarkers({
      slug: 'example',
      symptoms: textToBlocks('Pale coral (E1: stress response).'),
      causes: textToBlocks('Temperature spike (E1).'),
    })
    expect(scan.markers).toEqual(['E1'])
    expect(scan.fields).toEqual(['causes', 'symptoms'])
    expect(JSON.stringify(scan)).not.toContain('S1')
  })

  it('summarizes the pilot records that contain markers', () => {
    const found = collectUnresolvedMarkers(TRIAGE_PILOTS as any)
    expect(found.map((item) => item.id)).toEqual([
      'problem-coral-bleaching',
      'problem-brown-jelly-disease',
      'problem-rapid-tissue-necrosis-rtn',
      'problem-slow-tissue-necrosis-stn',
      'hydra-infestation',
    ])
    const summary = summarizeUnresolvedMarkers(TRIAGE_PILOTS as any)
    expect(summary.recordsWithMarkers).toBe(5)
    expect(summary.markers).toEqual(['E1'])
  })
})

describe('SPEC 24 — problem page wiring', () => {
  it('uses the shared problem detail projection and triage renderer', () => {
    const page = fs.readFileSync('app/problems/[slug]/page.tsx', 'utf8')
    expect(page).toContain('getProblemDetail')
    expect(page).toContain('ProblemTriage')
    const db = fs.readFileSync('lib/database.ts', 'utf8')
    expect(db).toContain('export async function getProblemDetail')
    expect(db).toContain('immediateAction, treatment, recovery, prevention, monitoring, escalation')
  })
})
