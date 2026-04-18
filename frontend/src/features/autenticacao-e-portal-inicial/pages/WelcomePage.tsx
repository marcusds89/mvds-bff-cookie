import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/auth/useAuth'
import { Logo } from '@/shared/components/Logo'
import { Button } from '@/shared/components/Button'

export function WelcomePage() {
  const { isAuthenticated, isLoading, login } = useAuth()
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState<string | null>(null)
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/home', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleLogin = useCallback(async () => {
    setLoginError(null)
    setIsRedirecting(true)
    try {
      await login()
    } catch {
      setLoginError(
        'Nao foi possivel contactar o servico de autenticacao. Tente novamente em alguns instantes.',
      )
      setIsRedirecting(false)
    }
  }, [login])

  // Loading state: OIDC provider hydrating
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]">
        <div className="animate-pulse">
          <Logo size="xl" variant="full" />
        </div>
      </div>
    )
  }

  // Already authenticated — redirect handled by useEffect, show nothing
  if (isAuthenticated) {
    return null
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface-base)]">
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="flex w-full max-w-[480px] flex-col items-center text-center">
          <Logo size="xl" variant="full" />

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[var(--color-text-primary)] md:text-4xl max-sm:text-3xl">
            MVDS Cookie
          </h1>

          <p className="mt-2 text-lg text-[var(--color-text-secondary)]">
            Gestao de instalacoes de sistemas.
          </p>

          {loginError && (
            <div
              role="alert"
              aria-live="assertive"
              className="mt-8 flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-state-danger)] bg-[var(--color-surface-raised)] p-4 text-left"
            >
              <span className="mt-0.5 shrink-0 text-[var(--color-state-danger)]" aria-hidden="true">
                <WarningIcon />
              </span>
              <span className="text-sm text-[var(--color-text-primary)]">{loginError}</span>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={isRedirecting}
            onClick={handleLogin}
            className="mt-8 max-sm:w-full"
          >
            {isRedirecting ? 'Conectando...' : 'Entrar'}
          </Button>
        </div>
      </main>

      <footer className="flex items-center justify-between px-6 py-4 text-xs text-[var(--color-text-muted)]">
        <span>&copy; MVDS Cookie</span>
        <span>v0.1</span>
      </footer>
    </div>
  )
}

function WarningIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}
