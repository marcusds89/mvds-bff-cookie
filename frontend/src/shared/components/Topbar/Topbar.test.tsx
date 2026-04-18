import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Topbar } from './Topbar'

describe('Topbar', () => {
  it('renders as a landmark banner by default', () => {
    render(<Topbar />)
    // Top-level <header> exposes role="banner"
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('renders left slot content', () => {
    render(<Topbar left={<span>Logo</span>} />)
    expect(screen.getByText('Logo')).toBeInTheDocument()
  })

  it('renders right slot content', () => {
    render(<Topbar right={<button type="button">Sair</button>} />)
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })

  it('renders center slot content', () => {
    render(<Topbar center={<nav aria-label="Principal">Nav</nav>} />)
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
  })

  it('applies sticky class when sticky is true', () => {
    render(<Topbar sticky />)
    const header = screen.getByRole('banner')
    expect(header.className).toContain('sticky')
  })

  it('does not apply sticky class when sticky is false', () => {
    render(<Topbar sticky={false} />)
    const header = screen.getByRole('banner')
    expect(header.className).not.toContain('sticky')
  })
})
