import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Card, Btn, Badge, StatCard, Modal } from '@/components/ui'
import { MOCK_RESERVATIONS } from '@/data/mockData'

export function RestReservations() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [filter, setFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)

  const filtered = MOCK_RESERVATIONS.filter(r => filter === 'all' || r.status === filter)

  const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'danger'> = {
    confirmed: 'success', pending: 'warning', cancelled: 'danger',
  }
  const STATUS_AR: Record<string, string> = {
    confirmed: 'مؤكد', pending: 'معلق', cancelled: 'ملغي',
  }

  return (
    <div>
      <SectionHeader
        title={`📆 ${t('reservations')}`}
        action={<Btn size="sm" onClick={() => setShowModal(true)}>+ {lang === 'ar' ? 'حجز جديد' : 'New Reservation'}</Btn>}
      />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="✅" label={lang === 'ar' ? 'مؤكدة' : 'Confirmed'} value={MOCK_RESERVATIONS.filter(r => r.status === 'confirmed').length} />
        <StatCard icon="⏳" label={lang === 'ar' ? 'معلقة' : 'Pending'} value={MOCK_RESERVATIONS.filter(r => r.status === 'pending').length} />
        <StatCard icon="🚫" label={lang === 'ar' ? 'ملغاة' : 'Cancelled'} value={MOCK_RESERVATIONS.filter(r => r.status === 'cancelled').length} />
        <StatCard icon="👥" label={lang === 'ar' ? 'إجمالي الضيوف' : 'Total Guests'} value={MOCK_RESERVATIONS.reduce((s, r) => s + r.guests, 0)} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'confirmed', 'pending', 'cancelled'].map(s => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? STATUS_AR[s] : s)}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map(r => (
          <Card key={r.id} style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: '1.2rem' }}>👥</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.phone}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: '0.82rem', color: 'var(--muted)' }}>
                  <span>📅 {r.date}</span>
                  <span>⏰ {r.time}</span>
                  <span>👥 {r.guests} {lang === 'ar' ? 'أشخاص' : 'guests'}</span>
                  {r.tableId && <span>🪑 {lang === 'ar' ? 'طاولة' : 'Table'} {r.tableId.replace('t', '')}</span>}
                </div>
                {r.notes && (
                  <div style={{ marginTop: 8, padding: '6px 10px', background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.78rem', color: 'var(--muted)' }}>
                    📝 {r.notes}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <Badge variant={STATUS_VARIANT[r.status]}>
                  {lang === 'ar' ? STATUS_AR[r.status] : r.status}
                </Badge>
                {r.status === 'pending' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn variant="success" size="sm">{lang === 'ar' ? '✓ تأكيد' : '✓ Confirm'}</Btn>
                    <Btn variant="danger" size="sm">{lang === 'ar' ? '✕ إلغاء' : '✕ Cancel'}</Btn>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* New Reservation Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={lang === 'ar' ? 'حجز جديد' : 'New Reservation'}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>{t('cancel')}</Btn>
            <Btn variant="primary" onClick={() => setShowModal(false)}>{t('save')}</Btn>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">{lang === 'ar' ? 'اسم العميل' : 'Customer Name'}</label>
            <input className="input" placeholder={lang === 'ar' ? 'أبو أحمد' : 'John Doe'} />
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}</label>
            <input className="input" type="tel" placeholder="05XXXXXXXX" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{lang === 'ar' ? 'التاريخ' : 'Date'}</label>
              <input className="input" type="date" />
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'ar' ? 'الوقت' : 'Time'}</label>
              <input className="input" type="time" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'ar' ? 'عدد الأشخاص' : 'Guests'}</label>
            <input className="input" type="number" min="1" max="20" defaultValue="2" />
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</label>
            <textarea className="input" rows={2} placeholder={lang === 'ar' ? 'أي طلبات خاصة...' : 'Any special requests...'} style={{ resize: 'none' }} />
          </div>
        </div>
      </Modal>
    </div>
  )
}
