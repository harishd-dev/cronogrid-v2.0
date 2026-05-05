'use client'
interface Props {
  status:   'present' | 'leave'
  onChange: (s: 'present' | 'leave') => void
}
export default function StatusToggle({ status, onChange }: Props) {
  return (
    <div className="status-toggle">
      <button type="button" className={`st-btn${status === 'present' ? ' present' : ''}`} onClick={() => onChange('present')}>Present</button>
      <button type="button" className={`st-btn${status === 'leave'   ? ' leave'   : ''}`} onClick={() => onChange('leave')}>Leave</button>
    </div>
  )
}
