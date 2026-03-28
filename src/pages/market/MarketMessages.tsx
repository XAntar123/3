import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Btn } from '@/components/ui'
import type { SystemMessage, MessagePriority } from '@/types'

const COMPANY_ID = 'c1'
const COMPANY_NAME = 'سوبر ماركت النور'

const TYPE_META = {
  announcement: { label: 'إعلان',   labelEn: 'Announcement', icon: '📢', color: 'var(--accent)' },
  alert:        { label: 'تنبيه',   labelEn: 'Alert',        icon: '⚠️', color: 'var(--warning)' },
  update:       { label: 'تحديث',  labelEn: 'Update',       icon: '🔄', color: 'var(--info)' },
  inquiry:      { label: 'استفسار', labelEn: 'Inquiry',      icon: '❓', color: 'var(--success)' },
}

export function MarketMessages() {
  const { lang, systemMessages, sendMessage, markMessageRead, deleteMessage } = useAppStore()
  const ar = lang === 'ar'

  // Messages for this company: sent to 'all', sent to c1, or from c1 to admin
  const messages = systemMessages.filter(m =>
    (m.toId === COMPANY_ID || m.toId === 'all' || (m.fromId === COMPANY_ID && m.toId === 'admin'))
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const inbox  = messages.filter(m => m.fromId === 'admin' && (m.toId === COMPANY_ID || m.toId === 'all'))
  const sent   = messages.filter(m => m.fromId === COMPANY_ID)
  const unread = inbox.filter(m => !m.read).length

  const [tab, setTab]         = useState<'inbox' | 'sent'>('inbox')
  const [selected, setSelected] = useState<SystemMessage | null>(null)
  const [composing, setComposing] = useState(false)
  const [subject, setSubject]   = useState('')
  const [body, setBody]         = useState('')
  const [priority, setPriority] = useState<MessagePriority>('normal')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const list = tab === 'inbox' ? inbox : sent

  function openMessage(msg: SystemMessage) {
    setSelected(msg)
    if (!msg.read && msg.fromId === 'admin') markMessageRead(msg.id)
  }

  function handleSend() {
    if (!subject.trim() || !body.trim()) return
    sendMessage({
      fromId: COMPANY_ID,
      fromName: COMPANY_NAME,
      toId: 'admin',
      subject,
      body,
      type: 'inquiry',
      priority,
    })
    setSubject(''); setBody(''); setPriority('normal'); setComposing(false); setTab('sent')
  }

  function timeAgo(iso: string) {
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
    if (mins < 60) return `${mins}m`
    if (mins < 1440) return `${Math.floor(mins/60)}h`
    return `${Math.floor(mins/1440)}d`
  }

  return (
    <div style={{ display: 'flex', gap: 0, height: 'calc(100vh - 120px)', overflow: 'hidden' }}>

      {/* Sidebar */}
      <div style={{ width: 280, minWidth: 240, borderInlineEnd: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 10 }}>
            💬 {ar ? 'الرسائل' : 'Messages'}
          </div>
          <Btn style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setComposing(true); setSelected(null) }}>
            ✏️ {ar ? 'استفسار جديد' : 'New Inquiry'}
          </Btn>
        </div>

        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {(['inbox', 'sent'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ flex: 1, padding: '10px 0', border: 'none', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontWeight: 700, fontSize: '0.8rem',
                background: 'transparent', color: tab === t ? 'var(--accent)' : 'var(--muted)',
                borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', transition: 'all .15s' }}>
              {t === 'inbox'
                ? `📥 ${ar ? 'الوارد' : 'Inbox'}${unread > 0 ? ` (${unread})` : ''}`
                : `📤 ${ar ? 'المُرسَل' : 'Sent'}`}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {list.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--muted)', fontSize: '0.82rem' }}>
              📭 {ar ? 'لا توجد رسائل' : 'No messages'}
            </div>
          ) : list.map(msg => {
            const meta = TYPE_META[msg.type]
            const isUnread = !msg.read && msg.fromId === 'admin'
            return (
              <div key={msg.id} onClick={() => openMessage(msg)}
                style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                  background: selected?.id === msg.id ? 'var(--accent-bg)' : isUnread ? 'var(--s2)' : 'transparent',
                  borderInlineStart: selected?.id === msg.id ? '3px solid var(--accent)' : '3px solid transparent' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontWeight: isUnread ? 800 : 600, fontSize: '0.82rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {msg.subject}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--muted)', marginInlineStart: 6 }}>{timeAgo(msg.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--muted)' }}>
                  <span style={{ color: meta.color }}>{meta.icon}</span>
                  <span>{msg.fromId === 'admin' ? (ar ? 'مدير النظام' : 'System Admin') : (ar ? 'أنت' : 'You')}</span>
                  {msg.priority === 'urgent' && <span style={{ color: 'var(--danger)', fontWeight: 700 }}>🔴</span>}
                  {isUnread && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {composing ? (
          <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>✏️ {ar ? 'استفسار للمدير' : 'Inquiry to Admin'}</h3>
              <button onClick={() => setComposing(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '1.2rem' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 580 }}>
              <div style={{ padding: '10px 14px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', fontSize: '0.8rem', color: 'var(--muted)' }}>
                📤 {ar ? 'سيُرسَل إلى: ' : 'Will be sent to: '}<strong style={{ color: 'var(--fg)' }}>{ar ? 'مدير النظام (NexaERP)' : 'System Admin (NexaERP)'}</strong>
              </div>

              <div>
                <label className="form-label">{ar ? 'الأولوية' : 'Priority'}</label>
                <select className="form-input" style={{ maxWidth: 220 }} value={priority} onChange={e => setPriority(e.target.value as MessagePriority)}>
                  <option value="normal">{ar ? '⚪ عادي' : '⚪ Normal'}</option>
                  <option value="urgent">{ar ? '🔴 عاجل' : '🔴 Urgent'}</option>
                </select>
              </div>

              <div>
                <label className="form-label">{ar ? 'الموضوع' : 'Subject'} *</label>
                <input className="form-input" value={subject} onChange={e => setSubject(e.target.value)}
                  placeholder={ar ? 'موضوع الاستفسار...' : 'Inquiry subject...'} />
              </div>

              <div>
                <label className="form-label">{ar ? 'نص الرسالة' : 'Message'} *</label>
                <textarea className="form-input" rows={6} value={body} onChange={e => setBody(e.target.value)}
                  placeholder={ar ? 'اكتب استفسارك هنا...' : 'Write your inquiry here...'} />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <Btn onClick={handleSend} disabled={!subject.trim() || !body.trim()}>
                  📤 {ar ? 'إرسال' : 'Send'}
                </Btn>
                <Btn variant="outline" onClick={() => { setComposing(false); setSubject(''); setBody('') }}>
                  {ar ? 'إلغاء' : 'Cancel'}
                </Btn>
              </div>
            </div>
          </div>
        ) : selected ? (
          <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: '1.4rem' }}>{TYPE_META[selected.type].icon}</span>
                  <h3 style={{ margin: 0, fontWeight: 800 }}>{selected.subject}</h3>
                  {selected.priority === 'urgent' && (
                    <span style={{ padding: '2px 8px', borderRadius: 99, background: 'var(--danger)20', color: 'var(--danger)', fontSize: '0.72rem', fontWeight: 700 }}>
                      🔴 {ar ? 'عاجل' : 'Urgent'}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {ar ? 'من: ' : 'From: '}<strong style={{ color: 'var(--fg)' }}>
                    {selected.fromId === 'admin' ? (ar ? 'مدير النظام' : 'System Admin') : COMPANY_NAME}
                  </strong>
                  {' · '}<span>{new Date(selected.createdAt).toLocaleString(ar ? 'ar-SA' : 'en-US')}</span>
                </div>
              </div>
              <Btn size="sm" variant="danger" onClick={() => setConfirmDelete(selected.id)}>
                🗑 {ar ? 'حذف' : 'Delete'}
              </Btn>
            </div>

            <div style={{ background: 'var(--s1)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 20, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {selected.body}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>💬</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>{ar ? 'اختر رسالة للعرض' : 'Select a message to view'}</div>
            <div style={{ fontSize: '0.82rem' }}>{ar ? 'أو أرسل استفسارًا للمدير' : 'Or send an inquiry to admin'}</div>
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑 {ar ? 'حذف الرسالة' : 'Delete Message'}</h3>
              <button className="modal-close" onClick={() => setConfirmDelete(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--muted)' }}>{ar ? 'هل تريد حذف هذه الرسالة؟' : 'Delete this message?'}</p>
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
