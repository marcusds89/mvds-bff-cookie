import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/auth/useAuth'
import { Logo } from '@/shared/components/Logo'

export function AuthCallback() {
  const { isAuthenticated, isLoading, error } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/home', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  // Loading: aguardando troca code -> token
  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Concluindo login"
        className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]"
      >
        <div className="animate-pulse">
          <Logo size="lg" variant="full" />
        </div>
      </div>
    )
  }

  // Falha: provedor indisponivel ou troca de codigo falhou (CA-T3)
  if (!isAuthenticated) {
    return (
      <main
        role="alert"
        aria-live="assertive"
        className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)] px-6"
      >
        <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] p-8 text-center">
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">
            Nao foi possivel completar o login
          </h1>
          <p className="mt-3 text-[var(--color-text-secondary)]">
            Tivemos um problema ao concluir sua autenticacao. Volte ao inicio e
            tente novamente em alguns instantes.
          </p>
          {error?.message && (
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Detalhe tecnico: {error.message}
            </p>
          )}
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-accent-primary)] px-5 py-2 text-[var(--color-text-on-primary)] hover:bg-[var(--color-accent-primary-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus)]"
          >
            Voltar ao inicio
          </Link>
        </div>
      </main>
    )
  }

  // Sucesso transiente: useEffect ja vai navegar pra /home
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]"
    >
      <div className="animate-pulse">
        <Logo size="lg" variant="full" />
      </div>
    </div>
  )
}
