import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input'

describe('Input', () => {
  it('renders an input element', () => {
    render(<Input aria-label="test" />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('renders with placeholder', () => {
    render(<Input placeholder="Digite aqui" aria-label="test" />)
    expect(screen.getByPlaceholderText('Digite aqui')).toBeInTheDocument()
  })

  it('forwards id prop', () => {
    render(<Input id="my-input" aria-label="test" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'my-input')
  })

  it('marks aria-invalid when error is a string', () => {
    render(<Input error="Campo obrigatorio" aria-label="test" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows error message text', () => {
    render(<Input id="email" error="Informe um e-mail valido." aria-label="test" />)
    expect(screen.getByText('Informe um e-mail valido.')).toBeInTheDocument()
  })

  it('sets aria-describedby to the error element', () => {
    render(<Input id="email" error="Erro" aria-label="test" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-describedby', 'email-error')
  })

  it('renders disabled state', () => {
    render(<Input disabled aria-label="test" />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  it('toggles password visibility', async () => {
    const user = userEvent.setup()
    render(<Input type="password" id="pwd" aria-label="Senha" />)

    // Input should be password type initially
    const input = document.getElementById('pwd') as HTMLInputElement
    expect(input.type).toBe('password')

    // Click toggle
    const toggle = screen.getByRole('button', { name: 'Mostrar senha' })
    await user.click(toggle)
    expect(input.type).toBe('text')
    expect(toggle).toHaveAttribute('aria-label', 'Ocultar senha')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    // Click again to hide
    await user.click(toggle)
    expect(input.type).toBe('password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })

  it('can be focused via tab', async () => {
    const user = userEvent.setup()
    render(<Input aria-label="test" />)
    await user.tab()
    expect(screen.getByRole('textbox')).toHaveFocus()
  })
})
