// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...props}>
      {children}
    </a>
  ),
}))

import SearchModal from '@/app/components/SearchModal'

afterEach(() => cleanup())

describe('SearchModal empty state', () => {
  it('offers popular searches and high-intent destinations before typing', () => {
    render(<SearchModal open onClose={vi.fn()} />)
    expect(screen.getByText('Popular searches')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Guppy' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Browse fish' }).getAttribute('href')).toBe('/species')
    expect(screen.getByRole('link', { name: 'Diagnose a problem' }).getAttribute('href')).toBe('/problems/diagnose')
    expect(screen.getByRole('link', { name: 'Calculators & tools' }).getAttribute('href')).toBe('/tools')
  })

  it('names the dialog for the whole site, not only articles', () => {
    render(<SearchModal open onClose={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: 'Search AquaMind' })).toBeTruthy()
  })
})
