import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { MOCK_USERS } from '@/data/mockData'
import type { Portal } from '@/types'

const PORTAL_COLORS: Record<Portal, string> = {
  admin: 'var(--admin-primary)',
  market: 'var(--market-primary)',
  restaurant: 'var(--rest-primary)',
}
const PORTAL_LABELS: Record<Portal, { ar: string; en: string; icon: string }> = {
  admin:      { ar: 'بوابة الإدارة',       en: 'Admin Portal',      icon: '🛡️' },
  market:     { ar: 'بوابة السوبر ماركت',  en: 'Supermarket Portal', icon: '🛒' },
  restaurant: { ar: 'بوابة المطعم',        en: 'Restaurant Portal', icon: '🍽️' },
}

export function LoginPage() {
  const { portal } = useParams<{ portal: Portal }>()
  const navigate = useNavigate()
  const { login, user } = useAuth()
  const { lang, setLang, theme } = useAppStore()
  const t = useT(lang)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const validPortal = (portal as Portal) || 'admin'
  const portalUsers = MOCK_USERS.filter(u => u.portal === validPortal)
  const portalInfo = PORTAL_LABELS[validPortal]

  useEffect(() => {
    if (user) navigate(`/app/${user.portal}`, { replace: true })
    document.documentElement.setAttribute('data-portal', validPortal)
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  }, [user, navigate, validPortal, theme, lang])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError(t('login_error')); return }
    setError('')
    setLoading(true)
    const ok = await login(email, validPortal)
    setLoading(false)
    if (ok) {
      navigate(`/app/${validPortal}`, { replace: true })
    } else {
      setError(t('login_error'))
    }
  }

  function handleQuickLogin(userEmail: string) {
    setEmail(userEmail)
    setPassword('password')
  }

  return (
    <div className="login-screen">
      <div className="login-box">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-text" style={{ color: PORTAL_COLORS[validPortal] }}>
            {portalInfo.icon} NexaERP
          </div>
          <div className="login-portal-label">{lang === 'ar' ? portalInfo.ar : portalInfo.en}</div>
        </div>

        {/* Hint */}
        <div className="login-hint">
          {t('login_hint')} — <strong>{t('login_hint')}</strong>
          <br />
          <span style={{ color: 'var(--accent)', fontSize: '0.72rem' }}>
            {lang === 'ar' ? 'انقر على مستخدم للدخول السريع ↓' : 'Click a user for quick login ↓'}
          </span>
        </div>

        {/* Quick login chips */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>
            {lang === 'ar' ? 'المستخدمون المتاحون:' : 'Available users:'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {portalUsers.map(u => (
              <button
                key={u.id}
                className="login-user-chip"
                onClick={() => handleQuickLogin(u.email)}
                style={{ borderColor: email === u.email ? PORTAL_COLORS[validPortal] : undefined }}
              >
                <span style={{ fontWeight: 600 }}>{u.name}</span>
                <span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>{u.email}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">{t('login_email')}</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="example@nexaerp.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label">{t('login_password')}</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            className="btn btn-primary btn-lg w-full"
            type="submit"
            disabled={loading}
            style={{ background: PORTAL_COLORS[validPortal], marginBottom: 12 }}
          >
            {loading ? (
              <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
            ) : (
              t('login_btn')
            )}
          </button>

          <button
            type="button"
            className="btn btn-ghost w-full"
            onClick={() => navigate('/')}
          >
            ← {t('login_back')}
          </button>
        </form>

        {/* Lang toggle */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          >
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>
      </div>
    </div>
  )
}
