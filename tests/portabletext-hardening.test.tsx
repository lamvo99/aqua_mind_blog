// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest'
import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import PortableText from '@/app/components/PortableText'

afterEach(() => cleanup())

describe('PortableText hardening', () => {
  it('ignores null and malformed blocks without crashing', () => {
    const value = [
      null,
      {},
      { _type: 'block' },
      { _type: 'block', children: [] },
      { _type: 'block', _key: 'ok', children: [{ _type: 'span', text: 'Safe text' }] },
    ]
    render(<PortableText value={value} />)
    expect(screen.getByText('Safe text')).toBeTruthy()
  })

  it('renders links, marks and lists', () => {
    const value = [
      {
        _type: 'block',
        _key: 'p1',
        markDefs: [{ _key: 'link1', _type: 'link', href: 'https://example.com' }],
        children: [
          { _type: 'span', text: 'Read ', marks: [] },
          { _type: 'span', text: 'this', marks: ['link1', 'strong'] },
        ],
      },
      {
        _type: 'block',
        _key: 'li1',
        listItem: 'bullet',
        children: [{ _type: 'span', text: 'First item', marks: [] }],
      },
    ]
    render(<PortableText value={value} />)
    const link = screen.getByRole('link', { name: 'this' })
    expect(link.getAttribute('href')).toBe('https://example.com')
    expect(link.querySelector('strong')).toBeTruthy()
    expect(screen.getByText('First item')).toBeTruthy()
    expect(document.querySelector('ul')).toBeTruthy()
  })

  it('returns nothing for non-array values', () => {
    const { container } = render(<PortableText value={null} />)
    expect(container.textContent).toBe('')
  })
})
