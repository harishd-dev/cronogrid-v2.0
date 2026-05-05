export interface Profile {
  id: string
  name: string
  name_lower: string
  created_at: string
}

export interface TimesheetRow {
  id: string
  dbId?: string
  date: string
  dayOfWeek: string
  status: 'present' | 'leave'
  inTime: string
  outTime: string
  breakMins: number
  netHours: number
  isDirty?: boolean
}

export interface Analytics {
  totalDays: number
  daysWorked: number
  totalLeaves: number
  totalHours: number
  totalMinutes: number
  avgHours: number
  formattedTotal: string
}

export interface ToastMsg {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  text: string
}

export type Theme = 'dark' | 'light'
