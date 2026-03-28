import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { usePublicStore } from '@/store/usePublicStore'
import { Card, StatCard, SectionHeader } from '@/components/ui'
import type { OnlineOrderStatus } from '@/types'

const COMPANY_ID = 'c1'

const STATUS_LABELS: Record<OnlineOrderStatus, { ar: string; en: string; color: string }> = {
  new:       { ar: 'جديد',    en: 'New',       color: 'var(--info)' },
  confirmed: { ar: 'مؤكد',   en: 'Confirmed', color: 'var(--accent)' },
  preparing: { ar: 'يُحضَّر', en: 'Preparing', color: 'var(--warning)' },
  delivered: { ar: 'مُسلَّم', en: 'Delivered', color: 'var(--success)' },
  cancelled: { ar: 'ملغى',   en: 'Cancelled', color: 'var(--danger)' },
}

const STATUS_FLOW: OnlineOrderStatus[] = ['new', 'confirmed', 'preparing', 'delivered']

export function MarketOnlineOrders() {
  const { lang } = useAppStore()
  const { onlineOrders, updateOnlineOrderStatus } = usePublicStore()
  const [filter, setFilter] = useState<OnlineOrderStatus | 'all'>('all')

  const myOrders = onlineOrders.filter(o => o.companyId === COMPANY_ID)
  const filtered = filter === 'all' ? myOrders : myOrders.filter(o => o.status === filter)

  const counts = {
    new:       myOrders.filter(o => o.status === 'new').length,
    confirmed: myOrders.filter(o => o.status === 'confirmed').length,
    preparing: myOrders.filter(o => o.status === 'preparing').length,
    delivered: myOrders.filter(o => o.status === 'delivered').length,
    total:     myOrders.reduce((s, o) => s + o.total, 0),
  }

  function nextStatus(cur: OnlineOrderStatus): OnlineOrderStatus | null {
    const idx = STATUS_FLOW.indexOf(cur)
    return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null
  }

  return (
    <div>
      <SectionHeader title={`🌐 ${lang === 'ar' ? 'الطلبات الإلكترونية' : 'Online Orders'}`}>
        <a href="/store/nour-market" target="_blank" rel="noopener noreferrer"
          style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'var(--accent-bg)', padding: '4px 12px', borderRadius: 99, textDecoration: 'none', fontWeight: 600 }}>
          🔗 {lang === 'ar' ? 'عرض صفحتنا' : 'View Store Page'}
        </a>
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="🆕" label={lang === 'ar' ? 'جديدة'    : 'New'}       value={counts.new}       />
        <StatCard icon="✅" label={lang === 'ar' ? 'مؤكدة'    : 'Confirmed'} value={counts.confirmed} />
        <StatCard icon="🍳" label={lang === 'ar' ? 'قيد التحضير' : 'Preparing'} value={counts.preparing} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي اليوم' : 'Today Total'} value={`${counts.total.toFixed(2)} SAR`} />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['all', 'new', 'confirmed', 'preparing', 'delivered', 'cancelled'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`chip ${filter === s ? 'active' : ''}`}>
            {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? STATUS_LABELS[s].ar : STATUS_LABELS[s].en)}
            {s !== 'all' && myOrders.filter(o => o.status === s).length > 0 && (
              <span style={{ marginInlineStart: 4, background: STATUS_LABELS[s].color, color: '#fff', borderRadius: 99, padding: '0 5px', fontSize: '0.65rem' }}>
                {myOrders.filter(o => o.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
          <div>{lang === 'ar' ? 'لا توجد طلبات في هذا القسم' : 'No orders in this section'}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(order => {
            const next = nextStatus(order.status)
            const age = Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000)
            return (
              <Card key={order.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{order.customerName}</span>
                      <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700, background: `${STATUS_LABELS[order.status].color}20`, color: STATUS_LABELS[order.status].color }}>
                        {lang === 'ar' ? STATUS_LABELS[order.status].ar : STATUS_LABELS[order.status].en}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>⏱ {age}m</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 4 }}>
                      📞 {order.phone}
                      {order.type === 'delivery' && order.address && ` · 📍 ${order.address}`}
                      {order.type === 'pickup' && ` · 🏪 ${lang === 'ar' ? 'استلام من الفرع' : 'Pickup'}`}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                      {order.items.map((i, idx) => `${i.nameAr} ×${i.qty}`).join(' · ')}
                    </div>
                    {order.notes && <div style={{ fontSize: '0.78rem', color: 'var(--warning)', marginTop: 4 }}>📝 {order.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent)' }}>{order.total.toFixed(2)} SAR</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {next && (
                        <button onClick={() => updateOnlineOrderStatus(order.id, next)}
                          style={{ padding: '6px 14px', background: 'var(--accent)', border: 'none', borderRadius: 'var(--r-sm)', color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.78rem' }}>
                          → {lang === 'ar' ? STATUS_LABELS[next].ar : STATUS_LABELS[next].en}
                        </button>
                      )}
                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <button onClick={() => updateOnlineOrderStatus(order.id, 'cancelled')}
                          style={{ padding: '6px 10px', background: 'none', border: '1px solid var(--danger)', borderRadius: 'var(--r-sm)', color: 'var(--danger)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.75rem' }}>
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
