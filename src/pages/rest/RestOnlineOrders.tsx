import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { usePublicStore } from '@/store/usePublicStore'
import { Card, StatCard, SectionHeader } from '@/components/ui'
import type { OnlineOrderStatus, OnlineReservationStatus } from '@/types'

const COMPANY_ID = 'c2'

const ORDER_STATUS_LABELS: Record<OnlineOrderStatus, { ar: string; en: string; color: string }> = {
  new:       { ar: 'جديد',    en: 'New',       color: 'var(--info)' },
  confirmed: { ar: 'مؤكد',   en: 'Confirmed', color: 'var(--accent)' },
  preparing: { ar: 'يُحضَّر', en: 'Preparing', color: 'var(--warning)' },
  delivered: { ar: 'مُسلَّم', en: 'Delivered', color: 'var(--success)' },
  cancelled: { ar: 'ملغى',   en: 'Cancelled', color: 'var(--danger)' },
}

const RES_STATUS_LABELS: Record<OnlineReservationStatus, { ar: string; en: string; color: string }> = {
  pending:   { ar: 'معلق',   en: 'Pending',   color: 'var(--warning)' },
  confirmed: { ar: 'مؤكد',   en: 'Confirmed', color: 'var(--success)' },
  cancelled: { ar: 'ملغى',   en: 'Cancelled', color: 'var(--danger)' },
}

const ORDER_FLOW: OnlineOrderStatus[] = ['new', 'confirmed', 'preparing', 'delivered']

