import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RequireAuth } from './RequireAuth'

// Mock do react-oidc-context — todos os campos que useAuth interno consome.
const signinRedirect = vi.fn()
const signoutRedirect = vi.fn()

let mockState: {
  isAuthenticated: boolean
  isLoading: boolean
  user: unknown
  error: unknown
} = {
  isAuthenticated: false,
  isLoading: false,
  user: undefined,
  error: undefined,
}

vi.mock('react-oidc-context', () => ({
  useAuth: () => ({
    ...mockState,
    signinRedirect,
    signoutRedirect,
  }),
}))

beforeEach(() => {
  signinRedirect.mockClear()
  signoutRedirect.mockClear()
  mockState = {
    isAuthenticated: false,
    isLoading: false,
    user: undefined,
    error: undefined,
  }
})

describe('RequireAuth', () => {
  it('redireciona pra login quando nao autenticado e nao carregando', () => {
    mockState = { isAuthenticated: false, isLoading: false, user: undefined, error: undefined }

    render(
      <RequireAuth>
        <div>conteudo protegido</div>
      </RequireAuth>,
    )

    expect(signinRedirect).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('conteudo protegido')).not.toBeInTheDocument()
  })

  it('renderiza splash de loading sem disparar redirect', () => {
    mockState = { isAuthenticated: false, isLoading: true, user: undefined, error: undefined }

    render(
      <RequireAuth>
        <div>conteudo protegido</div>
      </RequireAuth>,
    )

    expect(signinRedirect).not.toHaveBeenCalled()
    expect(screen.queryByText('conteudo protegido')).not.toBeInTheDocument()
  })

  it('renderiza children quando autenticado', () => {
    mockState = {
      isAuthenticated: true,
      isLoading: false,
      user: { profile: {} },
      error: undefined,
    }

    render(
      <RequireAuth>
        <div>conteudo protegido</div>
      </RequireAuth>,
    )

    expect(signinRedirect).not.toHaveBeenCalled()
    expect(screen.getByText('conteudo protegido')).toBeInTheDocument()
  })

  it('bloqueia acesso quando usuario nao tem nenhuma das roles exigidas', () => {
    mockState = {
      isAuthenticated: true,
      isLoading: false,
      user: { profile: { realm_access: { roles: ['user'] } } },
      error: undefined,
    }

    render(
      <RequireAuth roles={['admin']}>
        <div>conteudo protegido</div>
      </RequireAuth>,
    )

    expect(signinRedirect).not.toHaveBeenCalled()
    expect(screen.queryByText('conteudo protegido')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /acesso negado/i })).toBeInTheDocument()
  })

  it('libera acesso quando usuario tem ao menos uma das roles exigidas', () => {
    mockState = {
      isAuthenticated: true,
      isLoading: false,
      user: { profile: { realm_access: { roles: ['user', 'admin'] } } },
      error: undefined,
    }

    render(
      <RequireAuth roles={['admin']}>
        <div>conteudo protegido</div>
      </RequireAuth>,
    )

    expect(screen.getByText('conteudo protegido')).toBeInTheDocument()
  })
})
