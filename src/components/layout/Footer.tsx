'use client'

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
)

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
)

const PortfolioIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
  </svg>
)

const SOCIAL = [
  { icon: <GithubIcon />,    label: 'GitHub',    href: 'https://github.com/Harishd-dev' },
  { icon: <LinkedInIcon />,  label: 'LinkedIn',  href: 'https://linkedin.com/in/harishd-dev' },
  { icon: <InstagramIcon />, label: 'Instagram', href: 'https://instagram.com/_harish.ps_/' },
  { icon: <PortfolioIcon />, label: 'Portfolio', href: 'https://harishps.vercel.app' },
]

export default function Footer() {
  return (
    <footer>
      <div className="foot-inner">
        <div className="foot-grid">
          <div>
            <div className="foot-brand">
              <div className="foot-brand-icon">⏱</div>
              <span className="foot-brand-name">ChronoGrid</span>
            </div>
            <p className="foot-desc">
              Work-Time &amp; Attendance Engine v2.0.<br />
              Built by Harish P S — AI/ML Developer &amp; Tech Innovator.
            </p>
            <div className="soc-row">
              {SOCIAL.map(({ icon, label, href }) => (
                <a key={label} className="soc-btn" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                  {icon}
                </a>
              ))}
            </div>
          </div>

          <div className="foot-col">
            <h4>Product</h4>
            <ul>
              {['Features','Analytics','Exports','Changelog'].map(i => (
                <li key={i}><a href="#">{i}</a></li>
              ))}
            </ul>
          </div>

          <div className="foot-col">
            <h4>Harish P S</h4>
            <ul>
              <li><a href="https://harishps.vercel.app" target="_blank" rel="noopener noreferrer">Portfolio</a></li>
              <li><a href="https://github.com/Harishd-dev" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href="https://linkedin.com/in/harishd-dev" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a href="https://harishps.vercel.app/#contact" target="_blank" rel="noopener noreferrer">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <p>© {new Date().getFullYear()} ChronoGrid · Work-Time &amp; Attendance Engine v2.0</p>
          <a href="https://harishps.vercel.app" target="_blank" rel="noopener noreferrer">
            Built by Harish P S ↗
          </a>
        </div>
      </div>
    </footer>
  )
}
