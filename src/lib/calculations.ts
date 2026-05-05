import { format, eachDayOfInterval, parseISO, isWeekend } from 'date-fns'
import type { TimesheetRow, Analytics } from '@/types'

export const DEFAULT_IN    = '09:00'
export const DEFAULT_OUT   = '17:30'
export const DEFAULT_BREAK = 30

export function timeToMins(t: string): number {
  if (!t) return 0
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function calcNetHours(inT: string, outT: string, brk: number): number {
  if (!inT || !outT) return 0
  const net = timeToMins(outT) - timeToMins(inT) - (brk || 0)
  return Math.max(0, Math.round((net / 60) * 100) / 100)
}

export function fmtHHMM(totalH: number): string {
  const h = Math.floor(totalH)
  const m = Math.round((totalH - h) * 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function fmtHHMMShort(h: number): string {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  return `${hh}:${String(mm).padStart(2, '0')}`
}

export function generateDateRange(start: string, end: string): TimesheetRow[] {
  if (!start || !end || start > end) return []
  try {
    return eachDayOfInterval({ start: parseISO(start), end: parseISO(end) }).map(day => {
      const weekend = isWeekend(day)
      return {
        id:        `local-${format(day, 'yyyy-MM-dd')}-${Math.random().toString(36).slice(2, 7)}`,
        date:      format(day, 'yyyy-MM-dd'),
        dayOfWeek: format(day, 'EEEE'),
        status:    weekend ? 'leave' : 'present',
        inTime:    '',
        outTime:   '',
        breakMins: 0,
        netHours:  0,
        isDirty:   true,
      } as TimesheetRow
    })
  } catch { return [] }
}

export function computeAnalytics(rows: TimesheetRow[]): Analytics {
  const daysWorked  = rows.filter(r => r.status === 'present').length
  const totalLeaves = rows.filter(r => r.status === 'leave').length
  const totalHours  = rows
    .filter(r => r.status === 'present')
    .reduce((a, r) => a + r.netHours, 0)
  const rounded = Math.round(totalHours * 100) / 100
  return {
    totalDays:      rows.length,
    daysWorked,
    totalLeaves,
    totalHours:     rounded,
    totalMinutes:   Math.round(rounded * 60),
    avgHours:       daysWorked > 0 ? Math.round((rounded / daysWorked) * 100) / 100 : 0,
    formattedTotal: fmtHHMM(rounded),
  }
}

export function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
