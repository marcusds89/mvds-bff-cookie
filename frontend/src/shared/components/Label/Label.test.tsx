import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Label } from './Label'

describe('Label', () => {
  it('renders label with text', () => {
    render(<Label htmlFor="email">E-mail</Label>)
    expect(screen.getByText('E-mail')).toBeInTheDocument()
  })

  it('associates with input via htmlFor', () => {
    render(<Label htmlFor="email">E-mail</Label>)
    const label = screen.getByText('E-mail')
    expect(label).toHaveAttribute('for', 'email')
  })

  it('shows required indicator with aria-label', () => {
    render(<Label htmlFor="email" required>E-mail</Label>)
    const asterisk = screen.getByText('*')
    expect(asterisk).toHaveAttribute('aria-label', 'obrigatorio')
  })

  it('does not show asterisk when not required', () => {
    render(<Label htmlFor="email">E-mail</Label>)
    expect(screen.queryByText('*')).not.toBeInTheDocument()
  })

  it('applies sr-only class when visuallyHidden', () => {
    render(<Label htmlFor="search" visuallyHidden>Buscar</Label>)
    const label = screen.getByText('Buscar')
    expect(label).toHaveClass('sr-only')
  })
})
