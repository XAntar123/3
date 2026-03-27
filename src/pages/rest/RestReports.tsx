import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, ProgressRow } from '@/components/ui'
import { MOCK_ORDERS, MOCK_MENU_ITEMS, ORDER_DIST } from '@/data/mockData'

Chart.register(...registerables)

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
      </div>
    </div>
  )
}
