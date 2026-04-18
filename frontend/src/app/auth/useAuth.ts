import { useAuth as useOidcAuth } from 'react-oidc-context'
import { useCallback } from 'react'

export function useAuth() {
  const auth = useOidcAuth()

  const login = useCallback(() => {
    return auth.signinRedirect()
  }, [auth])

  const logout = useCallback(() => {
    return auth.signoutRedirect()
  }, [auth])

  const getAccessToken = useCallback(async (): Promise<string> => {
    if (auth.user?.access_token) {
      return auth.user.access_token
    }
    throw new Error('No access token available')
  }, [auth.user])

  const hasRole = useCallback(
    (role: string): boolean => {
      const profile = auth.user?.profile as Record<string, unknown> | undefined
      if (!profile) return false

      const realmAccess = profile.realm_access as { roles?: string[] } | undefined
      return realmAccess?.roles?.includes(role) ?? false
    },
    [auth.user],
  )

  return {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    error: auth.error,
    login,
    logout,
    getAccessToken,
    hasRole,
  }
}
