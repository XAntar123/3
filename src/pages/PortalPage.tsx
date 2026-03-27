import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import type { Portal } from '@/types'

const PORTALS: { id: Portal; icon: string; color: string }[] = [
  { id: 'admin',      icon: '🛡️', color: 'admin' },
  { id: 'market',     icon: '🛒', color: 'market' },
  { id: 'restaurant', icon: '🍽️', color: 'rest' },
]

export function PortalPage() {
  const navigate = useNavigate()
  const { user, setPortal } = useAuth()
  const { lang, setLang, toggleTheme, theme } = useAppStore()
  const t = useT(lang)

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate(`/app/${user.portal}`, { replace: true })
  }, [user, navigate])

  // Sync theme on portal page
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
    document.documentElement.removeAttribute('data-portal')
  }, [theme, lang])

  function handlePortalSelect(portal: Portal) {
    setPortal(portal)
    navigate(`/login/${portal}`)
  }

  return (
    <div className="portal-screen">
      {/* Lang & Theme controls */}
      <div style={{ position: 'absolute', top: 20, insetInlineEnd: 20, display: 'flex', gap: 8 }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          style={{ minWidth: 50 }}
        >
          {lang === 'ar' ? 'EN' : 'عر'}
        </button>
        <button
          className="btn btn-secondary btn-sm btn-icon"
          onClick={toggleTheme}
          title="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Header */}
      <div className="portal-header fade-in">
        <div className="portal-logo">NexaERP v4</div>
        <p className="portal-tagline">{t('portal_subtitle')}</p>
      </div>

      {/* Portal cards */}
      <div>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 24 }}>
          {t('portal_choose')}
        </p>
        <div className="portal-cards fade-in">
          {PORTALS.map(p => (
            <div
              key={p.id}
              className={`portal-card ${p.color}`}
              onClick={() => handlePortalSelect(p.id)}
            >
              <div className="portal-card-icon">{p.icon}</div>
              <div className="portal-card-name">
                {t(`portal_${p.id}` as Parameters<typeof t>[0])}
              </div>
              <div className="portal-card-desc">
                {t(`portal_${p.id}_desc` as Parameters<typeof t>[0])}
              </div>
              <div style={{ marginTop: 8 }}>
                <span className="btn btn-secondary btn-sm" style={{ pointerEvents: 'none' }}>
                  {t('login_btn')} →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ color: 'var(--muted)', fontSize: '0.75rem', textAlign: 'center' }}>
        NexaERP v4.0 — Built with React 18 + TypeScript + Vite
      </div>
    </div>
  )
}
