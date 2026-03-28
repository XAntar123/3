import React, { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { Topbar } from './Topbar'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '@/components/ui/Toast'
import { MobileBottomNav } from './MobileBottomNav'

const SHORTCUTS = [
  { key: 'F1', label: { ar: 'نقطة البيع',    en: 'POS' } },
  { key: 'F2', label: { ar: 'شاشة المطبخ',   en: 'KDS' } },
  { key: 'F3', label: { ar: 'الطاولات',       en: 'Tables' } },
  { key: '?',  label: { ar: 'اختصارات',       en: 'Shortcuts' } },
]

export function AppShell() {
  const { user } = useAuth()
  const { theme, lang, addToast } = useAppStore()
  const navigate = useNavigate()
  const [showHelp, setShowHelp] = useState(false)

  // Sync HTML attributes on mount and when theme/lang change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
    if (user?.portal) {
      document.documentElement.setAttribute('data-portal', user.portal)
    }
  }, [theme, lang, user?.portal])

  // Global keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'F1') { e.preventDefault(); navigate('/app/market/pos'); addToast('info', lang === 'ar' ? 'F1 — نقطة البيع' : 'F1 — POS') }
      if (e.key === 'F2') { e.preventDefault(); navigate('/app/rest/kds');   addToast('info', lang === 'ar' ? 'F2 — شاشة المطبخ' : 'F2 — KDS') }
      if (e.key === 'F3') { e.preventDefault(); navigate('/app/rest/tables'); addToast('info', lang === 'ar' ? 'F3 — الطاولات' : 'F3 — Tables') }
      if (e.key === '?')  { setShowHelp(h => !h) }
      if (e.key === 'Escape') { setShowHelp(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lang, navigate])

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar />
        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
      <ToastContainer />

      {/* Keyboard shortcut hint — desktop only */}
      <button onClick={() => setShowHelp(h => !h)} title={lang === 'ar' ? 'اختصارات لوحة المفاتيح (؟)' : 'Keyboard shortcuts (?)'}
        className="hide-mobile"
        style={{ position: 'fixed', bottom: 20, insetInlineEnd: 20, width: 36, height: 36, borderRadius: '50%', background: 'var(--s3)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--muted)', fontWeight: 700, fontSize: '1rem', zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        ?
      </button>

      {showHelp && (
        <div style={{ position: 'fixed', bottom: 64, insetInlineEnd: 20, background: 'var(--s2)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 16, zIndex: 91, minWidth: 200, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10, color: 'var(--text)' }}>
            {lang === 'ar' ? '⌨️ اختصارات لوحة المفاتيح' : '⌨️ Keyboard Shortcuts'}
          </div>
          {SHORTCUTS.map(s => (
            <div key={s.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 16 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{lang === 'ar' ? s.label.ar : s.label.en}</span>
              <kbd style={{ padding: '2px 8px', background: 'var(--s3)', border: '1px solid var(--border)', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: 'var(--accent)' }}>{s.key}</kbd>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8, fontSize: '0.7rem', color: 'var(--muted)' }}>
            ESC {lang === 'ar' ? 'لإغلاق النوافذ' : 'to close modals'}
          </div>
        </div>
      )}
    </div>
  )
}
