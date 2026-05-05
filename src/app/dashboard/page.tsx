'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

import TopNav            from '@/components/layout/TopNav'
import Footer            from '@/components/layout/Footer'
import DateRangeControls from '@/components/timesheet/DateRangeControls'
import TimesheetGrid     from '@/components/timesheet/TimesheetGrid'
import AnalyticsCards    from '@/components/analytics/AnalyticsCards'
import ExportPanel       from '@/components/timesheet/ExportPanel'
import { ToastRoot, useToast } from '@/components/ui/Toast'

import {
  generateDateRange, computeAnalytics, calcNetHours,
  DEFAULT_IN, DEFAULT_OUT, DEFAULT_BREAK, newId, fmtHHMM,
} from '@/lib/calculations'
import { parseImportXLSX } from '@/lib/exports'
import { fetchTimesheets, upsertTimesheets, deleteTimesheet } from '@/lib/supabase'

import type { TimesheetRow, Profile, Analytics } from '@/types'

const EMPTY_ANALYTICS: Analytics = {
  totalDays:0, daysWorked:0, totalLeaves:0,
  totalHours:0, totalMinutes:0, avgHours:0, formattedTotal:'00:00',
}

export default function DashboardPage() {
  const router = useRouter()
  const { toasts, toast } = useToast()

  const [profile,      setProfile]      = useState<Profile | null>(null)
  const [rows,         setRows]         = useState<TimesheetRow[]>([])
  const [analytics,    setAnalytics]    = useState<Analytics>(EMPTY_ANALYTICS)
  const [isSaving,     setIsSaving]     = useState(false)
  const [savedAt,      setSavedAt]      = useState<Date | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Guard: require login
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('cg_profile')
      if (!raw) { router.replace('/login'); return }
      const p = JSON.parse(raw) as Profile
      if (!p?.id) { router.replace('/login'); return }
      setProfile(p)
      loadSaved(p)
    } catch { router.replace('/login') }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { setAnalytics(computeAnalytics(rows)) }, [rows])

  async function loadSaved(p: Profile) {
    try {
      const data = await fetchTimesheets(p.id)
      if (data.length > 0) {
        const mapped: TimesheetRow[] = data.map((d: any) => ({
          id:        d.id,
          dbId:      d.id,
          date:      d.date,
          dayOfWeek: format(new Date(d.date + 'T12:00:00'), 'EEEE'),
          status:    d.status as 'present' | 'leave',
          inTime:    d.in_time  ?? '',
          outTime:   d.out_time ?? '',
          breakMins: d.break_mins ?? 0,
          netHours:  Number(d.net_hours) ?? 0,
          isDirty:   false,
        }))
        setRows(mapped)
        toast.info(`Loaded ${data.length} records from your last session`)
      }
    } catch {
      try {
        const raw = localStorage.getItem(`cg_rows_${p.id}`)
        if (raw) { const saved = JSON.parse(raw) as TimesheetRow[]; setRows(saved); toast.info(`Loaded ${saved.length} records (local mode)`) }
      } catch { /* no saved data */ }
    }
  }

  const scheduleAutoSave = useCallback((updatedRows: TimesheetRow[]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => doSave(updatedRows), 1800)
  }, [])

  async function doSave(currentRows: TimesheetRow[], manual = false) {
    if (!profile || currentRows.length === 0) return
    const dirty = manual ? currentRows : currentRows.filter(r => r.isDirty)
    if (dirty.length === 0 && !manual) return
    setIsSaving(true)
    try {
      const records = dirty.map(r => ({
        user_id: profile.id, date: r.date,
        in_time:    r.status === 'leave' ? null : (r.inTime  || null),
        out_time:   r.status === 'leave' ? null : (r.outTime || null),
        break_mins: r.status === 'leave' ? 0    : r.breakMins,
        status:     r.status,
        net_hours:  r.netHours,
      }))
      await upsertTimesheets(records)
      setRows(prev => prev.map(r => ({ ...r, isDirty: false })))
      setSavedAt(new Date())
      if (manual) toast.success('Saved to Supabase')
    } catch {
      localStorage.setItem(`cg_rows_${profile.id}`, JSON.stringify(currentRows))
      setSavedAt(new Date())
      if (manual) toast.info('Saved locally (Supabase not configured)')
    } finally { setIsSaving(false) }
  }

  function handleGenerate(start: string, end: string) {
    setIsGenerating(true)
    setTimeout(() => {
      const newRows = generateDateRange(start, end)
      if (!newRows.length) { toast.error('Invalid date range'); setIsGenerating(false); return }
      setRows(newRows)
      toast.success(`Generated ${newRows.length} rows`)
      setIsGenerating(false)
    }, 100)
  }

  const handleChange = useCallback((id: string, patch: Partial<TimesheetRow>) => {
    setRows(prev => {
      const next = prev.map(r => r.id === id ? { ...r, ...patch, isDirty: true } : r)
      scheduleAutoSave(next)
      return next
    })
  }, [scheduleAutoSave])

  const handleDelete = useCallback(async (id: string) => {
    const row = rows.find(r => r.id === id)
    setRows(prev => prev.filter(r => r.id !== id))
    if (row?.dbId && profile) {
      try { await deleteTimesheet(row.dbId) } catch { /* silent */ }
    }
  }, [rows, profile])

  const handleAutoFill = useCallback(() => {
    if (!rows.length) { toast.error('Generate rows first'); return }
    setRows(prev => {
      const next = prev.map(r =>
        r.status === 'leave' ? r : {
          ...r,
          inTime: DEFAULT_IN, outTime: DEFAULT_OUT, breakMins: DEFAULT_BREAK,
          netHours: calcNetHours(DEFAULT_IN, DEFAULT_OUT, DEFAULT_BREAK),
          isDirty: true,
        }
      )
      scheduleAutoSave(next)
      return next
    })
    toast.success('Auto-filled present rows with 09:00–17:30 (30 min break)')
  }, [rows.length, scheduleAutoSave, toast])

  const handleImport = useCallback(async (file: File) => {
    try {
      const imported = await parseImportXLSX(file)
      if (!imported.length) { toast.error('No valid rows found in file'); return }
      const mapped: TimesheetRow[] = imported.map(r => ({
        id:        newId(),
        date:      r.date!,
        dayOfWeek: format(new Date(r.date! + 'T12:00:00'), 'EEEE'),
        status:    r.status ?? 'present',
        inTime:    r.inTime  ?? '',
        outTime:   r.outTime ?? '',
        breakMins: r.breakMins ?? 0,
        netHours:  calcNetHours(r.inTime ?? '', r.outTime ?? '', r.breakMins ?? 0),
        isDirty:   true,
      }))
      setRows(prev => {
        const keep = prev.filter(p => !mapped.find(m => m.date === p.date))
        return [...keep, ...mapped].sort((a, b) => a.date.localeCompare(b.date))
      })
      toast.success(`Imported ${mapped.length} rows from ${file.name}`)
    } catch (e: any) { toast.error(`Import failed: ${e?.message ?? 'Unknown error'}`) }
  }, [toast])

  const handleClear = useCallback(() => { setRows([]); toast.info('All rows cleared') }, [toast])

  function signOut() { sessionStorage.removeItem('cg_profile'); router.push('/login') }

  if (!profile) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
        <span className="spinner" style={{ width:22, height:22 }} />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <TopNav crumb="Dashboard" profile={profile} onHome={() => router.push('/welcome')} onSignOut={signOut} />
      <main className="main-content">

        {/* Heading */}
        <div className="dash-head">
          <div>
            <div className="dash-title">Attendance Dashboard</div>
            <div className="dash-sub">
              {format(new Date(), 'EEEE, dd MMMM yyyy')} ·&nbsp;
              <span style={{ color:'var(--ac)', fontWeight:700 }}>{profile.name}</span>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {isSaving && <span className="badge-saving">Saving…</span>}
            {savedAt && !isSaving && <span className="badge-saved">✓ Saved {format(savedAt,'HH:mm')}</span>}
            <button className="btn" style={{ fontSize:12 }} onClick={() => doSave(rows, true)} disabled={isSaving || !rows.length}>
              💾 Save
            </button>
          </div>
        </div>

        {/* Profile info */}
        <div className="info-row">
          <div className="info-box">
            <div className="info-box-label">👤 Employee</div>
            <div className="info-box-value">{profile.name}</div>
          </div>
          <div className="info-box">
            <div className="info-box-label">🔑 UUID</div>
            <div className="info-box-sub" style={{ fontSize:11, color:'var(--tx)' }}>{profile.id}</div>
          </div>
        </div>

        <div className="dash-layout">
          {/* LEFT */}
          <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
            <DateRangeControls onGenerate={handleGenerate} isGenerating={isGenerating} rowCount={rows.length} />

            <div style={{ marginBottom:8 }}>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--tx3)', marginBottom:8 }}>📊 Live Summary</div>
              <AnalyticsCards analytics={analytics} />
            </div>

            <TimesheetGrid
              rows={rows}
              onChange={handleChange}
              onDelete={handleDelete}
              onAutoFill={handleAutoFill}
              onImport={handleImport}
              onClear={handleClear}
              isSaving={isSaving}
            />
          </div>

          {/* RIGHT */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <ExportPanel rows={rows} analytics={analytics} profile={profile} />

            <div className="card">
              <div className="card-header"><span className="card-title">💡 Quick Guide</span></div>
              <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:11, fontSize:12, color:'var(--tx2)' }}>
                {[
                  ['1. Pick a date range',   'Use quick presets or custom dates, then hit Generate.'],
                  ['2. Auto-fill or edit',    'Auto-Fill sets 09:00–17:30 with 30 min break on all present rows.'],
                  ['3. Toggle leave days',    'Leave rows turn red with strikethrough and zero net hours.'],
                  ['4. Export your report',   'XLSX, PDF, or CSV — all downloaded directly to your device.'],
                ].map(([title, desc]) => (
                  <div key={title}>
                    <strong style={{ color:'var(--tx)', display:'block', marginBottom:2 }}>{title}</strong>
                    {desc}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span className="card-title">🗄️ Session</span></div>
              <div className="card-body" style={{ fontSize:12, color:'var(--tx2)', display:'flex', flexDirection:'column', gap:7 }}>
                {[
                  ['Total rows',  String(rows.length),                             'var(--tx)'],
                  ['Present',     String(rows.filter(r=>r.status==='present').length), 'var(--success)'],
                  ['Leave',       String(rows.filter(r=>r.status==='leave').length),   'var(--danger)'],
                ].map(([lbl, val, col]) => (
                  <div key={lbl} style={{ display:'flex', justifyContent:'space-between' }}>
                    <span>{lbl}</span>
                    <strong style={{ color: col }}>{val}</strong>
                  </div>
                ))}
                <div style={{ height:1, background:'var(--bd)' }} />
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span>Total hours</span>
                  <strong style={{ color:'var(--ac)' }}>{analytics.formattedTotal}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

      </main>
      <Footer />
      <ToastRoot toasts={toasts} />
    </div>
  )
}
