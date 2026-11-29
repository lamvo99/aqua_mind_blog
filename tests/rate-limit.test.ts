import { describe, it, expect, beforeEach } from 'vitest'
import { checkRateLimit, resetRateLimit, sanitizeUserText } from '@/lib/rate-limit'

beforeEach(() => resetRateLimit())

describe('checkRateLimit', () => {
  it('allows requests up to the limit and then blocks with retry-after', () => {
    const start = 1_000_000
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit('a', 3, 60_000, start + i).allowed).toBe(true)
    }
    const blocked = checkRateLimit('a', 3, 60_000, start + 10)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })

  it('resets after the window expires', () => {
    const start = 1_000_000
    for (let i = 0; i < 2; i++) checkRateLimit('b', 2, 60_000, start)
    expect(checkRateLimit('b', 2, 60_000, start + 1).allowed).toBe(false)
    expect(checkRateLimit('b', 2, 60_000, start + 60_001).allowed).toBe(true)
  })

  it('isolates keys', () => {
    for (let i = 0; i < 2; i++) checkRateLimit('c', 2, 60_000)
    expect(checkRateLimit('c', 2, 60_000).allowed).toBe(false)
    expect(checkRateLimit('d', 2, 60_000).allowed).toBe(true)
  })

  it('rejects an empty key', () => {
    expect(checkRateLimit('', 2, 60_000).allowed).toBe(false)
  })
})

describe('sanitizeUserText', () => {
  it('removes control characters and collapses whitespace', () => {
    expect(sanitizeUserText('  Hello\u0000\n\n  world  ')).toBe('Hello world')
  })

  it('keeps normal punctuation and unicode', () => {
    expect(sanitizeUserText('Nhiệt độ 24 °C — ổn!')).toBe('Nhiệt độ 24 °C — ổn!')
  })
})
