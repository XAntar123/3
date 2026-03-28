import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, ProgressRow } from '@/components/ui'
import { MOCK_ORDERS, MOCK_MENU_ITEMS, ORDER_DIST } from '@/data/mockData'

Chart.register(...registerables)

// ── Shift Data ────────────────────────────────────────────────────────────────
const SHIFTS = [
  { id: 'morning', icon: '🌅', label: { ar: 'الصباح', en: 'Morning' },   hours: '06:00 – 14:00', orders: 42, revenue: 1840, avgWait: 8,  staff: 4 },
  { id: 'evening', icon: '🌆', label: { ar: 'المساء', en: 'Evening' },   hours: '14:00 – 22:00', orders: 78, revenue: 3620, avgWait: 11, staff: 6 },
  { id: 'night',   icon: '🌙', label: { ar: 'الليل',  en: 'Night' },     hours: '22:00 – 06:00', orders: 25, revenue: 1105, avgWait: 7,  staff: 3 },
]

// ── Kitchen Station Performance ───────────────────────────────────────────────
const KITCHEN_PERF = [
  { station: { ar: '🔥 مشويات', en: '🔥 Grill' },  orders: 58, avgMin: 14, onTime: 88, chef: 'حسن الطباخ' },
  { station: { ar: '🥗 بارد',   en: '🥗 Cold' },   orders: 34, avgMin: 4,  onTime: 97, chef: 'ريم الطاهية' },
  { station: { ar: '🍟 قلي',    en: '🍟 Fry' },    orders: 47, avgMin: 8,  onTime: 92, chef: 'سالم الفراي' },
  { station: { ar: '🥤 بار',    en: '🥤 Bar' },    orders: 29, avgMin: 3,  onTime: 99, chef: 'ميساء الباريستا' },
]

