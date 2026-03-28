import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, SectionHeader, Btn } from '@/components/ui'
import type { SystemMessage, MessageType, MessagePriority } from '@/types'

const COMPANIES = [
  { id: 'c1', name: 'سوبر ماركت النور',  icon: '🛒' },
  { id: 'c2', name: 'مطعم البرج',        icon: '🍽️' },
  { id: 'c3', name: 'Spice Hub',         icon: '🌶️' },
]

const TYPE_META: Record<MessageType, { label: string; labelEn: string; icon: string; color: string }> = {
  announcement: { label: 'إعلان',   labelEn: 'Announcement', icon: '📢', color: 'var(--accent)' },
  alert:        { label: 'تنبيه',   labelEn: 'Alert',        icon: '⚠️', color: 'var(--warning)' },
  update:       { label: 'تحديث',  labelEn: 'Update',       icon: '🔄', color: 'var(--info)' },
  inquiry:      { label: 'استفسار', labelEn: 'Inquiry',      icon: '❓', color: 'var(--success)' },
}

type Tab = 'inbox' | 'sent'

interface ComposeForm {
  toId: 'all' | string
  subject: string
  body: string
  type: MessageType
  priority: MessagePriority
}

const EMPTY_FORM: ComposeForm = { toId: 'all', subject: '', body: '', type: 'announcement', priority: 'normal' }

