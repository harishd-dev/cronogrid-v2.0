'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SplashScreen from '@/components/ui/SplashScreen'
import TopNav from '@/components/layout/TopNav'
import Footer from '@/components/layout/Footer'

const FEATURES = [
  { icon: '📅', title: 'Smart Date Grid',     desc: 'Auto-generate rows for any date range. Weekends default to Leave. Quick presets for common periods.' },
  { icon: '⚡', title: 'Live Analytics',      desc: 'Six real-time summary cards update instantly as you edit — hours, leaves, averages computed live.' },
  { icon: '📤', title: 'Three Export Formats',desc: 'PDF (formatted A4 report), Excel XLSX (two sheets, fixed), and CSV with full summary rows.' },
  { icon: '🤖', title: 'AI-Powered Design',   desc: 'Built by an AI/ML developer — intelligent defaults, clean UX, and precise time calculations.' },
]

const SKILLS = [
  { label: 'Python',     highlight: true },
  { label: 'TensorFlow', highlight: true },
  { label: 'AI / ML',    highlight: true },
  { label: 'Next.js',    highlight: false },
  { label: 'Supabase',   highlight: false },
  { label: 'TypeScript', highlight: false },
  { label: 'Voice Tech', highlight: false },
  { label: 'React',      highlight: false },
]

export default function WelcomePage() {
  const router = useRouter()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    if (sessionStorage.getItem('cg_splash_seen')) setShowSplash(false)
  }, [])

  function handleSplashDone() {
    setShowSplash(false)
    sessionStorage.setItem('cg_splash_seen', '1')
  }

  if (showSplash) return <SplashScreen onDone={handleSplashDone} />

  return (
    <div className="page-shell">
      <TopNav crumb="Home" />
      <main style={{ flex: 1 }}>

        {/* ── Hero ── */}
        <div className="hero-wrap">
          <div className="hero-badge">
            <span className="badge-dot" />
            v2.0 — Work-Time &amp; Attendance Engine
          </div>
          <h1 className="hero-title">
            Track Every Hour.<br />
            <span className="grad">Own Your Time.</span>
          </h1>
          <p className="hero-desc">
            ChronoGrid is a next-gen attendance engine built for precision.
            Auto-calculate net hours, manage leave seamlessly, and export
            polished reports in seconds.
          </p>
          <div className="hero-btns">
            <button className="btn btn-primary" style={{ padding:'10px 24px', fontSize:13.5 }} onClick={() => router.push('/login')}>
              Get Started →
            </button>
            <button className="btn" style={{ padding:'10px 24px', fontSize:13.5 }} onClick={() => document.getElementById('features')?.scrollIntoView({ behavior:'smooth' })}>
              Explore Features
            </button>
          </div>
          <div className="hero-stats">
            {[['Next.js 14','Framework'],['Supabase','Database'],['PDF · XLSX · CSV','Exports'],['UUID Auth','Identity']].map(([v,l]) => (
              <div key={l}><div className="hs-val">{v}</div><div className="hs-lbl">{l}</div></div>
            ))}
          </div>
        </div>

        {/* ── Features ── */}
        <div className="section" id="features">
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
            <span className="section-label">Features</span>
            <div style={{ flex:1, height:1, background:'var(--bd)' }} />
          </div>
          <div className="feat-grid">
            {FEATURES.map(f => (
              <div key={f.title} className="feat-card">
                <div className="feat-card-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Portfolio / Developer ── */}
        <div className="section">
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
            <span className="section-label">Developer</span>
            <div style={{ flex:1, height:1, background:'var(--bd)' }} />
          </div>
          <div className="portfolio-card">
            <div className="portfolio-grid">
              <div>
                <div className="port-avatar">
                  HP
                  <div className="port-badge">🤖</div>
                </div>
              </div>
              <div>
                <div className="port-name">Harish P S</div>
                <div className="port-role">AI/ML Developer &amp; Tech Innovator</div>
                <p className="port-bio">
                  Computer Science student passionate about AI, machine learning, and building
                  solutions that make a real impact. From crafting voice assistants (Lyra) to
                  full-stack web apps — I turn complex ideas into elegant, user-friendly tools.
                  Hands-on with Python, TensorFlow, and modern web stacks.
                </p>
                <div className="port-tags">
                  {SKILLS.map(s => (
                    <span key={s.label} className={`ptag${s.highlight ? ' hi' : ''}`}>{s.label}</span>
                  ))}
                </div>
                <div className="port-links">
                  <a className="plink" href="https://harishps.vercel.app" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                    Portfolio
                  </a>
                  <a className="plink" href="https://github.com" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                    GitHub
                  </a>
                  <a className="plink" href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="section">
          <div className="cta-block">
            <h2>Ready to Take Control?</h2>
            <p>Enter your name and start tracking in seconds — no password, no friction.</p>
            <button className="btn btn-primary" style={{ padding:'11px 28px', fontSize:13.5 }} onClick={() => router.push('/login')}>
              Launch ChronoGrid →
            </button>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  )
}
