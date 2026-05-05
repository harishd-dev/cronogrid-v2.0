'use client'
import { useRouter } from 'next/navigation'
import ThemeToggle from '@/components/ui/ThemeToggle'
import type { Profile } from '@/types'

interface Props {
  crumb?:    string
  profile?:  Profile
  onSignOut?: () => void
  onHome?:   () => void
}

export default function TopNav({ crumb, profile, onSignOut, onHome }: Props) {
  const router = useRouter()
  const initials = profile
    ? profile.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'CG'

  return (
    <header className="topnav">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="nav-brand" onClick={() => router.push('/welcome')}>
          <div className="nav-logo-icon">⏱</div>
          <div>
            <div className="nav-logo-text">ChronoGrid</div>
            <div className="nav-tagline">Work-Time &amp; Attendance Engine</div>
          </div>
        </div>
        {crumb && (
          <>
            <div className="nav-sep" />
            <span className="nav-crumb">{crumb}</span>
          </>
        )}
      </div>

      <div className="nav-right">
        {profile && (
          <div className="user-chip">
            <div className="user-av">{initials}</div>
            <div className="user-name">{profile.name}</div>
          </div>
        )}
        <ThemeToggle />
        {onHome && (
          <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={onHome}>Home</button>
        )}
        {onSignOut && (
          <button className="btn btn-danger" style={{ fontSize: 12 }} onClick={onSignOut}>Sign Out</button>
        )}
      </div>
    </header>
  )
}
