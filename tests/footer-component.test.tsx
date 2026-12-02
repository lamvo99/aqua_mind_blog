// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import Footer from '@/app/components/footer'

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('next/image', () => ({
  default: (props: any) => <img alt={props.alt || ''} {...props} />,
}))

vi.mock('@/lib/store', () => ({
  useNewsletter: () => ({ status: null, loading: false, subscribe: vi.fn() }),
}))

afterEach(() => {
  cleanup()
})

describe('Footer accessibility', () => {
  it('links to the single newsletter form and uses heading level 3 for footer sections', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Subscribe' }).getAttribute('href')).toBe('/#newsletter')
    expect(screen.getByRole('heading', { name: 'Learn', level: 3 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Explore', level: 3 })).toBeTruthy()
  })
})
