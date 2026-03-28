import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, ProgressRow } from '@/components/ui'
import { WEEKLY_SALES, PAYMENT_BREAKDOWN, MOCK_PRODUCTS } from '@/data/mockData'

Chart.register(...registerables)

// ── Heatmap Data (7 days × 24 hours) ─────────────────────────────────────────
const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function genHeatmap(): number[][] {
  return Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour) => {
      const isPeak = (hour >= 11 && hour <= 13) || (hour >= 17 && hour <= 20)
      const isWeekend = day === 5 || day === 6
      const base = isPeak ? 60 : hour < 8 || hour > 22 ? 2 : 25
      return Math.round(base * (isWeekend ? 1.4 : 1) * (0.6 + Math.random() * 0.8))
    })
  )
}
const HEATMAP_DATA = genHeatmap()
const HEATMAP_MAX = Math.max(...HEATMAP_DATA.flat())

// ── Cashier Data ──────────────────────────────────────────────────────────────
const CASHIERS = [
  { name: 'علي الكاشير',    txns: 148, total: 6820, avg: 46.1, returns: 1.2 },
  { name: 'نورة الصندوق',   txns: 132, total: 5940, avg: 45.0, returns: 0.8 },
  { name: 'أحمد المساعد',   txns: 97,  total: 4230, avg: 43.6, returns: 2.1 },
]

