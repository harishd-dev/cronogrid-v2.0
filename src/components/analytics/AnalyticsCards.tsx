'use client'
import type { Analytics } from '@/types'

interface Props { analytics: Analytics }

const CARDS = [
  { key: 'totalDays',      label: 'Total Days',   sub: 'in period',    icon: '📆', cls: 'sc-cyan'   },
  { key: 'daysWorked',     label: 'Days Worked',  sub: 'present',      icon: '✅', cls: 'sc-green'  },
  { key: 'totalLeaves',    label: 'Total Leaves', sub: 'days off',     icon: '🏖️', cls: 'sc-red'    },
  { key: 'formattedTotal', label: 'Total Hours',  sub: 'HH:MM format', icon: '⏱',  cls: 'sc-teal'  },
  { key: 'totalMinutes',   label: 'Total Mins',   sub: 'accumulated',  icon: '⏳', cls: 'sc-amber'  },
  { key: 'avgHours',       label: 'Avg / Day',    sub: 'worked days',  icon: '📈', cls: 'sc-purple' },
] as const

export default function AnalyticsCards({ analytics }: Props) {
  const fmt = (key: string, val: Analytics[keyof Analytics]) => {
    if (key === 'formattedTotal') return String(val)
    if (key === 'avgHours')       return (val as number).toFixed(2) + 'h'
    if (key === 'totalMinutes')   return (val as number).toLocaleString()
    return String(val)
  }

  return (
    <div className="analytics-grid">
      {CARDS.map(c => (
        <div key={c.key} className={`stat-card ${c.cls}`}>
          <div className="stat-icon">{c.icon}</div>
          <div className="stat-val">{fmt(c.key, analytics[c.key as keyof Analytics])}</div>
          <div className="stat-label">{c.label}</div>
          <div className="stat-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  )
}
