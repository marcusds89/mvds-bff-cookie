import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Card } from './Card'

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Conteudo do card</Card>)
    expect(screen.getByText('Conteudo do card')).toBeInTheDocument()
  })

  it('renders as section by default', () => {
    const { container } = render(<Card>Test</Card>)
    expect(container.querySelector('section')).toBeInTheDocument()
  })

  it('renders as article when specified', () => {
    const { container } = render(<Card as="article">Test</Card>)
    expect(container.querySelector('article')).toBeInTheDocument()
  })

  it('applies elevated class when elevated', () => {
    const { container } = render(<Card elevated>Test</Card>)
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('bg-[var(--color-surface-raised)]')
  })

  it('applies border when bordered', () => {
    const { container } = render(<Card bordered>Test</Card>)
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('border')
  })

  it('applies padding variant', () => {
    const { container } = render(<Card padding="lg">Test</Card>)
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('p-8')
  })

  it('applies no padding when none', () => {
    const { container } = render(<Card padding="none">Test</Card>)
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('p-0')
  })
})