export function AdminMessages() {
  const { lang, systemMessages, sendMessage, markMessageRead, deleteMessage } = useAppStore()
  const ar = lang === 'ar'
  const [tab, setTab] = useState<Tab>('inbox')
  const [composing, setComposing] = useState(false)
  const [form, setForm] = useState<ComposeForm>(EMPTY_FORM)
  const [selected, setSelected] = useState<SystemMessage | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  // Inbox = messages sent TO admin from companies
  const inbox = systemMessages.filter(m => m.toId === 'admin').sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  // Sent = messages sent FROM admin
  const sent  = systemMessages.filter(m => m.fromId === 'admin').sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unreadInbox = inbox.filter(m => !m.read).length

  const list = tab === 'inbox' ? inbox : sent

  function openMessage(msg: SystemMessage) {
    setSelected(msg)
    if (!msg.read && msg.toId === 'admin') markMessageRead(msg.id)
  }

  function handleSend() {
    if (!form.subject.trim() || !form.body.trim()) return
    sendMessage({
      fromId: 'admin',
      fromName: ar ? 'مدير النظام' : 'System Admin',
      toId: form.toId,
      subject: form.subject,
      body: form.body,
      type: form.type,
      priority: form.priority,
    })
    setForm(EMPTY_FORM)
    setComposing(false)
    setTab('sent')
  }

  function handleReply(msg: SystemMessage) {
    setForm({ toId: msg.fromId, subject: `رد: ${msg.subject}`, body: '', type: 'inquiry', priority: 'normal' })
    setSelected(null)
    setComposing(true)
  }

  function timeAgo(iso: string) {
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
    if (mins < 60) return `${mins}m`
    if (mins < 1440) return `${Math.floor(mins/60)}h`
    return `${Math.floor(mins/1440)}d`
  }

  return (
    <div style={{ display: 'flex', gap: 0, height: 'calc(100vh - 120px)', overflow: 'hidden' }}>

      {/* ── Sidebar panel ── */}
      <div style={{ width: 280, minWidth: 240, borderInlineEnd: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 10 }}>
            💬 {ar ? 'الرسائل' : 'Messages'}
          </div>
          <Btn style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setComposing(true); setSelected(null) }}>
            ✏️ {ar ? 'رسالة جديدة' : 'New Message'}
          </Btn>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {(['inbox', 'sent'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ flex: 1, padding: '10px 0', border: 'none', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontWeight: 700, fontSize: '0.8rem',
                background: 'transparent', color: tab === t ? 'var(--accent)' : 'var(--muted)',
                borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', transition: 'all .15s' }}>
              {t === 'inbox'
                ? `📥 ${ar ? 'الوارد' : 'Inbox'}${unreadInbox > 0 ? ` (${unreadInbox})` : ''}`
                : `📤 ${ar ? 'المُرسَل' : 'Sent'}`}
            </button>
          ))}
        </div>

        {/* Message list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {list.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--muted)', fontSize: '0.82rem' }}>
              📭 {ar ? 'لا توجد رسائل' : 'No messages'}
            </div>
          ) : list.map(msg => {
            const meta = TYPE_META[msg.type]
            const isSelected = selected?.id === msg.id
            const isUnread = !msg.read && msg.toId === 'admin'
            const recipientName = msg.toId === 'all' ? (ar ? 'جميع الشركات' : 'All Companies')
              : COMPANIES.find(c => c.id === msg.toId)?.name ?? msg.toId
            return (
              <div key={msg.id} onClick={() => openMessage(msg)}
                style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                  background: isSelected ? 'var(--accent-bg)' : isUnread ? 'var(--s2)' : 'transparent',
                  borderInlineStart: isSelected ? `3px solid var(--accent)` : '3px solid transparent',
                  transition: 'background .1s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 3 }}>
                  <span style={{ fontWeight: isUnread ? 800 : 600, fontSize: '0.82rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {msg.subject}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--muted)', marginInlineStart: 6, whiteSpace: 'nowrap' }}>{timeAgo(msg.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--muted)' }}>
                  <span style={{ color: meta.color }}>{meta.icon}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tab === 'inbox' ? msg.fromName : `→ ${recipientName}`}
                  </span>
                  {msg.priority === 'urgent' && <span style={{ color: 'var(--danger)', fontWeight: 700, fontSize: '0.65rem' }}>🔴</span>}
                  {isUnread && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Main area ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {composing ? (
          /* ── Compose ── */
          <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>✏️ {ar ? 'إنشاء رسالة جديدة' : 'Compose Message'}</h3>
              <button onClick={() => { setComposing(false) }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '1.2rem' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 620 }}>
              <div>
                <label className="form-label">{ar ? 'إرسال إلى' : 'Send To'}</label>
                <select className="form-input" value={form.toId} onChange={e => setForm(f => ({ ...f, toId: e.target.value }))}>
                  <option value="all">{ar ? '📢 جميع الشركات (جماعي)' : '📢 All Companies (Broadcast)'}</option>
                  {COMPANIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'نوع الرسالة' : 'Message Type'}</label>
                  <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as MessageType }))}>
                    {(Object.entries(TYPE_META) as [MessageType, typeof TYPE_META[MessageType]][]).map(([k, v]) => (
                      <option key={k} value={k}>{v.icon} {ar ? v.label : v.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">{ar ? 'الأولوية' : 'Priority'}</label>
                  <select className="form-input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as MessagePriority }))}>
                    <option value="normal">{ar ? '⚪ عادي' : '⚪ Normal'}</option>
                    <option value="urgent">{ar ? '🔴 عاجل' : '🔴 Urgent'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">{ar ? 'الموضوع' : 'Subject'} *</label>
                <input className="form-input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  placeholder={ar ? 'موضوع الرسالة...' : 'Message subject...'} />
              </div>

              <div>
                <label className="form-label">{ar ? 'نص الرسالة' : 'Message Body'} *</label>
                <textarea className="form-input" rows={6} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                  placeholder={ar ? 'اكتب رسالتك هنا...' : 'Write your message here...'} />
              </div>

              {/* Preview recipient */}
              {form.toId && (
                <div style={{ padding: '10px 14px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {ar ? 'سيتم الإرسال إلى: ' : 'Will be sent to: '}
                  <strong style={{ color: 'var(--fg)' }}>
                    {form.toId === 'all'
                      ? (ar ? 'جميع الشركات (جماعي)' : 'All Companies (Broadcast)')
                      : COMPANIES.find(c => c.id === form.toId)?.name}
                  </strong>
                  {form.priority === 'urgent' && <span style={{ color: 'var(--danger)', marginInlineStart: 8 }}> · 🔴 {ar ? 'رسالة عاجلة' : 'Urgent'}</span>}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <Btn onClick={handleSend} disabled={!form.subject.trim() || !form.body.trim()}>
                  📤 {ar ? 'إرسال' : 'Send'}
                </Btn>
                <Btn variant="outline" onClick={() => { setComposing(false); setForm(EMPTY_FORM) }}>
                  {ar ? 'إلغاء' : 'Cancel'}
                </Btn>
              </div>
            </div>
          </div>
        ) : selected ? (
          /* ── Message view ── */
          <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: '1.4rem' }}>{TYPE_META[selected.type].icon}</span>
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem' }}>{selected.subject}</h3>
                  {selected.priority === 'urgent' && (
                    <span style={{ padding: '2px 8px', borderRadius: 99, background: 'var(--danger)20', color: 'var(--danger)', fontSize: '0.72rem', fontWeight: 700 }}>
                      🔴 {ar ? 'عاجل' : 'Urgent'}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {ar ? 'من: ' : 'From: '}<strong style={{ color: 'var(--fg)' }}>{selected.fromName}</strong>
                  {' · '}
                  {ar ? 'إلى: ' : 'To: '}
                  <strong style={{ color: 'var(--fg)' }}>
                    {selected.toId === 'all' ? (ar ? 'جميع الشركات' : 'All Companies')
                      : selected.toId === 'admin' ? (ar ? 'مدير النظام' : 'System Admin')
                      : COMPANIES.find(c => c.id === selected.toId)?.name ?? selected.toId}
                  </strong>
                  {' · '}
                  <span>{new Date(selected.createdAt).toLocaleString(ar ? 'ar-SA' : 'en-US')}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {selected.fromId !== 'admin' && (
                  <Btn size="sm" variant="secondary" onClick={() => handleReply(selected)}>
                    ↩️ {ar ? 'رد' : 'Reply'}
                  </Btn>
                )}
                <Btn size="sm" variant="danger" onClick={() => setConfirmDelete(selected.id)}>
                  🗑 {ar ? 'حذف' : 'Delete'}
                </Btn>
              </div>
            </div>

            <div style={{ background: 'var(--s1)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 20, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {selected.body}
            </div>

            {selected.read && selected.readAt && (
              <div style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--muted)' }}>
                ✓ {ar ? 'قُرئت في' : 'Read at'} {new Date(selected.readAt).toLocaleString(ar ? 'ar-SA' : 'en-US')}
              </div>
            )}
          </div>
        ) : (
          /* ── Empty state ── */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>💬</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>{ar ? 'اختر رسالة للعرض' : 'Select a message to view'}</div>
            <div style={{ fontSize: '0.82rem' }}>{ar ? 'أو أنشئ رسالة جديدة' : 'Or compose a new message'}</div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑 {ar ? 'حذف الرسالة' : 'Delete Message'}</h3>
              <button className="modal-close" onClick={() => setConfirmDelete(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--muted)' }}>{ar ? 'هل تريد حذف هذه الرسالة نهائيًا؟' : 'Delete this message permanently?'}</p>
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setConfirmDelete(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn variant="danger" onClick={() => { deleteMessage(confirmDelete); setConfirmDelete(null); setSelected(null) }}>{ar ? 'حذف' : 'Delete'}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
