'use client'
import { useState } from 'react'
import { exportPDF, exportXLSX, exportCSV } from '@/lib/exports'
import type { TimesheetRow, Analytics, Profile } from '@/types'

interface Props { rows: TimesheetRow[]; analytics: Analytics; profile: Profile }

export default function ExportPanel({ rows, analytics, profile }: Props) {
  const [loading, setLoading] = useState<'pdf'|'xlsx'|'csv'|null>(null)
  const disabled = rows.length === 0

  async function handle(fmt: 'pdf'|'xlsx'|'csv') {
    if (disabled || loading) return
    setLoading(fmt)
    try {
      if (fmt === 'pdf')  await exportPDF (rows, profile, analytics)
      if (fmt === 'xlsx') await exportXLSX(rows, profile, analytics)
      if (fmt === 'csv')       exportCSV  (rows, profile, analytics)
    } catch (e) { console.error('Export error', e) }
    finally { setLoading(null) }
  }

  const EXPORTS = [
    { fmt:'pdf'  as const, label:'Export PDF',         desc:'Formatted A4 landscape report',     icon:'📄', cls:'er-pdf'  },
    { fmt:'xlsx' as const, label:'Export Excel (XLSX)', desc:'Two sheets: data + summary',         icon:'📊', cls:'er-xlsx' },
    { fmt:'csv'  as const, label:'Export CSV',          desc:'Raw values with summary rows',       icon:'📋', cls:'er-csv'  },
  ]

  return (
    <div className="card">
      <div className="card-header"><span className="card-title">📤 Export Report</span></div>
      <div className="card-body">
        <div className="export-list">
          {EXPORTS.map(e => (
            <button key={e.fmt} type="button"
              className={`export-row ${e.cls}`}
              onClick={() => handle(e.fmt)}
              disabled={disabled || loading !== null}
            >
              <div className="export-icon">
                {loading === e.fmt ? <span className="spinner" /> : e.icon}
              </div>
              <div>
                <div className="export-title">{e.label}</div>
                <div className="export-desc">{e.desc}</div>
              </div>
              {loading !== e.fmt && <span className="export-arrow">↓</span>}
            </button>
          ))}
        </div>
        {disabled && (
          <p style={{ fontSize: 11.5, color: 'var(--tx3)', textAlign: 'center', marginTop: 10 }}>
            Generate rows first to enable exports
          </p>
        )}
      </div>
    </div>
  )
}
