import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Btn, StatCard, Card } from '@/components/ui'
import { MOCK_TABLES, MOCK_ORDERS } from '@/data/mockData'
import type { TableStatus } from '@/types'

const STATUS_COLORS: Record<TableStatus, string> = {
  available: 'var(--success)',
  occupied: 'var(--rest-primary)',
  reserved: 'var(--warning)',
  cleaning: 'var(--info)',
}

const STATUS_LABELS: Record<TableStatus, { ar: string; en: string }> = {
  available: { ar: 'متاحة', en: 'Available' },
  occupied:  { ar: 'مشغولة', en: 'Occupied' },
  reserved:  { ar: 'محجوزة', en: 'Reserved' },
  cleaning:  { ar: 'تنظيف', en: 'Cleaning' },
}

export function RestTables() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [filterSection, setFilterSection] = useState('all')
  const [filterStatus, setFilterStatus] = useState<'all' | TableStatus>('all')

  const sections = ['all', ...Array.from(new Set(MOCK_TABLES.map(tbl => tbl.section)))]

  const filtered = MOCK_TABLES.filter(tbl => {
    const matchSection = filterSection === 'all' || tbl.section === filterSection
    const matchStatus = filterStatus === 'all' || tbl.status === filterStatus
    return matchSection && matchStatus
  })

  function getTableOrder(tableId: string) {
    return MOCK_ORDERS.find(o => o.tableId === tableId && o.status !== 'delivered' && o.status !== 'cancelled')
  }

  return (
    <div>
      <SectionHeader title={`🪑 ${t('tables')}`}>
        <select className="input" style={{ width: 'auto' }} value={filterSection} onChange={e => setFilterSection(e.target.value)}>
          {sections.map(s => (
            <option key={s} value={s}>{s === 'all' ? (lang === 'ar' ? 'كل الأقسام' : 'All Sections') : s}</option>
          ))}
        </select>
        <select className="input" style={{ width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}>
          <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Status'}</option>
          {(['available', 'occupied', 'reserved', 'cleaning'] as TableStatus[]).map(s => (
            <option key={s} value={s}>{lang === 'ar' ? STATUS_LABELS[s].ar : STATUS_LABELS[s].en}</option>
          ))}
        </select>
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="✅" label={lang === 'ar' ? 'متاحة' : 'Available'} value={MOCK_TABLES.filter(t => t.status === 'available').length} />
        <StatCard icon="🔴" label={lang === 'ar' ? 'مشغولة' : 'Occupied'} value={MOCK_TABLES.filter(t => t.status === 'occupied').length} />
        <StatCard icon="🟡" label={lang === 'ar' ? 'محجوزة' : 'Reserved'} value={MOCK_TABLES.filter(t => t.status === 'reserved').length} />
        <StatCard icon="🔵" label={lang === 'ar' ? 'تنظيف' : 'Cleaning'} value={MOCK_TABLES.filter(t => t.status === 'cleaning').length} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        {filtered.map(tbl => {
          const order = getTableOrder(tbl.id)
          return (
            <div
              key={tbl.id}
              style={{
                background: 'var(--s2)',
                border: `2px solid ${STATUS_COLORS[tbl.status]}`,
                borderRadius: 'var(--r-md)',
                padding: 16,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Status dot */}
              <div style={{
                position: 'absolute', top: 10, insetInlineEnd: 10,
                width: 10, height: 10, borderRadius: '50%',
                background: STATUS_COLORS[tbl.status],
                boxShadow: `0 0 6px ${STATUS_COLORS[tbl.status]}`,
              }} />

              <div style={{ fontSize: '1.8rem', textAlign: 'center', marginBottom: 8 }}>
                {tbl.status === 'available' ? '🪑' : tbl.status === 'occupied' ? '👥' : tbl.status === 'reserved' ? '📋' : '🧹'}
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', textAlign: 'center', marginBottom: 4 }}>
                {lang === 'ar' ? 'طاولة' : 'Table'} {tbl.number}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textAlign: 'center', marginBottom: 8 }}>
                {tbl.section} · {tbl.capacity} {lang === 'ar' ? 'أشخاص' : 'pax'}
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  padding: '3px 10px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700,
                  background: `${STATUS_COLORS[tbl.status]}20`,
                  color: STATUS_COLORS[tbl.status],
                }}>
                  {lang === 'ar' ? STATUS_LABELS[tbl.status].ar : STATUS_LABELS[tbl.status].en}
                </span>
              </div>
              {order && (
                <div style={{ marginTop: 10, padding: '6px 8px', background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.72rem' }}>
                  <div style={{ color: 'var(--muted)' }}>#{order.id}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span>{order.items.length} {lang === 'ar' ? 'صنف' : 'items'}</span>
                    <span className="mono" style={{ color: 'var(--accent)' }}>{order.total} SAR</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
