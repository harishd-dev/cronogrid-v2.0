'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import TopNav from '@/components/layout/TopNav'
import { findProfile, createProfile, verifyProfile } from '@/lib/supabase'
import type { Profile } from '@/types'

type Step = 'idle' | 'checking' | 'creating' | 'verifying' | 'done' | 'error'
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export default function LoginPage() {
  const router   = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [step, setStep] = useState<Step>('idle')
  const [msg,  setMsg]  = useState('')

  useEffect(() => {
    inputRef.current?.focus()
    try {
      const saved = sessionStorage.getItem('cg_profile')
      if (saved) { const p = JSON.parse(saved) as Profile; if (p?.id) router.replace('/dashboard') }
    } catch { /* ignore */ }
  }, [router])

  const steps: Step[] = ['checking','creating','verifying']
  function dotCls(s: Step) {
    const ci = steps.indexOf(step), si = steps.indexOf(s)
    return ci > si ? 'done' : ci === si ? 'act' : ''
  }
  function lineCls(s: Step) { return steps.indexOf(step) > steps.indexOf(s) ? 'done' : '' }

  async function doLogin() {
    const trimmed = name.trim()
    if (trimmed.length < 2) return
    const btn = document.getElementById('login-cta') as HTMLButtonElement
    btn.disabled = true; btn.textContent = 'Processing…'
    try {
      setStep('checking'); setMsg('Checking profile…')
      await sleep(500)
      const existing = await findProfile(trimmed)
      if (existing) {
        setStep('verifying'); setMsg('Profile found — verifying…')
        await sleep(400)
        const ok = await verifyProfile(existing.id)
        if (!ok) throw new Error('Verification failed')
        finish(existing, false); return
      }
      setStep('creating'); setMsg('Creating your account…')
      await sleep(500)
      const created = await createProfile(trimmed)
      setStep('verifying'); setMsg('Verifying record…')
      await sleep(400)
      const ok = await verifyProfile(created.id)
      if (!ok) throw new Error('Post-insert verification failed')
      finish(created, true)
    } catch (err: any) {
      const isEnv = err?.message?.includes('placeholder') || err?.message?.includes('fetch failed')
      setStep('error')
      setMsg(isEnv ? 'Supabase not configured — running in local demo mode…' : (err?.message || 'Something went wrong.'))
      if (isEnv) {
        await sleep(800)
        const demoId = 'demo-' + Math.random().toString(36).slice(2,10)
        const demo: Profile = { id: demoId, name: trimmed, name_lower: trimmed.toLowerCase(), created_at: new Date().toISOString() }
        finish(demo, true)
      } else {
        btn.disabled = false; btn.textContent = 'Enter ChronoGrid →'
      }
    }
  }

  function finish(profile: Profile, isNew: boolean) {
    setStep('done')
    setMsg((isNew ? '✓ Account created!' : '✓ Welcome back!') + ' Redirecting…')
    sessionStorage.setItem('cg_profile', JSON.stringify(profile))
    setTimeout(() => router.push('/dashboard'), 900)
  }

  const busy    = ['checking','creating','verifying'].includes(step)
  const success = step === 'done'
  const error   = step === 'error'
  const msgCls  = success ? 'msg-success' : error ? 'msg-error' : 'msg-info'

  return (
    <div className="page-shell">
      <TopNav crumb="Sign In" />
      <div className="login-shell">
        <div className="login-card">
          <div className="login-logo">⏱ ChronoGrid</div>
          <div className="login-tagline">Work-Time &amp; Attendance Engine</div>
          <p className="login-sub">
            Enter your name to access the dashboard. New users are registered
            automatically with a Supabase UUID.
          </p>

          <div style={{ marginBottom: 14 }}>
            <label className="label">Full Name</label>
            <input
              ref={inputRef}
              type="text"
              className="input"
              placeholder="e.g. Harish P S"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !busy) doLogin() }}
              disabled={busy || success}
            />
          </div>

          {(busy || success || error) && (
            <div className={`login-msg ${msgCls}`} style={{ display: 'block', marginBottom: 10 }}>
              {msg}
              {busy && (
                <div className="step-track" style={{ marginTop: 10 }}>
                  <div className={`step-dot ${dotCls('checking')}`}>{dotCls('checking') === 'done' ? '✓' : '1'}</div>
                  <div className={`step-line ${lineCls('checking')}`} />
                  <div className={`step-dot ${dotCls('creating')}`}>{dotCls('creating') === 'done' ? '✓' : '2'}</div>
                  <div className={`step-line ${lineCls('creating')}`} />
                  <div className={`step-dot ${dotCls('verifying')}`}>{dotCls('verifying') === 'done' ? '✓' : '3'}</div>
                  <span className="step-label">
                    {step === 'checking' ? 'Checking profile…' : step === 'creating' ? 'Creating account…' : 'Verifying record…'}
                  </span>
                </div>
              )}
            </div>
          )}

          {!success && (
            <button id="login-cta" type="button" className="login-cta" onClick={doLogin} disabled={busy || name.trim().length < 2}>
              Enter ChronoGrid →
            </button>
          )}

          {success && (
            <div style={{ height:3, background:'var(--bd)', borderRadius:99, overflow:'hidden', marginTop:12 }}>
              <div style={{ height:'100%', background:'var(--grd)', borderRadius:99, animation:'grow .9s ease forwards' }} />
              <style>{`@keyframes grow{from{width:0}to{width:100%}}`}</style>
            </div>
          )}

          <p style={{ textAlign:'center', fontSize:11, color:'var(--tx3)', marginTop:18 }}>
            No password required · Powered by Supabase UUID
          </p>
          <button type="button" className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', marginTop:10 }} onClick={() => router.push('/welcome')}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
