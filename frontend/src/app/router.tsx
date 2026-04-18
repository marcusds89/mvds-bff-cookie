import { createBrowserRouter } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { WelcomePage } from '@/features/autenticacao-e-portal-inicial/pages/WelcomePage'
import { AuthCallback } from '@/features/autenticacao-e-portal-inicial/pages/AuthCallback'
import { AuthenticatedHome } from '@/features/autenticacao-e-portal-inicial/pages/AuthenticatedHome'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <WelcomePage />,
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />,
  },
  {
    path: '/home',
    element: (
      <RequireAuth>
        <AuthenticatedHome />
      </RequireAuth>
    ),
  },
])