export function RestReports() {
  const { lang, theme } = useAppStore()
  const doughnutRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLCanvasElement>(null)
  const doughnutChart = useRef<Chart | null>(null)
  const barChart = useRef<Chart | null>(null)

  useEffect(() => {
    const isDark = theme === 'dark'
    const labelColor = isDark ? '#7d8590' : '#636c76'
    const gridColor = isDark ? '#30363d' : '#e1e4e8'

    if (doughnutRef.current) {
      doughnutChart.current?.destroy()
      doughnutChart.current = new Chart(doughnutRef.current, {
        type: 'doughnut',
        data: {
          labels: [lang === 'ar' ? 'داخل المطعم' : 'Dine In', lang === 'ar' ? 'توصيل' : 'Delivery', lang === 'ar' ? 'تيك أواي' : 'Takeaway'],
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
            legend: { position: 'bottom', labels: { color: labelColor, padding: 16, font: { family: 'Cairo' } } },
          },
          cutout: '65%',
        },
      })
    }

    // Top menu items bar chart
    if (barRef.current) {
      barChart.current?.destroy()
      const topItems = MOCK_MENU_ITEMS.filter(m => m.available).slice(0, 6)
      barChart.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: topItems.map(m => lang === 'ar' ? m.nameAr : m.name),
          datasets: [{
            label: lang === 'ar' ? 'الطلبات' : 'Orders',
            data: topItems.map(() => Math.floor(Math.random() * 50) + 10),
            backgroundColor: 'rgba(247,129,102,0.7)',
            borderColor: '#f78166',
            borderRadius: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: labelColor, maxRotation: 30 } },
            y: { grid: { color: gridColor }, ticks: { color: labelColor } },
          },
        },
      })
    }

    return () => { doughnutChart.current?.destroy(); barChart.current?.destroy() }
  }, [theme, lang])

  const totalRevenue = MOCK_ORDERS.reduce((s, o) => s + o.total, 0)

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'تقارير المطعم' : 'Restaurant Reports'}
      </h1>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'إيرادات اليوم' : "Today's Revenue"} value={`${totalRevenue} SAR`} change="12%" up />
        <StatCard icon="📋" label={lang === 'ar' ? 'إجمالي الطلبيات' : 'Total Orders'} value={MOCK_ORDERS.length} change="5%" up />
        <StatCard icon="🍽️" label={lang === 'ar' ? 'متوسط الطلبية' : 'Avg Order'} value={`${Math.round(totalRevenue / MOCK_ORDERS.length)} SAR`} />
        <StatCard icon="⭐" label={lang === 'ar' ? 'رضا العملاء' : 'Satisfaction'} value="4.8" change="0.2" up />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        <Card title={lang === 'ar' ? 'توزيع أنواع الطلبيات' : 'Order Type Distribution'}>
          <div className="chart-container">
            <canvas ref={doughnutRef} />
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'توزيع الأنواع (%)' : 'Type Distribution (%)'}>
          <ProgressRow label={lang === 'ar' ? '🍽️ داخل المطعم' : '🍽️ Dine In'} value={ORDER_DIST.dine_in} color="var(--rest-primary)" />
          <ProgressRow label={lang === 'ar' ? '🚴 توصيل' : '🚴 Delivery'} value={ORDER_DIST.delivery} color="var(--admin-primary)" />
          <ProgressRow label={lang === 'ar' ? '🛍️ تيك أواي' : '🛍️ Takeaway'} value={ORDER_DIST.takeaway} color="var(--market-primary)" />
        </Card>

        <Card title={lang === 'ar' ? 'أكثر الأصناف طلبًا' : 'Most Ordered Items'} style={{ gridColumn: '1 / -1' }}>
          <div className="chart-container">
            <canvas ref={barRef} />
          </div>
        </Card>

        {/* Shift Report */}
        <Card title={lang === 'ar' ? '🕐 تقرير الورديات' : '🕐 Shift Report'} style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {SHIFTS.map(sh => (
              <div key={sh.id} style={{ background: 'var(--s3)', borderRadius: 'var(--r-md)', padding: 16, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                      {sh.icon} {lang === 'ar' ? sh.label.ar : sh.label.en}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>{sh.hours}</div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--muted)', background: 'var(--s2)', padding: '2px 8px', borderRadius: 99 }}>
                    {sh.staff} {lang === 'ar' ? 'موظف' : 'staff'}
                  </span>
                </div>
                {[
                  { label: lang === 'ar' ? 'الطلبيات' : 'Orders',      val: sh.orders,              unit: '' },
                  { label: lang === 'ar' ? 'الإيرادات' : 'Revenue',     val: sh.revenue.toLocaleString(), unit: ' SAR' },
                  { label: lang === 'ar' ? 'متوسط الانتظار' : 'Avg Wait', val: sh.avgWait,             unit: lang === 'ar' ? ' دقيقة' : ' min' },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                    <span style={{ color: 'var(--muted)' }}>{row.label}</span>
                    <span className="mono" style={{ fontWeight: 700 }}>{row.val}{row.unit}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Card>

        {/* Kitchen Performance */}
        <Card title={lang === 'ar' ? '👨‍🍳 أداء محطات المطبخ' : '👨‍🍳 Kitchen Station Performance'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'ar' ? 'المحطة' : 'Station'}</th>
                  <th>{lang === 'ar' ? 'المسؤول' : 'Chef'}</th>
                  <th>{lang === 'ar' ? 'الطلبيات' : 'Orders'}</th>
                  <th>{lang === 'ar' ? 'متوسط التحضير' : 'Avg Prep'}</th>
                  <th>{lang === 'ar' ? 'في الوقت' : 'On Time %'}</th>
                  <th>{lang === 'ar' ? 'الكفاءة' : 'Efficiency'}</th>
                </tr>
              </thead>
              <tbody>
                {KITCHEN_PERF.map((row, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700 }}>{lang === 'ar' ? row.station.ar : row.station.en}</td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{row.chef}</td>
                    <td className="mono">{row.orders}</td>
                    <td className="mono">{row.avgMin} {lang === 'ar' ? 'د' : 'min'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${row.onTime}%`, borderRadius: 99, background: row.onTime >= 95 ? 'var(--success)' : row.onTime >= 85 ? 'var(--warning)' : 'var(--danger)', transition: 'width 0.4s' }} />
                        </div>
                        <span className="mono" style={{ fontSize: '0.78rem', minWidth: 32 }}>{row.onTime}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700, background: row.onTime >= 95 ? 'rgba(63,185,80,0.15)' : row.onTime >= 85 ? 'rgba(210,153,34,0.15)' : 'rgba(248,81,73,0.15)', color: row.onTime >= 95 ? 'var(--success)' : row.onTime >= 85 ? 'var(--warning)' : 'var(--danger)' }}>
                        {row.onTime >= 95 ? (lang === 'ar' ? 'ممتاز' : 'Excellent') : row.onTime >= 85 ? (lang === 'ar' ? 'جيد' : 'Good') : (lang === 'ar' ? 'يحتاج تحسين' : 'Needs Work')}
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
