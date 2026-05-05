'use client'
import { useState } from 'react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subDays } from 'date-fns'

interface Props {
  onGenerate:   (start: string, end: string) => void
  isGenerating: boolean
  rowCount:     number
}

const fmtDate = (d: Date) => format(d, 'yyyy-MM-dd')

const QUICK = [
  { label: 'This Month',   fn: () => { const n=new Date(); return [fmtDate(startOfMonth(n)), fmtDate(endOfMonth(n))] } },
  { label: 'Last Month',   fn: () => { const n=new Date(); const lm=new Date(n.getFullYear(),n.getMonth()-1,1); return [fmtDate(startOfMonth(lm)), fmtDate(endOfMonth(lm))] } },
  { label: 'This Week',    fn: () => { const n=new Date(); return [fmtDate(startOfWeek(n,{weekStartsOn:1})), fmtDate(endOfWeek(n,{weekStartsOn:1}))] } },
  { label: 'Last 30 Days', fn: () => { const n=new Date(); return [fmtDate(subDays(n,29)), fmtDate(n)] } },
]

export default function DateRangeControls({ onGenerate, isGenerating, rowCount }: Props) {
  const now = new Date()
  const [start, setStart] = useState(fmtDate(startOfMonth(now)))
  const [end,   setEnd]   = useState(fmtDate(endOfMonth(now)))

  const dayCount = start && end && start <= end
    ? Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1
    : 0

  function applyQuick(fn: () => string[]) {
    const [s, e] = fn()
    setStart(s); setEnd(e)
  }

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="card-header"><span className="card-title">📅 Date Range</span></div>
      <div className="card-body">
        <div className="quick-pills">
          {QUICK.map(q => (
            <button key={q.label} type="button" className="qpill" onClick={() => applyQuick(q.fn)}>{q.label}</button>
          ))}
        </div>
        <div className="date-row">
          <div>
            <label className="label">Start Date</label>
            <input type="date" className="input" value={start} max={end} onChange={e => setStart(e.target.value)} />
          </div>
          <div>
            <label className="label">End Date</label>
            <input type="date" className="input" value={end} min={start} onChange={e => setEnd(e.target.value)} />
          </div>
        </div>
        {dayCount > 0 && (
          <div className="date-preview" style={{ display: 'block' }}>
            <strong>{dayCount}</strong> day{dayCount !== 1 ? 's' : ''} selected
            {rowCount > 0 && ` · replaces ${rowCount} existing rows`}
          </div>
        )}
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', marginTop: 10, padding: '10px' }}
          onClick={() => onGenerate(start, end)}
          disabled={!start || !end || start > end || isGenerating}
        >
          {isGenerating ? '⚡ Generating…' : '⚡ Generate Rows'}
        </button>
      </div>
    </div>
  )
}
