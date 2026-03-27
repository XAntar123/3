import React, { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'

const ICONS: Record<string, string> = {
  success: '✅',
  error:   '🚨',
  warning: '⚠️',
  info:    '💬',
}

const COLORS: Record<string, string> = {
  success: '#3fb950',
  error:   '#f85149',
  warning: '#d29922',
  info:    '#58a6ff',
}

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore()

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        insetInlineStart: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

function ToastItem({
  toast,
  onClose,
}: {
  toast: { id: string; message: string; type: string; title?: string }
  onClose: () => void
}) {
  useEffect(() => {
    const id = setTimeout(onClose, 4000)
    return () => clearTimeout(id)
  }, [onClose])

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '12px 16px',
        background: 'var(--s2)',
        border: `1px solid ${COLORS[toast.type] ?? COLORS.info}`,
        borderInlineStart: `4px solid ${COLORS[toast.type] ?? COLORS.info}`,
        borderRadius: 'var(--r-md)',
        boxShadow: 'var(--shadow-lg)',
        minWidth: 280,
        maxWidth: 360,
        pointerEvents: 'all',
        animation: 'slideInToast 0.3s ease',
        cursor: 'pointer',
      }}
      onClick={onClose}
    >
      <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{ICONS[toast.type]}</span>
      <div style={{ flex: 1 }}>
        {toast.title && (
          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: COLORS[toast.type], marginBottom: 2 }}>
            {toast.title}
          </div>
        )}
        <div style={{ fontSize: '0.82rem', color: 'var(--text)', lineHeight: 1.4 }}>
          {toast.message}
        </div>
      </div>
      <button
        style={{
          background: 'none', border: 'none', color: 'var(--muted)',
          cursor: 'pointer', fontSize: '0.8rem', padding: 0, marginTop: 1,
        }}
      >
        ✕
      </button>
    </div>
  )
}
