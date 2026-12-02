// @vitest-environment happy-dom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import OfflineNotice from '@/app/components/OfflineNotice'

afterEach(() => {
  cleanup()
  Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
})

describe('OfflineNotice', () => {
  it('renders nothing while online', () => {
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
    const { container } = render(<OfflineNotice />)
    expect(container.textContent).toBe('')
  })

  it('warns that cached guidance may be stale while offline', () => {
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true })
    render(<OfflineNotice />)
    expect(screen.getByRole('status')).toBeTruthy()
    expect(screen.getByText(/cached pages and calculator data may be stale/i)).toBeTruthy()
    expect(screen.getByText(/urgent/i)).toBeTruthy()
  })
})
