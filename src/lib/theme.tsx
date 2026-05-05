'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import type { Theme } from '@/types'

interface ThemeCtx { theme: Theme; isDark: boolean; toggle: () => void }
const Ctx = createContext<ThemeCtx>({ theme: 'dark', isDark: true, toggle: () => {} })

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')

  useEffect(() => {
    const saved = (localStorage.getItem('cg_theme') as Theme) || 'dark'
    apply(saved)
  }, [])

  function apply(t: Theme) {
    setTheme(t)
    document.documentElement.setAttribute('data-theme', t)
    localStorage.setItem('cg_theme', t)
  }

  return (
    <Ctx.Provider value={{ theme, isDark: theme === 'dark', toggle: () => apply(theme === 'dark' ? 'light' : 'dark') }}>
      {children}
    </Ctx.Provider>
  )
}

export const useTheme = () => useContext(Ctx)
