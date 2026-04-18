import type { ReactNode } from 'react'
import { useAuth } from './useAuth'
import { Logo } from '@/shared/components/Logo'

interface RequireAuthProps {
  children: ReactNode
  roles?: string[]
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const { isAuthenticated, isLoading, login, hasRole } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]">
        <div className="animate-pulse">
          <Logo size="lg" variant="mark" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    void login()
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]">
        <div className="animate-pulse">
          <Logo size="lg" variant="mark" />
        </div>
      </div>
    )
  }

  if (roles && roles.length > 0) {
    const hasRequiredRole = roles.some((role) => hasRole(role))
    if (!hasRequiredRole) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--color-surface-base)]">
          <div className="text-center">
            <h1 className="text-3xl font-semibold text-[var(--color-text-primary)]">
              Acesso negado
            </h1>
            <p className="mt-2 text-[var(--color-text-secondary)]">
              Voce nao tem permissao para acessar esta pagina.
            </p>
          </div>
        </main>
      )
    }
  }

  return <>{children}</>
}
