import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { StatCard, Card, Badge } from '@/components/ui'
import { MOCK_ORDERS, ORDER_DIST } from '@/data/mockData'

Chart.register(...registerables)

export function RestDashboard() {
  const { lang, theme } = useAppStore()
  const doughnutRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  useEffect(() => {
    if (!doughnutRef.current) return
    chartInstance.current?.destroy()
    const isDark = theme === 'dark'

    chartInstance.current = new Chart(doughnutRef.current, {
      type: 'doughnut',
      data: {
        labels: [
          lang === 'ar' ? 'داخل المطعم' : 'Dine In',
          lang === 'ar' ? 'توصيل' : 'Delivery',
          lang === 'ar' ? 'تيك أواي' : 'Takeaway',
        ],
        datasets: [{
          data: [ORDER_DIST.dine_in, ORDER_DIST.delivery, ORDER_DIST.takeaway],
          backgroundColor: ['#f78166', '#58a6ff', '#3fb950'],
          borderWidth: 2,
          borderColor: isDark ? '#161b22' : '#ffffff',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDark ? '#7d8590' : '#636c76',
              padding: 16,
              font: { family: 'Cairo' },
            },
          },
        },
        cutout: '65%',
      },
    })

    return () => chartInstance.current?.destroy()
  }, [theme, lang])

  const totalToday = MOCK_ORDERS.length
  const newOrders = MOCK_ORDERS.filter(o => o.status === 'new').length
  const preparing = MOCK_ORDERS.filter(o => o.status === 'preparing').length
  const ready = MOCK_ORDERS.filter(o => o.status === 'ready').length
  const todayRevenue = MOCK_ORDERS.reduce((s, o) => s + o.total, 0)

  const STATUS_COLORS: Record<string, string> = {
    new: 'var(--info)', preparing: 'var(--warning)', ready: 'var(--success)',
    delivered: 'var(--muted)', cancelled: 'var(--danger)',
  }
  const STATUS_LABELS_AR: Record<string, string> = {
    new: 'جديدة', preparing: 'تحضير', ready: 'جاهزة', delivered: 'مُسلَّمة', cancelled: 'ملغاة',
  }
  const STATUS_LABELS_EN: Record<string, string> = {
    new: 'New', preparing: 'Preparing', ready: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled',
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'لوحة تحكم المطعم' : 'Restaurant Dashboard'}
      </h1>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="📋" label={lang === 'ar' ? 'طلبيات اليوم' : "Today's Orders"} value={totalToday} change="5%" up />
        <StatCard icon="🆕" label={lang === 'ar' ? 'طلبيات جديدة' : 'New Orders'} value={newOrders} />
        <StatCard icon="🍳" label={lang === 'ar' ? 'قيد التحضير' : 'Preparing'} value={preparing} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إيرادات اليوم' : "Today's Revenue"} value={`${todayRevenue} SAR`} change="12%" up />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        <Card title={lang === 'ar' ? 'توزيع الطلبيات' : 'Order Distribution'}>
          <div className="chart-container">
            <canvas ref={doughnutRef} />
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'ملخص الحالات' : 'Status Summary'}>
          {[
            { key: 'new', count: newOrders },
            { key: 'preparing', count: preparing },
            { key: 'ready', count: ready },
            { key: 'delivered', count: MOCK_ORDERS.filter(o => o.status === 'delivered').length },
          ].map(({ key, count }) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[key] }} />
                <span style={{ fontSize: '0.875rem' }}>
                  {lang === 'ar' ? STATUS_LABELS_AR[key] : STATUS_LABELS_EN[key]}
                </span>
              </div>
              <span className="mono" style={{ fontWeight: 700, color: STATUS_COLORS[key] }}>{count}</span>
            </div>
          ))}
        </Card>

        <Card title={lang === 'ar' ? 'آخر الطلبيات' : 'Recent Orders'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{lang === 'ar' ? 'الطاولة / التوصيل' : 'Table / Delivery'}</th>
                  <th>{lang === 'ar' ? 'النادل' : 'Waiter'}</th>
                  <th>{lang === 'ar' ? 'العناصر' : 'Items'}</th>
                  <th>{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                  <th>{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_ORDERS.map(o => (
                  <tr key={o.id}>
                    <td className="mono" style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{o.id}</td>
                    <td>
                      {o.isDelivery
                        ? <><span style={{ color: 'var(--info)' }}>🚴 </span>{o.customerName}</>
                        : <><span>🪑 </span>{lang === 'ar' ? 'طاولة' : 'Table'} {o.tableId?.replace('t', '')}</>
                      }
                    </td>
                    <td>{o.waiter ?? '—'}</td>
                    <td className="mono">{o.items.length}</td>
                    <td className="mono" style={{ color: 'var(--success)', fontWeight: 700 }}>{o.total}</td>
                    <td>
                      <span style={{
                        padding: '2px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700,
                        background: `${STATUS_COLORS[o.status]}20`,
                        color: STATUS_COLORS[o.status],
                      }}>
                        {lang === 'ar' ? STATUS_LABELS_AR[o.status] : STATUS_LABELS_EN[o.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
