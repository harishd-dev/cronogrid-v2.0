'use client'
import { useTheme } from '@/lib/theme'
export default function ThemeToggle() {
  const { isDark, toggle } = useTheme()
  return (
    <button className="theme-btn" onClick={toggle} title={isDark ? 'Switch to light' : 'Switch to dark'} aria-label="Toggle theme">
      {isDark ? '☀️' : '🌙'}
    </button>
  )
}
