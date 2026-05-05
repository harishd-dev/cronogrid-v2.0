'use client'
import { useState, useCallback } from 'react'
import type { ToastMsg } from '@/types'

export function useToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([])
  const add = useCallback((type: ToastMsg['type'], text: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(p => [...p, { id, type, text }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000)
  }, [])
  return {
    toasts,
    toast: {
      success: (t: string) => add('success', t),
      error:   (t: string) => add('error',   t),
      info:    (t: string) => add('info',     t),
      warning: (t: string) => add('warning',  t),
    },
  }
}

export function ToastRoot({ toasts }: { toasts: ToastMsg[] }) {
  return (
    <div id="toast-root">
      {toasts.map(t => (
        <div key={t.id} className={`toast-item ${t.type}`}>
          {t.type === 'success' ? '✓ ' : t.type === 'error' ? '✕ ' : 'ℹ '}{t.text}
        </div>
      ))}
    </div>
  )
}
