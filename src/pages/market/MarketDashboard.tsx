import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { StatCard, Card } from '@/components/ui'
import { WEEKLY_SALES, PAYMENT_BREAKDOWN, MOCK_PRODUCTS } from '@/data/mockData'

Chart.register(...registerables)

export function MarketDashboard() {
  const { lang, theme } = useAppStore()
  const t = useT(lang)
  const lineRef = useRef<HTMLCanvasElement>(null)
  const doughnutRef = useRef<HTMLCanvasElement>(null)
  const lineChart = useRef<Chart | null>(null)
  const doughnutChart = useRef<Chart | null>(null)

  useEffect(() => {
    const isDark = theme === 'dark'
    const gridColor = isDark ? '#30363d' : '#e1e4e8'
    const labelColor = isDark ? '#7d8590' : '#636c76'

    if (lineRef.current) {
      lineChart.current?.destroy()
      lineChart.current = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: WEEKLY_SALES.map(d => d.label),
          datasets: [{
            label: lang === 'ar' ? 'المبيعات' : 'Sales',
            data: WEEKLY_SALES.map(d => d.value),
            borderColor: '#3fb950',
            backgroundColor: 'rgba(63,185,80,0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#3fb950',
            pointRadius: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: labelColor } },
            y: {
              grid: { color: gridColor },
              ticks: { color: labelColor, callback: v => `${Number(v) / 1000}k` },
            },
          },
        },
      })
    }

    if (doughnutRef.current) {
      doughnutChart.current?.destroy()
      doughnutChart.current = new Chart(doughnutRef.current, {
        type: 'doughnut',
        data: {
          labels: [
            lang === 'ar' ? 'نقدي' : 'Cash',
            lang === 'ar' ? 'بطاقة' : 'Card',
            lang === 'ar' ? 'تحويل' : 'Transfer',
            lang === 'ar' ? 'آجل' : 'Credit',
          ],
          datasets: [{
            data: [PAYMENT_BREAKDOWN.cash, PAYMENT_BREAKDOWN.card, PAYMENT_BREAKDOWN.transfer, PAYMENT_BREAKDOWN.credit],
            backgroundColor: ['#3fb950', '#58a6ff', '#f78166', '#d29922'],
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
              labels: { color: labelColor, padding: 16, font: { family: 'Cairo' } },
            },
          },
          cutout: '65%',
        },
      })
    }

    return () => { lineChart.current?.destroy(); doughnutChart.current?.destroy() }
  }, [theme, lang])

  const lowStock = MOCK_PRODUCTS.filter(p => p.stock < 50)
  const totalSales = WEEKLY_SALES.reduce((s, d) => s + d.value, 0)

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'لوحة تحكم السوبر ماركت' : 'Supermarket Dashboard'}
      </h1>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'مبيعات الأسبوع' : 'Weekly Sales'} value={`${(totalSales / 1000).toFixed(1)}k`} change="8%" up />
        <StatCard icon="🛒" label={lang === 'ar' ? 'فواتير اليوم' : "Today's Invoices"} value="47" change="5%" up />
        <StatCard icon="📦" label={lang === 'ar' ? 'إجمالي المنتجات' : 'Total Products'} value={MOCK_PRODUCTS.length} />
        <StatCard icon="⚠️" label={lang === 'ar' ? 'مخزون منخفض' : 'Low Stock'} value={lowStock.length} change={lang === 'ar' ? 'تحتاج مراجعة' : 'Needs review'} />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20, marginBottom: 20 }}>
        <Card title={t('weekly_sales')}>
          <div className="chart-container">
            <canvas ref={lineRef} />
          </div>
        </Card>

        <Card title={t('payment_dist')}>
          <div className="chart-container">
            <canvas ref={doughnutRef} />
          </div>
        </Card>
      </div>

      <Card title={lang === 'ar' ? 'منتجات بمخزون منخفض' : 'Low Stock Products'}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                <th>{t('category')}</th>
                <th>{t('stock')}</th>
                <th>{t('price')}</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</td>
                  <td>
                    <span className="badge badge-muted">{p.category}</span>
                  </td>
                  <td>
                    <span style={{ color: p.stock < 30 ? 'var(--danger)' : 'var(--warning)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                      {p.stock} {p.unit}
                    </span>
                  </td>
                  <td className="mono" style={{ color: 'var(--accent)' }}>{p.price} SAR</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
