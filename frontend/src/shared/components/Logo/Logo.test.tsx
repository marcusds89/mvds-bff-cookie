import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('renders the visible wordmark text for full variant', () => {
    render(<Logo variant="full" />)
    // O wordmark visivel aparece no DOM como texto.
    // getAllByText pois o variant "full" tambem expoe um sr-only com a mesma string.
    expect(screen.getAllByText('MVDS Cookie').length).toBeGreaterThan(0)
  })

  it('exposes accessible name via sr-only label for full variant', () => {
    render(<Logo variant="full" />)
    // O label acessivel vive em <span class="sr-only">MVDS Cookie</span>.
    // O mark e marcado como decorativo no full variant, entao a SR le apenas o sr-only.
    const matches = screen.getAllByText('MVDS Cookie')
    expect(matches.some((el) => el.classList.contains('sr-only'))).toBe(true)
  })

  it('renders accessible img with title for mark-only variant', () => {
    render(<Logo variant="mark" title="MVDS Cookie" />)
    // SVG nao-decorativo expoe role="img" com nome acessivel via <title>.
    expect(screen.getByRole('img', { name: 'MVDS Cookie' })).toBeInTheDocument()
  })

  it('renders only wordmark (no img role) for wordmark variant', () => {
    render(<Logo variant="wordmark" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('MVDS Cookie')).toBeInTheDocument()
  })

  it('hides mark from assistive tech when decorative', () => {
    render(<Logo variant="mark" decorative />)
    // Decorativo: sem role="img", nao expoe ao SR.
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('uses provided title as the accessible name', () => {
    render(<Logo variant="mark" title="Logo de teste" />)
    expect(screen.getByRole('img', { name: 'Logo de teste' })).toBeInTheDocument()
  })
})