export function MarketReports() {
  const { lang, theme } = useAppStore()
  const barRef = useRef<HTMLCanvasElement>(null)
  const barChart = useRef<Chart | null>(null)

  const totalSales = WEEKLY_SALES.reduce((s, d) => s + d.value, 0)
  const avgDaily = Math.round(totalSales / 7)
  const topDay = WEEKLY_SALES.reduce((prev, cur) => cur.value > prev.value ? cur : prev)

  useEffect(() => {
    if (!barRef.current) return
    barChart.current?.destroy()
    const isDark = theme === 'dark'
    barChart.current = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: WEEKLY_SALES.map(d => d.label),
        datasets: [{
          label: lang === 'ar' ? 'المبيعات' : 'Sales',
          data: WEEKLY_SALES.map(d => d.value),
          backgroundColor: WEEKLY_SALES.map(d =>
            d.label === topDay.label ? '#3fb950' : 'rgba(63,185,80,0.5)'
          ),
          borderRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: isDark ? '#30363d' : '#e1e4e8' }, ticks: { color: isDark ? '#7d8590' : '#636c76' } },
          y: { grid: { color: isDark ? '#30363d' : '#e1e4e8' }, ticks: { color: isDark ? '#7d8590' : '#636c76', callback: v => `${Number(v) / 1000}k` } },
        },
      },
    })
    return () => barChart.current?.destroy()
  }, [theme, lang])

  const totalPayments = PAYMENT_BREAKDOWN.cash + PAYMENT_BREAKDOWN.card + PAYMENT_BREAKDOWN.transfer + PAYMENT_BREAKDOWN.credit
  const topProducts = [...MOCK_PRODUCTS].sort((a, b) => (b.price * b.stock) - (a.price * a.stock)).slice(0, 5)

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'تقارير السوبر ماركت' : 'Supermarket Reports'}
      </h1>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'مبيعات الأسبوع' : 'Weekly Sales'} value={`${(totalSales / 1000).toFixed(1)}k`} change="8%" up />
        <StatCard icon="📊" label={lang === 'ar' ? 'متوسط يومي' : 'Daily Avg'} value={`${(avgDaily / 1000).toFixed(1)}k`} />
        <StatCard icon="🏆" label={lang === 'ar' ? 'أفضل يوم' : 'Best Day'} value={topDay.label} />
        <StatCard icon="🛒" label={lang === 'ar' ? 'عدد المنتجات' : 'Products'} value={MOCK_PRODUCTS.length} />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        <Card title={lang === 'ar' ? 'المبيعات اليومية' : 'Daily Sales'}>
          <div className="chart-container">
            <canvas ref={barRef} />
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'توزيع طرق الدفع' : 'Payment Methods'}>
          <ProgressRow label={lang === 'ar' ? '💵 نقدي' : '💵 Cash'} value={PAYMENT_BREAKDOWN.cash} color="#3fb950" />
          <ProgressRow label={lang === 'ar' ? '💳 بطاقة' : '💳 Card'} value={PAYMENT_BREAKDOWN.card} color="#58a6ff" />
          <ProgressRow label={lang === 'ar' ? '📲 تحويل' : '📲 Transfer'} value={PAYMENT_BREAKDOWN.transfer} color="#f78166" />
          <ProgressRow label={lang === 'ar' ? '📋 آجل' : '📋 Credit'} value={PAYMENT_BREAKDOWN.credit} color="#d29922" />
        </Card>

        {/* Hourly Sales Heatmap */}
        <Card title={lang === 'ar' ? '🔥 الخريطة الحرارية — مبيعات حسب الساعة' : '🔥 Sales Heatmap by Hour'} style={{ gridColumn: '1 / -1' }}>
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: 700 }}>
              {/* Hour labels */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(24, 1fr)', gap: 2, marginBottom: 2 }}>
                <div />
                {Array.from({ length: 24 }, (_, h) => (
                  <div key={h} style={{ textAlign: 'center', fontSize: '0.6rem', color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`}
                  </div>
                ))}
              </div>
              {/* Rows */}
              {HEATMAP_DATA.map((row, day) => (
                <div key={day} style={{ display: 'grid', gridTemplateColumns: '60px repeat(24, 1fr)', gap: 2, marginBottom: 2 }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', fontFamily: 'Cairo, sans-serif' }}>
                    {lang === 'ar' ? DAYS_AR[day] : DAYS_EN[day]}
                  </div>
                  {row.map((val, hour) => {
                    const pct = val / HEATMAP_MAX
                    const alpha = 0.08 + pct * 0.92
                    return (
                      <div key={hour} title={`${val} ${lang === 'ar' ? 'مبيعة' : 'sales'}`} style={{
                        height: 20, borderRadius: 3, cursor: 'default',
                        background: `rgba(63, 185, 80, ${alpha.toFixed(2)})`,
                        transition: 'opacity 0.1s',
                      }} />
                    )
                  })}
                </div>
              ))}
              {/* Legend */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'منخفض' : 'Low'}</span>
                {[0.08, 0.3, 0.55, 0.75, 1].map(a => (
                  <div key={a} style={{ width: 16, height: 12, borderRadius: 2, background: `rgba(63,185,80,${a})` }} />
                ))}
                <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'مرتفع' : 'High'}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Cashier Performance */}
        <Card title={lang === 'ar' ? '👤 أداء الكاشيرات' : '👤 Cashier Performance'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'ar' ? 'الكاشير' : 'Cashier'}</th>
                  <th>{lang === 'ar' ? 'المعاملات' : 'Transactions'}</th>
                  <th>{lang === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</th>
                  <th>{lang === 'ar' ? 'متوسط الفاتورة' : 'Avg Bill'}</th>
                  <th>{lang === 'ar' ? 'نسبة المرتجعات' : 'Returns %'}</th>
                  <th>{lang === 'ar' ? 'التقييم' : 'Rating'}</th>
                </tr>
              </thead>
              <tbody>
                {CASHIERS.map((c, i) => {
                  const stars = c.returns < 1 ? 5 : c.returns < 1.5 ? 4 : 3
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td className="mono">{c.txns}</td>
                      <td className="mono" style={{ color: 'var(--success)', fontWeight: 700 }}>{c.total.toLocaleString()} SAR</td>
                      <td className="mono">{c.avg.toFixed(1)}</td>
                      <td>
                        <span style={{ color: c.returns < 1 ? 'var(--success)' : c.returns < 2 ? 'var(--warning)' : 'var(--danger)', fontWeight: 600, fontSize: '0.82rem' }}>
                          {c.returns}%
                        </span>
                      </td>
                      <td>{'⭐'.repeat(stars)}<span style={{ color: 'var(--border)' }}>{'⭐'.repeat(5 - stars)}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'أعلى 5 منتجات قيمة' : 'Top 5 Products by Value'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                  <th>{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                  <th>{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
                  <th>{lang === 'ar' ? 'السعر' : 'Price'}</th>
                  <th>{lang === 'ar' ? 'القيمة الإجمالية' : 'Total Value'}</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={p.id}>
                    <td className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</td>
                    <td><span className="badge badge-muted">{p.category}</span></td>
                    <td className="mono">{p.stock}</td>
                    <td className="mono">{p.price.toFixed(2)}</td>
                    <td className="mono" style={{ color: 'var(--success)', fontWeight: 700 }}>
                      {(p.price * p.stock).toFixed(2)}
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
