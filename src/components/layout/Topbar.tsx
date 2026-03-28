import React, { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { Avatar } from '@/components/ui'
import { NotifPanel } from '@/components/ui/NotifPanel'
import { useNavigate } from 'react-router-dom'

const PORTAL_LABELS: Record<string, { ar: string; en: string; icon: string }> = {
  admin:      { ar: 'الإدارة',      en: 'Admin',       icon: '🛡️' },
  market:     { ar: 'السوبر ماركت', en: 'Supermarket', icon: '🛒' },
  restaurant: { ar: 'المطعم',       en: 'Restaurant',  icon: '🍽️' },
}

export function Topbar() {
  const { user, logout } = useAuth()
  const { theme, lang, toggleTheme, setLang, unreadCount, getUnreadForRecipient, toggleSidebar } = useAppStore()
  const t = useT(lang)
  const navigate = useNavigate()
  const [showNotifs, setShowNotifs] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Resolve which recipient ID to use for unread messages
  const msgRecipientId = user?.portal === 'admin' ? 'admin' : user?.portal === 'market' ? 'c1' : 'c2'
  const unreadMessages = getUnreadForRecipient(msgRecipientId)
  const msgPath = user?.portal === 'admin' ? '/app/admin/messages' : user?.portal === 'market' ? '/app/market/messages' : '/app/restaurant/messages'

  const portal = user?.portal ?? 'admin'
  const portalInfo = PORTAL_LABELS[portal]

  function handleLangToggle() {
    setLang(lang === 'ar' ? 'en' : 'ar')
  }

  return (
    <div className="topbar">
      {/* Left */}
      <div className="topbar-left">
        <button className="topbar-menu-btn" onClick={toggleSidebar} aria-label="menu">
          ☰
        </button>

        {/* Portal badge */}
        <div className="topbar-portal-badge">
          <span>{portalInfo?.icon}</span>
          <span className="portal-text">
            {lang === 'ar' ? portalInfo?.ar : portalInfo?.en}
          </span>
        </div>
      </div>

      {/* Right */}
      <div className="topbar-right">
        {/* Language toggle */}
        <button
          className="topbar-icon-btn"
          onClick={handleLangToggle}
          title="تبديل اللغة / Switch Language"
          style={{ fontSize: '0.78rem', fontWeight: 700, width: 44 }}
        >
          {lang === 'ar' ? 'EN' : 'عر'}
        </button>

        {/* Theme toggle */}
        <button
          className="topbar-icon-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Messages button */}
        <div style={{ position: 'relative' }}>
          <button className="topbar-icon-btn" onClick={() => navigate(msgPath)} title={lang === 'ar' ? 'الرسائل' : 'Messages'}>
            💬
            {unreadMessages > 0 && (
              <span className="notif-badge" style={{ background: 'var(--danger)' }}>
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </button>
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            className="topbar-icon-btn"
            onClick={() => { setShowNotifs(!showNotifs); setShowUserMenu(false) }}
            title={t('notifications')}
          >
            🔔
            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>
          {showNotifs && <NotifPanel onClose={() => setShowNotifs(false)} />}
        </div>

        {/* User avatar / menu */}
        <div style={{ position: 'relative' }}>
          <Avatar
            name={user?.name ?? 'User'}
            onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifs(false) }}
          />
          {showUserMenu && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              insetInlineEnd: 0,
              background: 'var(--s2)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              minWidth: 200,
              boxShadow: 'var(--shadow-lg)',
              zIndex: 500,
              animation: 'fadeIn 0.2s ease',
              overflow: 'hidden',
            }}>
              {/* User info */}
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--s3)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{user?.email}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent)', marginTop: 4 }}>{user?.company}</div>
              </div>
              {/* Actions */}
              <div style={{ padding: 8 }}>
                <button
                  onClick={logout}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    background: 'none',
                    border: 'none',
                    borderRadius: 'var(--r-sm)',
                    color: 'var(--danger)',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontFamily: 'Cairo, sans-serif',
                    fontWeight: 600,
                    transition: 'background 0.15s ease',
                    textAlign: 'start',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(248,81,73,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  <span>🚪</span>
                  <span>{t('logout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