export function RestOnlineOrders() {
  const { lang } = useAppStore()
  const { onlineOrders, updateOnlineOrderStatus, onlineReservations, updateReservationStatus } = usePublicStore()
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders')
  const [orderFilter, setOrderFilter] = useState<OnlineOrderStatus | 'all'>('all')
  const [resFilter, setResFilter] = useState<OnlineReservationStatus | 'all'>('all')

  const myOrders = onlineOrders.filter(o => o.companyId === COMPANY_ID)
  const myRes    = onlineReservations.filter(r => r.companyId === COMPANY_ID)

  const filteredOrders = orderFilter === 'all' ? myOrders : myOrders.filter(o => o.status === orderFilter)
  const filteredRes    = resFilter   === 'all' ? myRes    : myRes.filter(r => r.status === resFilter)

  const counts = {
    newOrders:  myOrders.filter(o => o.status === 'new').length,
    preparing:  myOrders.filter(o => o.status === 'preparing').length,
    pendingRes: myRes.filter(r => r.status === 'pending').length,
    todayTotal: myOrders.reduce((s, o) => s + o.total, 0),
  }

  function nextOrderStatus(cur: OnlineOrderStatus): OnlineOrderStatus | null {
    const idx = ORDER_FLOW.indexOf(cur)
    return idx >= 0 && idx < ORDER_FLOW.length - 1 ? ORDER_FLOW[idx + 1] : null
  }

  return (
    <div>
      <SectionHeader title={`🌐 ${lang === 'ar' ? 'الطلبات والحجوزات الإلكترونية' : 'Online Orders & Reservations'}`}>
        <a href="/store/burj-restaurant" target="_blank" rel="noopener noreferrer"
          style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'var(--accent-bg)', padding: '4px 12px', borderRadius: 99, textDecoration: 'none', fontWeight: 600 }}>
          🔗 {lang === 'ar' ? 'عرض صفحتنا' : 'View Store Page'}
        </a>
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="🆕" label={lang === 'ar' ? 'طلبات جديدة'    : 'New Orders'}      value={counts.newOrders}  />
        <StatCard icon="🍳" label={lang === 'ar' ? 'قيد التحضير'    : 'Preparing'}        value={counts.preparing}  />
        <StatCard icon="📆" label={lang === 'ar' ? 'حجوزات معلقة'   : 'Pending Reserv.'} value={counts.pendingRes} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي اليوم'   : 'Today Total'}      value={`${counts.todayTotal.toFixed(2)} SAR`} />
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: 'var(--s2)', borderRadius: 'var(--r)', padding: 4, width: 'fit-content' }}>
        {(['orders', 'reservations'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '7px 20px', borderRadius: 'var(--r-sm)', border: 'none', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontWeight: 700, fontSize: '0.85rem',
              background: tab === t ? 'var(--s3)' : 'transparent', color: tab === t ? 'var(--fg)' : 'var(--muted)', transition: 'all .15s' }}>
            {t === 'orders'
              ? (lang === 'ar' ? `🛵 طلبات التوصيل (${myOrders.length})` : `🛵 Delivery Orders (${myOrders.length})`)
              : (lang === 'ar' ? `📆 حجوزات الطاولات (${myRes.length})`   : `📆 Table Reservations (${myRes.length})`)}
          </button>
        ))}
      </div>

      {/* ── ORDERS TAB ── */}
      {tab === 'orders' && (
        <>
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
            {(['all', 'new', 'confirmed', 'preparing', 'delivered', 'cancelled'] as const).map(s => (
              <button key={s} onClick={() => setOrderFilter(s)}
                className={`chip ${orderFilter === s ? 'active' : ''}`}>
                {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? ORDER_STATUS_LABELS[s].ar : ORDER_STATUS_LABELS[s].en)}
                {s !== 'all' && myOrders.filter(o => o.status === s).length > 0 && (
                  <span style={{ marginInlineStart: 4, background: ORDER_STATUS_LABELS[s].color, color: '#fff', borderRadius: 99, padding: '0 5px', fontSize: '0.65rem' }}>
                    {myOrders.filter(o => o.status === s).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
              <div>{lang === 'ar' ? 'لا توجد طلبات في هذا القسم' : 'No orders in this section'}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredOrders.map(order => {
                const next = nextOrderStatus(order.status)
                const age  = Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000)
                return (
                  <Card key={order.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                          <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{order.customerName}</span>
                          <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700,
                            background: `${ORDER_STATUS_LABELS[order.status].color}20`, color: ORDER_STATUS_LABELS[order.status].color }}>
                            {lang === 'ar' ? ORDER_STATUS_LABELS[order.status].ar : ORDER_STATUS_LABELS[order.status].en}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>⏱ {age}m</span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 4 }}>
                          📞 {order.phone}
                          {order.type === 'delivery' && order.address && ` · 📍 ${order.address}`}
                          {order.type === 'pickup' && ` · 🏪 ${lang === 'ar' ? 'استلام من الفرع' : 'Pickup'}`}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                          {order.items.map(i => `${i.nameAr} ×${i.qty}`).join(' · ')}
                        </div>
                        {order.notes && <div style={{ fontSize: '0.78rem', color: 'var(--warning)', marginTop: 4 }}>📝 {order.notes}</div>}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent)' }}>{order.total.toFixed(2)} SAR</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {next && (
                            <button onClick={() => updateOnlineOrderStatus(order.id, next)}
                              style={{ padding: '6px 14px', background: 'var(--accent)', border: 'none', borderRadius: 'var(--r-sm)', color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.78rem' }}>
                              → {lang === 'ar' ? ORDER_STATUS_LABELS[next].ar : ORDER_STATUS_LABELS[next].en}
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
        </>
      )}

      {/* ── RESERVATIONS TAB ── */}
      {tab === 'reservations' && (
        <>
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
            {(['all', 'pending', 'confirmed', 'cancelled'] as const).map(s => (
              <button key={s} onClick={() => setResFilter(s)}
                className={`chip ${resFilter === s ? 'active' : ''}`}>
                {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? RES_STATUS_LABELS[s].ar : RES_STATUS_LABELS[s].en)}
                {s !== 'all' && myRes.filter(r => r.status === s).length > 0 && (
                  <span style={{ marginInlineStart: 4, background: RES_STATUS_LABELS[s].color, color: '#fff', borderRadius: 99, padding: '0 5px', fontSize: '0.65rem' }}>
                    {myRes.filter(r => r.status === s).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {filteredRes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
              <div>{lang === 'ar' ? 'لا توجد حجوزات في هذا القسم' : 'No reservations in this section'}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredRes.map(res => (
                <Card key={res.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{res.customerName}</span>
                        <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700,
                          background: `${RES_STATUS_LABELS[res.status].color}20`, color: RES_STATUS_LABELS[res.status].color }}>
                          {lang === 'ar' ? RES_STATUS_LABELS[res.status].ar : RES_STATUS_LABELS[res.status].en}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 4 }}>
                        📞 {res.phone} · 📅 {res.date} · ⏰ {res.time} · 👥 {res.guests} {lang === 'ar' ? 'ضيف' : 'guests'}
                      </div>
                      {res.notes && <div style={{ fontSize: '0.78rem', color: 'var(--warning)', marginTop: 4 }}>📝 {res.notes}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {res.status === 'pending' && (
                        <button onClick={() => updateReservationStatus(res.id, 'confirmed')}
                          style={{ padding: '6px 14px', background: 'var(--success)', border: 'none', borderRadius: 'var(--r-sm)', color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.78rem' }}>
                          ✓ {lang === 'ar' ? 'تأكيد' : 'Confirm'}
                        </button>
                      )}
                      {res.status !== 'cancelled' && (
                        <button onClick={() => updateReservationStatus(res.id, 'cancelled')}
                          style={{ padding: '6px 10px', background: 'none', border: '1px solid var(--danger)', borderRadius: 'var(--r-sm)', color: 'var(--danger)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.75rem' }}>
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
