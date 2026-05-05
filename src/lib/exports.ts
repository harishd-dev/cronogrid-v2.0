import type { TimesheetRow, Analytics, Profile } from '@/types'
import { fmtHHMMShort, fmtHHMM } from './calculations'
import { format } from 'date-fns'

function safeName(n: string) {
  return n.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')
}

// Works in ALL browser contexts including sandboxed iframes
function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a   = document.createElement('a')
  a.style.display = 'none'
  a.href     = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, 500)
}

// CSV
export function exportCSV(rows: TimesheetRow[], profile: Profile, analytics: Analytics) {
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const header = ['#','Date','Day','Status','In Time','Out Time','Break (min)','Net (HH:MM)','Net (decimal)']
  const body = rows.map((r, i) => {
    const lv = r.status === 'leave'
    return [i+1, r.date, r.dayOfWeek, lv?'Leave':'Present',
      lv?'':r.inTime, lv?'':r.outTime, lv?0:r.breakMins,
      lv?'0:00':fmtHHMMShort(r.netHours), lv?'0.00':r.netHours.toFixed(2)]
  })
  const summary = [
    [], ['=== SUMMARY ==='],
    ['Employee',     profile.name],
    ['UUID',         profile.id],
    ['Generated',    format(new Date(), 'yyyy-MM-dd HH:mm')],
    ['Total Days',   analytics.totalDays],
    ['Days Worked',  analytics.daysWorked],
    ['Total Leaves', analytics.totalLeaves],
    ['Total Hours',  analytics.formattedTotal],
    ['Total Minutes',analytics.totalMinutes],
    ['Avg Hrs/Day',  analytics.avgHours.toFixed(2)],
  ]
  const csv = [[...header], ...body, ...summary]
    .map(row => row.map(c => q(c)).join(',')).join('\n')
  triggerDownload(
    new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }),
    `chronogrid_${safeName(profile.name)}_${format(new Date(), 'yyyyMMdd')}.csv`
  )
}

