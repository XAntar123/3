import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Card, Btn, Badge, StatCard } from '@/components/ui'
import { MOCK_ORDERS } from '@/data/mockData'

export function RestDelivery() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [filter, setFilter] = useState('all')

  const deliveryOrders = MOCK_ORDERS.filter(o => o.isDelivery)
  const filtered = deliveryOrders.filter(o => filter === 'all' || o.status === filter)

  const STATUS_COLORS: Record<string, string> = {
    new: 'var(--info)', preparing: 'var(--warning)', ready: 'var(--success)',
    delivered: 'var(--muted)', cancelled: 'var(--danger)',
  }

  const STATUS_AR: Record<string, string> = {
    new: 'جديدة', preparing: 'تحضير', ready: 'في الطريق', delivered: 'مُسلَّمة', cancelled: 'ملغاة',
  }

  const DRIVER_STATUS = [
    { id: 'drv1', name: 'ياسر السائق', status: 'جاهز', orders: 0, color: 'var(--success)' },
    { id: 'drv2', name: 'محمد التوصيل', status: 'في الطريق', orders: 2, color: 'var(--warning)' },
  ]

  return (
    <div>
      <SectionHeader title={`🚴 ${t('delivery')}`}>
        <Btn size="sm">+ {lang === 'ar' ? 'طلب توصيل جديد' : 'New Delivery'}</Btn>
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="📦" label={lang === 'ar' ? 'طلبيات اليوم' : "Today's Orders"} value={deliveryOrders.length} />
        <StatCard icon="🔄" label={lang === 'ar' ? 'قيد التنفيذ' : 'In Progress'} value={deliveryOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length} />
        <StatCard icon="✅" label={lang === 'ar' ? 'مُسلَّمة' : 'Delivered'} value={deliveryOrders.filter(o => o.status === 'delivered').length} />
        <StatCard icon="💰" label={lang === 'ar' ? 'الإيرادات' : 'Revenue'} value={`${deliveryOrders.reduce((s, o) => s + o.total, 0)} SAR`} />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        {/* Delivery Orders */}
        <div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
            {['all', 'new', 'preparing', 'ready', 'delivered'].map(s => (
              <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
                {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? STATUS_AR[s] : s)}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              {lang === 'ar' ? 'لا توجد طلبيات توصيل' : 'No delivery orders'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map(o => (
                <Card key={o.id} style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>🚴 {o.customerName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>📍 {o.address}</div>
                    </div>
                    <span style={{
                      padding: '3px 10px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700,
                      background: `${STATUS_COLORS[o.status]}20`,
                      color: STATUS_COLORS[o.status],
                    }}>
                      {lang === 'ar' ? STATUS_AR[o.status] : o.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 10 }}>
                    {o.items.map(i => `${i.qty}× ${lang === 'ar' ? i.menuItem.nameAr : i.menuItem.name}`).join(' · ')}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>{o.total} SAR</span>
                    {o.status === 'ready' && (
                      <Btn size="sm" variant="success">{lang === 'ar' ? '🚴 إرسال سائق' : '🚴 Assign Driver'}</Btn>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Drivers */}
        <div>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 12, color: 'var(--muted)' }}>
            {lang === 'ar' ? 'السائقون' : 'Drivers'}
          </h3>
          {DRIVER_STATUS.map(d => (
            <Card key={d.id} style={{ padding: 14, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '1.5rem' }}>🚴</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{d.name}</div>
                    <div style={{ fontSize: '0.72rem', color: d.color }}>{d.status}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'end' }}>
                  <div className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>{d.orders}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'طلبيات' : 'orders'}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
