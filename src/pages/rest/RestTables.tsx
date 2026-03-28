import React, { useState, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Btn, StatCard, Modal } from '@/components/ui'
import { MOCK_TABLES, MOCK_ORDERS } from '@/data/mockData'
import type { Table, TableStatus } from '@/types'

const STATUS_COLORS: Record<TableStatus, string> = {
  available: 'var(--success)',
  occupied:  'var(--rest-primary)',
  reserved:  'var(--warning)',
  cleaning:  'var(--info)',
}

const STATUS_LABELS: Record<TableStatus, { ar: string; en: string }> = {
  available: { ar: 'متاحة',  en: 'Available' },
  occupied:  { ar: 'مشغولة', en: 'Occupied' },
  reserved:  { ar: 'محجوزة', en: 'Reserved' },
  cleaning:  { ar: 'تنظيف',  en: 'Cleaning' },
}

const STATUS_ICONS: Record<TableStatus, string> = {
  available: '🪑', occupied: '👥', reserved: '📋', cleaning: '🧹',
}

// Simulated occupy time (minutes ago) per table
const OCCUPY_SINCE: Record<string, number> = {
  t1: 18, t2: 10, t3: 3, t5: 25,
}

function formatElapsed(mins: number) {
  if (mins < 60) return `${mins}m`
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

export function RestTables() {
  const { lang, addToast } = useAppStore()
  const t = useT(lang)
  const [filterSection, setFilterSection] = useState('all')
  const [filterStatus, setFilterStatus] = useState<'all' | TableStatus>('all')
  const [tables, setTables] = useState<Table[]>(MOCK_TABLES)
  const [selected, setSelected] = useState<Table | null>(null)
  const [tick, setTick] = useState(0)
  const [splitGuests, setSplitGuests] = useState(2)

  // Live timer tick
  useEffect(() => {
    const id = setInterval(() => setTick(n => n + 1), 60000)
    return () => clearInterval(id)
  }, [])

  const sections = ['all', ...Array.from(new Set(tables.map(tbl => tbl.section)))]

  const filtered = tables.filter(tbl => {
    const matchSection = filterSection === 'all' || tbl.section === filterSection
    const matchStatus  = filterStatus  === 'all' || tbl.status === filterStatus
    return matchSection && matchStatus
  })

  // Group by section for floor plan view
  const grouped = sections.filter(s => s !== 'all').map(sec => ({
    name: sec,
    tables: filtered.filter(tbl => tbl.section === sec),
  })).filter(g => g.tables.length > 0)

  function getOrder(tableId: string) {
    return MOCK_ORDERS.find(o => o.tableId === tableId && o.status !== 'delivered' && o.status !== 'cancelled')
  }

  function changeStatus(id: string, status: TableStatus) {
    setTables(prev => prev.map(tbl => tbl.id === id ? { ...tbl, status } : tbl))
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null)
    addToast('success', lang === 'ar' ? `تم تغيير حالة الطاولة إلى ${STATUS_LABELS[status].ar}` : `Table status → ${STATUS_LABELS[status].en}`)
  }

  const selOrder = selected ? getOrder(selected.id) : null
  const occupiedMins = selected ? (OCCUPY_SINCE[selected.id] ?? 0) : 0
  const perGuest = selOrder ? selOrder.total / splitGuests : 0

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

      {/* Stats */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        {(['available', 'occupied', 'reserved', 'cleaning'] as TableStatus[]).map(s => (
          <StatCard key={s} icon={STATUS_ICONS[s]}
            label={lang === 'ar' ? STATUS_LABELS[s].ar : STATUS_LABELS[s].en}
            value={tables.filter(tbl => tbl.status === s).length} />
        ))}
      </div>

      {/* Floor Plan — grouped by section */}
      {grouped.map(group => (
        <div key={group.name} style={{ marginBottom: 28 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ height: 1, flex: 1, background: 'var(--border)' }} />
            {group.name}
            <span style={{ height: 1, flex: 1, background: 'var(--border)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12 }}>
            {group.tables.map(tbl => {
              const order = getOrder(tbl.id)
              const mins  = tbl.status === 'occupied' ? (OCCUPY_SINCE[tbl.id] ?? 0) : 0
              const isLong = mins > 60
              return (
                <div key={tbl.id} onClick={() => setSelected(tbl)} style={{
                  background: 'var(--s2)',
                  border: `2px solid ${STATUS_COLORS[tbl.status]}`,
                  borderRadius: 'var(--r-md)',
                  padding: 14,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  {/* Status glow strip */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: STATUS_COLORS[tbl.status] }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <span style={{ fontSize: '1.6rem' }}>{STATUS_ICONS[tbl.status]}</span>
                    {tbl.status === 'occupied' && mins > 0 && (
                      <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: isLong ? 'var(--danger)' : 'var(--muted)', background: 'var(--s3)', padding: '2px 6px', borderRadius: 99 }}>
                        {isLong && '⚠️ '}{formatElapsed(mins)}
                      </span>
                    )}
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 2 }}>
                    {lang === 'ar' ? 'طاولة' : 'Table'} {tbl.number}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 8 }}>
                    {tbl.capacity} {lang === 'ar' ? 'أشخاص' : 'pax'}
                  </div>

                  <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: '0.68rem', fontWeight: 700, background: `${STATUS_COLORS[tbl.status]}20`, color: STATUS_COLORS[tbl.status] }}>
                    {lang === 'ar' ? STATUS_LABELS[tbl.status].ar : STATUS_LABELS[tbl.status].en}
                  </span>

                  {order && (
                    <div style={{ marginTop: 8, padding: '5px 7px', background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.72rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>{order.items.length} {lang === 'ar' ? 'صنف' : 'items'}</span>
                      <span className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>{order.total} SAR</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Table Detail Modal */}
      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)}
          title={`${lang === 'ar' ? 'طاولة' : 'Table'} ${selected.number} — ${selected.section}`}
          footer={<Btn variant="secondary" onClick={() => setSelected(null)}>{lang === 'ar' ? 'إغلاق' : 'Close'}</Btn>}>

          {/* Status change */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>
              {lang === 'ar' ? 'تغيير الحالة' : 'Change Status'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(['available', 'occupied', 'reserved', 'cleaning'] as TableStatus[]).map(s => (
                <button key={s} onClick={() => changeStatus(selected.id, s)}
                  style={{
                    padding: '8px 10px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.8rem', fontWeight: 600,
                    border: `1px solid ${selected.status === s ? STATUS_COLORS[s] : 'var(--border)'}`,
                    background: selected.status === s ? `${STATUS_COLORS[s]}20` : 'var(--s3)',
                    color: selected.status === s ? STATUS_COLORS[s] : 'var(--muted)',
                    transition: 'all 0.15s ease',
                  }}>
                  {STATUS_ICONS[s]} {lang === 'ar' ? STATUS_LABELS[s].ar : STATUS_LABELS[s].en}
                </button>
              ))}
            </div>
          </div>

          {/* Timer info */}
          {selected.status === 'occupied' && occupiedMins > 0 && (
            <div style={{ marginBottom: 16, padding: 10, background: 'var(--s3)', borderRadius: 'var(--r-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                {lang === 'ar' ? '⏱ مدة الجلوس' : '⏱ Seated for'}
              </span>
              <span className="mono" style={{ fontWeight: 700, color: occupiedMins > 60 ? 'var(--danger)' : 'var(--text)' }}>
                {occupiedMins > 60 && '⚠️ '}{formatElapsed(occupiedMins)}
              </span>
            </div>
          )}

          {/* Order info */}
          {selOrder && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>
                {lang === 'ar' ? 'الطلب الحالي' : 'Current Order'} — #{selOrder.id}
              </div>
              {selOrder.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>×{item.qty} {lang === 'ar' ? item.menuItem.nameAr : item.menuItem.name}</span>
                  <span className="mono">{(item.menuItem.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontWeight: 800 }}>
                <span>{t('total')}</span>
                <span className="mono" style={{ color: 'var(--accent)' }}>{selOrder.total.toFixed(2)} SAR</span>
              </div>
            </div>
          )}

          {/* Bill Split */}
          {selOrder && (
            <div style={{ padding: 12, background: 'var(--accent-bg)', borderRadius: 'var(--r-md)', border: '1px solid var(--accent)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 10, color: 'var(--accent)' }}>
                ✂️ {lang === 'ar' ? 'تقسيم الفاتورة' : 'Split Bill'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'عدد الأشخاص' : 'Guests'}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => setSplitGuests(g => Math.max(1, g - 1))}
                    style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--s3)', cursor: 'pointer', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)' }}>−</button>
                  <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem', minWidth: 24, textAlign: 'center' }}>{splitGuests}</span>
                  <button onClick={() => setSplitGuests(g => Math.min(selected.capacity, g + 1))}
                    style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--s3)', cursor: 'pointer', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)' }}>+</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(splitGuests, 4)}, 1fr)`, gap: 6 }}>
                {Array.from({ length: splitGuests }).map((_, i) => (
                  <div key={i} style={{ padding: '8px 6px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', textAlign: 'center', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '1rem', marginBottom: 2 }}>👤</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{lang === 'ar' ? `شخص ${i + 1}` : `Guest ${i + 1}`}</div>
                    <div className="mono" style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--accent)', marginTop: 2 }}>
                      {perGuest.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
