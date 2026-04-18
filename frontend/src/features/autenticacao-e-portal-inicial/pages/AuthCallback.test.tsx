import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthCallback } from './AuthCallback'

// Mock do react-oidc-context (mesmo padrao do RequireAuth.test.tsx).
let mockState: {
  isAuthenticated: boolean
  isLoading: boolean
  user: unknown
  error: { message: string } | undefined
} = {
  isAuthenticated: false,
  isLoading: false,
  user: undefined,
  error: undefined,
}

const signinRedirect = vi.fn()
const signoutRedirect = vi.fn()
const navigate = vi.fn()

vi.mock('react-oidc-context', () => ({
  useAuth: () => ({
    ...mockState,
    signinRedirect,
    signoutRedirect,
  }),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => navigate,
  }
})

beforeEach(() => {
  signinRedirect.mockClear()
  signoutRedirect.mockClear()
  navigate.mockClear()
  mockState = {
    isAuthenticated: false,
    isLoading: false,
    user: undefined,
    error: undefined,
  }
})

function renderCallback() {
  return render(
    <MemoryRouter>
      <AuthCallback />
    </MemoryRouter>,
  )
}

describe('AuthCallback', () => {
  it('renderiza splash de progresso enquanto isLoading=true', () => {
    mockState.isLoading = true
    mockState.isAuthenticated = false

    renderCallback()

    expect(screen.getByRole('status', { name: /concluindo login/i })).toBeInTheDocument()
    // Sem mensagem de erro nem CTA de retorno enquanto carrega.
    expect(screen.queryByRole('link', { name: /voltar ao inicio/i })).not.toBeInTheDocument()
  })

  it('navega pra /home quando autenticado com sucesso', () => {
    mockState.isLoading = false
    mockState.isAuthenticated = true

    renderCallback()

    expect(navigate).toHaveBeenCalledWith('/home', { replace: true })
  })

  it('renderiza mensagem de falha + link de retorno quando !isLoading && !isAuthenticated (CA-T3)', () => {
    mockState.isLoading = false
    mockState.isAuthenticated = false
    mockState.error = { message: 'invalid_grant' }

    renderCallback()

    // Mensagem em linguagem humana, sem stack trace.
    expect(
      screen.getByRole('heading', { name: /nao foi possivel completar o login/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/volte ao inicio e tente novamente/i)).toBeInTheDocument()

    // CTA de retorno acessivel via role+name e aponta pra /
    const link = screen.getByRole('link', { name: /voltar ao inicio/i })
    expect(link).toBeInTheDocument()
    expect(link.getAttribute('href')).toBe('/')

    // Nao chamou navigate('/home') em caso de falha.
    expect(navigate).not.toHaveBeenCalled()

    // Region anuncia erro pra leitores de tela.
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('mostra detalhe tecnico do erro quando disponivel, sem stack trace', () => {
    mockState.isLoading = false
    mockState.isAuthenticated = false
    mockState.error = { message: 'invalid_grant' }

    renderCallback()

    expect(screen.getByText(/detalhe tecnico:/i)).toBeInTheDocument()
    expect(screen.getByText(/invalid_grant/i)).toBeInTheDocument()
  })
})
