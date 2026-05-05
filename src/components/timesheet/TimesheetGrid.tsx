'use client'
import { useRef, useCallback } from 'react'
import StatusToggle from './StatusToggle'
import { calcNetHours, fmtHHMMShort } from '@/lib/calculations'
import type { TimesheetRow } from '@/types'

interface Props {
  rows:       TimesheetRow[]
  onChange:   (id: string, patch: Partial<TimesheetRow>) => void
  onDelete:   (id: string) => void
  onAutoFill: () => void
  onImport:   (file: File) => void
  onClear:    () => void
  isSaving?:  boolean
}

function Row({ row, index, onChange, onDelete }: {
  row: TimesheetRow; index: number
  onChange: (id: string, p: Partial<TimesheetRow>) => void
  onDelete: (id: string) => void
}) {
  const lv = row.status === 'leave'
  const [y, m, d] = row.date.split('-')
  const isWe = ['Saturday','Sunday'].includes(row.dayOfWeek)

  const handleTime = useCallback((field: 'inTime'|'outTime', val: string) => {
    const inT  = field === 'inTime'  ? val : row.inTime
    const outT = field === 'outTime' ? val : row.outTime
    onChange(row.id, { [field]: val, netHours: calcNetHours(inT, outT, row.breakMins) })
  }, [row, onChange])

  const handleBreak = useCallback((val: string) => {
    const b = Math.max(0, parseInt(val) || 0)
    onChange(row.id, { breakMins: b, netHours: calcNetHours(row.inTime, row.outTime, b) })
  }, [row, onChange])

  const handleStatus = useCallback((s: 'present'|'leave') => {
    onChange(row.id, { status: s, netHours: s === 'leave' ? 0 : calcNetHours(row.inTime, row.outTime, row.breakMins) })
  }, [row, onChange])

  return (
    <tr className={lv ? 'leave-row' : ''}>
      <td className="ns"><span style={{ fontSize:10,color:'var(--tx3)',fontFamily:'monospace' }}>{index+1}</span></td>
      <td><span style={{ fontFamily:'monospace',fontSize:12,fontWeight:600 }}>{d}/{m}/{y}</span></td>
      <td className="ns"><span className={`day-badge ${isWe ? 'day-we' : 'day-wk'}`}>{row.dayOfWeek.slice(0,3)}</span></td>
      <td className="ns"><StatusToggle status={row.status} onChange={handleStatus} /></td>
      <td>{lv ? <span style={{color:'var(--tx3)'}}>—</span> : <input type="time" className="t-time" value={row.inTime}  onChange={e => handleTime('inTime',  e.target.value)} />}</td>
      <td>{lv ? <span style={{color:'var(--tx3)'}}>—</span> : <input type="time" className="t-time" value={row.outTime} onChange={e => handleTime('outTime', e.target.value)} />}</td>
      <td>{lv ? <span style={{color:'var(--tx3)'}}>—</span> : <input type="number" className="t-break" min={0} max={480} value={row.breakMins} onChange={e => handleBreak(e.target.value)} />}</td>
      <td className="ns">
        <span className={`net-hours ${lv ? 'nh-lv' : row.netHours > 0 ? 'nh-pos' : 'nh-zero'}`}>
          {lv ? '0:00' : fmtHHMMShort(row.netHours)}
        </span>
      </td>
      <td className="ns"><button type="button" className="del-btn" onClick={() => onDelete(row.id)} title="Delete row">✕</button></td>
    </tr>
  )
}

export default function TimesheetGrid({ rows, onChange, onDelete, onAutoFill, onImport, onClear, isSaving }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) { onImport(f); e.target.value = '' }
  }

  const present = rows.filter(r => r.status === 'present').length
  const leave   = rows.filter(r => r.status === 'leave').length

  return (
    <div className="card">
      <div className="table-toolbar">
        <button type="button" className="btn" onClick={onAutoFill} disabled={!rows.length} style={{ fontSize:12 }}>🪄 Auto-Fill</button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()} style={{ fontSize:12 }}>📂 Import XLSX</button>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display:'none' }} onChange={handleFile} />
        <div className="toolbar-right">
          {isSaving && <span className="badge-saving">Saving…</span>}
          {rows.length > 0 && (
            <button type="button" className="btn btn-danger" onClick={onClear} style={{ fontSize:12 }}>🗑 Clear</button>
          )}
          <span className="row-badge">{rows.length} rows</span>
        </div>
      </div>

      <div className="table-scroll">
        <table className="ts-table">
          <thead>
            <tr>
              <th style={{width:30}}>#</th>
              <th style={{width:86}}>Date</th>
              <th style={{width:60}}>Day</th>
              <th style={{width:118}}>Status</th>
              <th style={{width:96}}>In Time</th>
              <th style={{width:96}}>Out Time</th>
              <th style={{width:62}}>Break<br/><span style={{fontWeight:400,textTransform:'none',fontSize:9}}>(min)</span></th>
              <th style={{width:82}}>Net Hours</th>
              <th style={{width:30}}></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <div className="empty-state">
                    <div className="empty-icon">📅</div>
                    <p>Select a date range above and click <strong>Generate Rows</strong></p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <Row key={row.id} row={row} index={i} onChange={onChange} onDelete={onDelete} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="table-footer">
          <span>{present} present</span>
          <span>{leave} leave</span>
        </div>
      )}
    </div>
  )
}
