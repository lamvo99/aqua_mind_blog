// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import LikeBookmark from '@/app/components/LikeBookmark'

afterEach(() => cleanup())

describe('LikeBookmark local-only disclosure', () => {
  it('states that likes and saves are browser-only', () => {
    render(<LikeBookmark postSlug="test-post" />)
    expect(
      screen.getByText(/stay in this browser only/i)
    ).toBeTruthy()
    expect(screen.getByText(/not an account or cloud sync/i)).toBeTruthy()
  })
})
