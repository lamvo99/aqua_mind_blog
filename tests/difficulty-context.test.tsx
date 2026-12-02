// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import DifficultyContext from '@/app/components/database/DifficultyContext'

afterEach(() => cleanup())

describe('DifficultyContext', () => {
  it('renders nothing when the context has not been reviewed', () => {
    const { container } = render(
      <DifficultyContext difficulty="Beginner" context="Draft editorial note" reviewed={false} />
    )
    expect(container.textContent).toBe('')
  })

  it('does not expose internal draft or stored-record wording when reviewed', () => {
    render(
      <DifficultyContext
        difficulty="Beginner"
        context="Suitable for a mature tank with stable parameters."
        reviewed
        confidence="HIGH"
        notRecommendedFor={['Uncycled tanks']}
      />
    )
    const text = document.body.textContent || ''
    expect(text).not.toMatch(/draft|not approved|stored difficulty|rewritten enum/i)
    expect(text).toContain('Difficulty in context')
    expect(text).toContain('Uncycled tanks')
  })
})
