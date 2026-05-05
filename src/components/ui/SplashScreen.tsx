'use client'
import { useEffect, useRef, useState } from 'react'

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress]     = useState(0)
  const [subVisible, setSubVisible] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef     = useRef<ReturnType<typeof setTimeout> | null>(null)

  const NAME      = 'HARISH P S'
  const chars     = NAME.split('')
  const nonSpace  = chars.filter(c => c !== ' ').length
  const PER_LETTER = 100

  useEffect(() => {
    if (!containerRef.current) return
    const spans = containerRef.current.querySelectorAll<HTMLSpanElement>('.sl:not(.sp)')
    let shown = 0

    function tick() {
      if (shown >= spans.length) {
        setSubVisible(true)
        timerRef.current = setTimeout(exit, 750)
        return
      }
      spans[shown].classList.add('v')
      shown++
      setProgress(Math.round((shown / nonSpace) * 100))
      timerRef.current = setTimeout(tick, PER_LETTER)
    }

    timerRef.current = setTimeout(tick, 450)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function exit() {
    const el = document.getElementById('splash-root')
    if (el) {
      el.style.transition = 'opacity .5s ease, transform .5s ease'
      el.style.opacity    = '0'
      el.style.transform  = 'scale(1.03)'
    }
    setTimeout(onDone, 520)
  }

  return (
    <div id="splash-root" className="splash">
      <div className="splash-grid" />
      <div className="splash-glow" />
      <div className="splash-inner">
        <span className="splash-tag">Work-Time &amp; Attendance Engine</span>
        <div className="splash-logo">ChronoGrid</div>
        <div className="splash-name" ref={containerRef}>
          {chars.map((ch, i) =>
            ch === ' '
              ? <span key={i} className="sl sp" />
              : <span key={i} className="sl">{ch}</span>
          )}
        </div>
        <span className={`splash-sub${subVisible ? ' v' : ''}`}>
          AI/ML Developer &amp; Tech Innovator
        </span>
        <div style={{ width: 220, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="splash-pct">Initialising</span>
            <span className="splash-pct">{progress}%</span>
          </div>
          <div className="splash-bar-wrap">
            <div className="splash-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[0,1,2].map(i => (
            <div key={i} className="splash-dot" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </div>
    </div>
  )
}
