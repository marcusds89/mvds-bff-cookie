import { useState, useCallback } from 'react'
import { useAuth } from '@/app/auth/useAuth'
import { Topbar } from '@/shared/components/Topbar'
import { Logo } from '@/shared/components/Logo'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'

function LogOutIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

function getUserDisplayName(profile: Record<string, unknown> | undefined): string {
  if (!profile) return ''
  if (typeof profile.given_name === 'string' && profile.given_name) return profile.given_name
  if (typeof profile.name === 'string' && profile.name) {
    return profile.name.split(' ')[0] ?? profile.name
  }
  if (typeof profile.preferred_username === 'string' && profile.preferred_username)
    return profile.preferred_username
  if (typeof profile.email === 'string' && profile.email) return profile.email
  return ''
}

function getUserFullIdentity(profile: Record<string, unknown> | undefined): string {
  if (!profile) return ''
  const parts: string[] = []
  if (typeof profile.given_name === 'string') parts.push(profile.given_name)
  if (typeof profile.family_name === 'string') parts.push(profile.family_name)
  if (parts.length > 0) return parts.join(' ')
  if (typeof profile.email === 'string') return profile.email
  if (typeof profile.preferred_username === 'string') return profile.preferred_username
  return ''
}

export function AuthenticatedHome() {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const profile = user?.profile as Record<string, unknown> | undefined
  const firstName = getUserDisplayName(profile)
  const identity = getUserFullIdentity(profile)

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true)
    try {
      await logout()
    } catch {
      setIsLoggingOut(false)
    }
  }, [logout])

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface-base)]">
      <Topbar
        left={
          <>
            <Logo size="sm" variant="mark" decorative />
            <span className="text-sm font-medium text-[var(--color-text-primary)]">
              MVDS Cookie
            </span>
          </>
        }
        right={
          <>
            <span className="text-sm text-[var(--color-text-secondary)]">{identity}</span>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LogOutIcon />}
              loading={isLoggingOut}
              onClick={handleLogout}
            >
              {isLoggingOut ? 'Saindo...' : 'Sair'}
            </Button>
          </>
        }
      />

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <Card elevated padding="lg" className="w-full max-w-[560px] text-center">
          <h1
            className="text-3xl font-semibold tracking-tight text-[var(--color-text-primary)]"
            tabIndex={-1}
          >
            Bem-vindo, {firstName || 'usuario'}.
          </h1>
        </Card>
      </main>
    </div>
  )
}