// XLSX
export async function exportXLSX(rows: TimesheetRow[], profile: Profile, analytics: Analytics) {
  const XLSX = await import('xlsx')
  const wb   = XLSX.utils.book_new()

  // Sheet 1 – Timesheet data
  const sheet1: (string | number)[][] = [[
    '#','Date','Day of Week','Status',
    'In Time','Out Time','Break (min)',
    'Net Hours (HH:MM)','Net Hours (decimal)',
  ]]
  rows.forEach((r, i) => {
    const lv = r.status === 'leave'
    sheet1.push([
      i + 1, r.date, r.dayOfWeek,
      lv ? 'Leave' : 'Present',
      lv ? '' : (r.inTime  || ''),
      lv ? '' : (r.outTime || ''),
      lv ? 0  : r.breakMins,
      lv ? '0:00' : fmtHHMMShort(r.netHours),
      lv ? 0      : parseFloat(r.netHours.toFixed(2)),
    ])
  })
  const ws1 = XLSX.utils.aoa_to_sheet(sheet1)
  ws1['!cols'] = [5,13,14,10,10,10,13,18,20].map(wch => ({ wch }))
  XLSX.utils.book_append_sheet(wb, ws1, 'Timesheet')

  // Sheet 2 – Summary
  const sheet2: (string | number)[][] = [
    ['Field', 'Value'],
    ['Employee',              profile.name],
    ['Employee ID (UUID)',    profile.id],
    ['Report Generated',      format(new Date(), 'yyyy-MM-dd HH:mm')],
    [''],
    ['Total Days',            analytics.totalDays],
    ['Days Worked (Present)', analytics.daysWorked],
    ['Total Leaves',          analytics.totalLeaves],
    [''],
    ['Total Hours (HH:MM)',   analytics.formattedTotal],
    ['Total Hours (decimal)', parseFloat(analytics.totalHours.toFixed(2))],
    ['Total Minutes',         analytics.totalMinutes],
    ['Average Hours / Day',   parseFloat(analytics.avgHours.toFixed(2))],
  ]
  const ws2 = XLSX.utils.aoa_to_sheet(sheet2)
  ws2['!cols'] = [{ wch: 28 }, { wch: 40 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary')

  // CRITICAL FIX: write() → Uint8Array → Blob → manual anchor download
  const raw = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer
  triggerDownload(
    new Blob([raw], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    `chronogrid_${safeName(profile.name)}_${format(new Date(), 'yyyyMMdd')}.xlsx`
  )
}

// PDF
export async function exportPDF(rows: TimesheetRow[], profile: Profile, analytics: Analytics) {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default
  const doc       = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pw = doc.internal.pageSize.getWidth()
  const ph = doc.internal.pageSize.getHeight()

  // Header bar
  doc.setFillColor(8, 12, 20); doc.rect(0, 0, pw, 26, 'F')
  doc.setFillColor(0, 198, 255); doc.rect(0, 0, pw, 2.5, 'F')
  doc.setTextColor(221, 227, 240)
  doc.setFontSize(14); doc.setFont('helvetica', 'bold')
  doc.text('ChronoGrid — Work-Time & Attendance Report', 14, 12)
  doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(122, 138, 170)
  doc.text(
    `Employee: ${profile.name}   |   ID: ${profile.id.slice(0, 22)}…   |   ${format(new Date(), 'dd MMM yyyy, HH:mm')}`,
    14, 20
  )

  const tableRows = rows.map((r, i) => {
    const lv = r.status === 'leave'
    return [i+1, r.date, r.dayOfWeek.slice(0,3), lv?'Leave':'Present',
      lv?'—':(r.inTime||'—'), lv?'—':(r.outTime||'—'),
      lv?'—':r.breakMins, lv?'0:00':fmtHHMMShort(r.netHours)]
  })

  autoTable(doc, {
    head: [['#','Date','Day','Status','In Time','Out Time','Break','Net Hours']],
    body: tableRows, startY: 32,
    styles:      { fontSize: 7.5, cellPadding: 3, font: 'helvetica' },
    headStyles:  { fillColor: [15, 22, 38], textColor: [150, 165, 200], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 247, 255] },
    columnStyles: {
      0:{cellWidth:10,halign:'center'}, 1:{cellWidth:26}, 2:{cellWidth:18},
      3:{cellWidth:22,halign:'center'}, 4:{cellWidth:22,halign:'center'},
      5:{cellWidth:22,halign:'center'}, 6:{cellWidth:18,halign:'center'},
      7:{cellWidth:22,halign:'center',fontStyle:'bold'},
    },
    didParseCell: (d: any) => {
      if (d.section === 'body' && rows[d.row.index]?.status === 'leave')
        d.cell.styles.textColor = [200, 50, 80]
    },
  })

  const fy = (doc as any).lastAutoTable.finalY + 7
  if (fy + 22 < ph) {
    doc.setFillColor(236, 245, 255); doc.setDrawColor(0, 198, 255); doc.setLineWidth(0.4)
    doc.roundedRect(14, fy, pw - 28, 22, 2, 2, 'FD')
    const cols: [string, string][] = [
      ['Total Days',  String(analytics.totalDays)],
      ['Days Worked', String(analytics.daysWorked)],
      ['Leaves',      String(analytics.totalLeaves)],
      ['Total Hours', analytics.formattedTotal],
      ['Total Mins',  String(analytics.totalMinutes)],
      ['Avg Hrs/Day', analytics.avgHours.toFixed(2)],
    ]
    const iw = (pw - 32) / 6
    cols.forEach(([label, val], i) => {
      const x = 18 + i * iw
      doc.setFont('helvetica','normal'); doc.setTextColor(90,100,130); doc.setFontSize(7); doc.text(label, x, fy+12)
      doc.setFont('helvetica','bold');   doc.setTextColor(15,22,38);   doc.setFontSize(8); doc.text(val,   x, fy+18)
    })
  }

  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(7); doc.setTextColor(120, 135, 165)
    doc.text(
      `ChronoGrid · Work-Time & Attendance Engine · Page ${i} of ${pages}`,
      pw / 2, ph - 5, { align: 'center' }
    )
  }

  triggerDownload(
    doc.output('blob'),
    `chronogrid_${safeName(profile.name)}_${format(new Date(), 'yyyyMMdd')}.pdf`
  )
}

export async function parseImportXLSX(file: File): Promise<Partial<TimesheetRow>[]> {
  const XLSX = await import('xlsx') // ✅ FIXED (no .default)

  const buffer = await file.arrayBuffer()
  const wb = XLSX.read(buffer, { type: 'array' })

  if (!wb.SheetNames.length) return []

  const ws = wb.Sheets[wb.SheetNames[0]]
  if (!ws) return []

  const json = XLSX.utils.sheet_to_json(ws, {
    raw: false,
    defval: ''
  }) as Record<string, any>[]

  return json.map((row) => {
    const dateRaw =
      row['Date'] || row['date'] || row['DATE'] || ''

    const inTime = String(
      row['In Time'] || row['InTime'] || row['in_time'] || row['In-Time'] || ''
    ).trim()

    const outTime = String(
      row['Out Time'] || row['OutTime'] || row['out_time'] || row['Out-Time'] || ''
    ).trim()

    const statusRaw = String(
      row['Status'] || row['status'] || 'present'
    ).toLowerCase()

    const breakRaw =
      row['Break'] || row['break_mins'] || row['Break (min)'] || 0

    const breakMins = Number(breakRaw) || 0

    // ✅ FIXED DATE HANDLING
    let date = ''

    if (dateRaw) {
      // Case 1: Excel serial number
      if (typeof dateRaw === 'number') {
        const parsed = XLSX.SSF.parse_date_code(dateRaw)
        if (parsed) {
          date = `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`
        }
      } else {
        // Case 2: Normal string date
        const d = new Date(dateRaw)
        if (!isNaN(d.getTime())) {
          date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        }
      }
    }

    return {
      date,
      inTime,
      outTime,
      status: statusRaw.includes('leave') ? 'leave' : 'present',
      breakMins,
    }
  }).filter(r => r.date)
}