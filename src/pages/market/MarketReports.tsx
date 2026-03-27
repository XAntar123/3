import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, ProgressRow } from '@/components/ui'
import { WEEKLY_SALES, PAYMENT_BREAKDOWN, MOCK_PRODUCTS } from '@/data/mockData'

Chart.register(...registerables)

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
