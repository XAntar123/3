import React, { useRef, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import type { Notification } from '@/types'

function timeAgo(dateStr: string, lang: 'ar' | 'en'): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return lang === 'ar' ? 'الآن' : 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)} ${lang === 'ar' ? 'د' : 'min'}`
  if (diff < 86400) return `${Math.floor(diff / 3600)} ${lang === 'ar' ? 'س' : 'hr'}`
  return `${Math.floor(diff / 86400)} ${lang === 'ar' ? 'ي' : 'd'}`
}

const NOTIF_ICONS: Record<Notification['type'], string> = {
  info: '💬',
  success: '✅',
  warning: '⚠️',
  error: '🚨',
}

interface NotifPanelProps {
  onClose: () => void
}

export function NotifPanel({ onClose }: NotifPanelProps) {
  const { notifications, markAllRead, markRead, lang } = useAppStore()
  const t = useT(lang)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  const unread = notifications.filter(n => !n.read)

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        insetInlineEnd: 0,
        width: 340,
        background: 'var(--s2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-lg)',
        boxShadow: 'var(--shadow-lg)',
        zIndex: 500,
        animation: 'fadeIn 0.2s ease',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--s3)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t('notifications')}</span>
          {unread.length > 0 && (
            <span style={{
              background: 'var(--danger)',
              color: '#fff',
              borderRadius: 99,
              padding: '1px 7px',
              fontSize: '0.7rem',
              fontWeight: 700,
            }}>
              {unread.length}
            </span>
          )}
        </div>
        {unread.length > 0 && (
          <button
            onClick={markAllRead}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontSize: '0.75rem',
              cursor: 'pointer',
              fontFamily: 'Cairo, sans-serif',
              fontWeight: 600,
            }}
          >
            {t('mark_all_read')}
          </button>
        )}
      </div>

      {/* List */}
      <div style={{ maxHeight: 380, overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>🔔</div>
            {t('no_notifications')}
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              onClick={() => markRead(notif.id)}
              style={{
                display: 'flex',
                gap: 12,
                padding: '12px 16px',
                borderBottom: '1px solid var(--border)',
                cursor: 'pointer',
                background: notif.read ? 'transparent' : 'var(--accent-bg)',
                transition: 'background 0.15s ease',
              }}
            >
              <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 2 }}>
                {NOTIF_ICONS[notif.type]}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 2 }}>
                  <span style={{
                    fontWeight: notif.read ? 500 : 700,
                    fontSize: '0.82rem',
                    color: 'var(--text)',
                  }}>
                    {notif.title}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--muted)', flexShrink: 0 }}>
                    {timeAgo(notif.createdAt, lang)}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: 1.4 }}>
                  {notif.message}
                </div>
              </div>
              {!notif.read && (
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  flexShrink: 0,
                  marginTop: 6,
                }} />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
