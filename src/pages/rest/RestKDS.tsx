import React, { useEffect, useCallback, useRef } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { Btn } from '@/components/ui'
import { MOCK_ORDERS, MOCK_MENU_ITEMS } from '@/data/mockData'
import type { KDSOrder, OrderStatus } from '@/types'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

// Web Audio API alert sound
function playAlert() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(880, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3)
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.5)
  } catch {
    // Audio not available
  }
}

const STATUS_LABEL: Record<OrderStatus, { ar: string; en: string }> = {
  new:       { ar: 'جديدة',      en: 'New' },
  preparing: { ar: 'تحضير',     en: 'Preparing' },
  ready:     { ar: 'جاهزة',     en: 'Ready' },
  delivered: { ar: 'مُسلَّمة',   en: 'Delivered' },
  cancelled: { ar: 'ملغاة',      en: 'Cancelled' },
}

const KDS_FILTERS = ['all', 'new', 'preparing', 'ready'] as const

export function RestKDS() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const { kdsOrders, kdsFilter, setKDSOrders, addKDSOrder, updateKDSOrderStatus, tickKDSTimers, setKDSFilter } = useAppStore()
  const prevCount = useRef(0)

  // Initialize KDS orders from mock data
  useEffect(() => {
    if (kdsOrders.length === 0) {
      const initial: KDSOrder[] = MOCK_ORDERS
        .filter(o => o.status !== 'delivered' && o.status !== 'cancelled')
        .map(o => ({
          ...o,
          elapsed: Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 1000),
          isLate: (Date.now() - new Date(o.createdAt).getTime()) > 15 * 60000,
        }))
      setKDSOrders(initial)
      prevCount.current = initial.length
    }
  }, [])

  // Timer tick every second
  useEffect(() => {
    const id = setInterval(() => {
      tickKDSTimers()
    }, 1000)
    return () => clearInterval(id)
  }, [tickKDSTimers])

  // Alert on new orders
  useEffect(() => {
    const newCount = kdsOrders.filter(o => o.status === 'new').length
    if (newCount > prevCount.current) {
      playAlert()
    }
    prevCount.current = newCount
  }, [kdsOrders.filter(o => o.status === 'new').length])

  function addTestOrder() {
    const randomItems = MOCK_MENU_ITEMS
      .filter(m => m.available)
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 3) + 1)

    const newOrder: KDSOrder = {
      id: `ord${Date.now()}`,
      tableId: `t${Math.floor(Math.random() * 8) + 1}`,
      waiter: lang === 'ar' ? 'ليلى' : 'Layla',
      items: randomItems.map(m => ({ menuItem: m, qty: Math.floor(Math.random() * 2) + 1 })),
      status: 'new',
      total: randomItems.reduce((s, m) => s + m.price, 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      elapsed: 0,
      isLate: false,
    }
    addKDSOrder(newOrder)
    playAlert()
  }

  function nextStatus(current: OrderStatus): OrderStatus {
    if (current === 'new') return 'preparing'
    if (current === 'preparing') return 'ready'
    if (current === 'ready') return 'delivered'
    return current
  }

  const filteredOrders = kdsOrders.filter(o => {
    if (kdsFilter === 'all') return o.status !== 'delivered' && o.status !== 'cancelled'
    return o.status === kdsFilter
  })

  const newCount  = kdsOrders.filter(o => o.status === 'new').length
  const prepCount = kdsOrders.filter(o => o.status === 'preparing').length
  const readyCount = kdsOrders.filter(o => o.status === 'ready').length

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 4 }}>
            🍳 {t('kitchen')}
          </h1>
          <div style={{ display: 'flex', gap: 12, fontSize: '0.82rem' }}>
            <span style={{ color: 'var(--info)' }}>● {lang === 'ar' ? 'جديدة' : 'New'}: {newCount}</span>
            <span style={{ color: 'var(--warning)' }}>● {lang === 'ar' ? 'تحضير' : 'Prep'}: {prepCount}</span>
            <span style={{ color: 'var(--success)' }}>● {lang === 'ar' ? 'جاهزة' : 'Ready'}: {readyCount}</span>
          </div>
        </div>
        <Btn variant="outline" size="sm" onClick={addTestOrder}>
          + {t('add_test_order')}
        </Btn>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {KDS_FILTERS.map(f => (
          <button
            key={f}
            className={`chip ${kdsFilter === f ? 'active' : ''}`}
            onClick={() => setKDSFilter(f)}
          >
            {f === 'all'
              ? (lang === 'ar' ? 'الكل' : 'All')
              : (lang === 'ar' ? STATUS_LABEL[f as OrderStatus].ar : STATUS_LABEL[f as OrderStatus].en)}
            {f !== 'all' && (
              <span style={{
                marginInlineStart: 6,
                background: f === 'new' ? 'var(--info)' : f === 'preparing' ? 'var(--warning)' : 'var(--success)',
                color: '#fff',
                borderRadius: 99,
                padding: '0 5px',
                fontSize: '0.65rem',
              }}>
                {f === 'new' ? newCount : f === 'preparing' ? prepCount : readyCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* KDS Grid */}
      {filteredOrders.length === 0 ? (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>✅</div>
          <div>{lang === 'ar' ? 'لا توجد طلبيات في هذا القسم' : 'No orders in this section'}</div>
        </div>
      ) : (
        <div
          className="kds-grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}
        >
          {filteredOrders.map(order => (
            <div
              key={order.id}
              className={`kds-card ${order.status} ${order.isLate ? 'late' : ''}`}
            >
              {/* Card Header */}
              <div className="kds-header">
                <div>
                  <span style={{ fontSize: '0.95rem' }}>
                    {order.isDelivery
                      ? `🚴 ${order.customerName}`
                      : `🪑 ${lang === 'ar' ? 'طاولة' : 'Table'} ${order.tableId?.replace('t', '')}`
                    }
                  </span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>
                    #{order.id} · {order.waiter ?? '—'}
                  </div>
                </div>
                <div style={{ textAlign: 'end' }}>
                  <div className={`kds-timer ${order.isLate ? 'late' : ''}`}>
                    {order.isLate && '⚠️ '}{formatTime(order.elapsed)}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: 2 }}>
                    {order.isLate
                      ? (lang === 'ar' ? 'متأخر!' : 'Late!')
                      : (lang === 'ar' ? `تم الطلب منذ ${Math.floor(order.elapsed / 60)} دقيقة` : `${Math.floor(order.elapsed / 60)}m ago`)}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="kds-items">
                {order.items.map((item, i) => (
                  <div key={i} className="kds-item">
                    <span className="kds-item-qty">×{item.qty}</span>
                    <span style={{ flex: 1 }}>
                      {lang === 'ar' ? item.menuItem.nameAr : item.menuItem.name}
                    </span>
                    {item.notes && (
                      <span style={{ fontSize: '0.68rem', color: 'var(--warning)' }}>📝 {item.notes}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="kds-footer">
                {order.status !== 'delivered' && (
                  <Btn
                    variant={order.status === 'new' ? 'primary' : order.status === 'preparing' ? 'success' : 'secondary'}
                    size="sm"
                    style={{ flex: 1 }}
                    onClick={() => updateKDSOrderStatus(order.id, nextStatus(order.status))}
                  >
                    {order.status === 'new'
                      ? (lang === 'ar' ? '🍳 ابدأ التحضير' : '🍳 Start')
                      : order.status === 'preparing'
                      ? (lang === 'ar' ? '✅ جاهز' : '✅ Ready')
                      : (lang === 'ar' ? '🚀 تم التسليم' : '🚀 Delivered')
                    }
                  </Btn>
                )}
                {order.status === 'new' && (
                  <Btn
                    variant="danger"
                    size="sm"
                    onClick={() => updateKDSOrderStatus(order.id, 'cancelled')}
                  >
                    🚫
                  </Btn>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
