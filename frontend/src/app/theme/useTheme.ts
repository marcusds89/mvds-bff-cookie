import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      setTheme: (theme: Theme) => {
        set({ theme })
        applyTheme(theme)
      },
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        set({ theme: next })
        applyTheme(next)
      },
    }),
    {
      name: 'mvds-cookie:theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme)
        }
      },
    },
  ),
)

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}

// Apply dark theme immediately on load
if (typeof document !== 'undefined') {
  const stored = localStorage.getItem('mvds-cookie:theme')
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored)
      let theme: Theme = 'dark'
      if (typeof parsed === 'object' && parsed !== null && 'state' in parsed) {
        const state = (parsed as Record<string, unknown>).state
        if (typeof state === 'object' && state !== null && 'theme' in state) {
          const t = (state as Record<string, unknown>).theme
          if (t === 'dark' || t === 'light') {
            theme = t
          }
        }
      }
      document.documentElement.dataset.theme = theme
    } catch {
      document.documentElement.dataset.theme = 'dark'
    }
  } else {
    document.documentElement.dataset.theme = 'dark'
  }
}
