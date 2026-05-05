import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/lib/theme'

export const metadata: Metadata = {
  title: 'ChronoGrid — Work-Time & Attendance Engine',
  description: 'A next-gen work-hour and attendance tracking system by Harish P S.',
  authors: [{ name: 'Harish P S', url: 'https://harishps.vercel.app' }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevent FOUC — read saved theme before first paint */}
        <script dangerouslySetInnerHTML={{
          __html: `(function(){try{var t=localStorage.getItem('cg_theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){}})()`,
        }} />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
