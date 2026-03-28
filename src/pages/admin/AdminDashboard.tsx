import React, { useEffect, useRef, useState } from 'react'
import { Chart, registerables } from 'chart.js'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { StatCard, Card, SkeletonCard, SkeletonTable } from '@/components/ui'
import { MOCK_COMPANIES, MONTHLY_REVENUE } from '@/data/mockData'

Chart.register(...registerables)

export function AdminDashboard() {
  const { lang, theme } = useAppStore()
  const t = useT(lang)
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setLoading(false), 800); return () => clearTimeout(t) }, [])

  const activeCompanies = MOCK_COMPANIES.filter(c => c.status === 'active').length
  const totalRevenue = MOCK_COMPANIES.reduce((s, c) => s + c.revenue, 0)
  const totalUsers = MOCK_COMPANIES.reduce((s, c) => s + c.users, 0)
  const trialCompanies = MOCK_COMPANIES.filter(c => c.status === 'trial').length

  useEffect(() => {
    if (!chartRef.current) return
    if (chartInstance.current) chartInstance.current.destroy()

    const isDark = theme === 'dark'
    const gridColor = isDark ? '#30363d' : '#e1e4e8'
    const labelColor = isDark ? '#7d8590' : '#636c76'

    chartInstance.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: MONTHLY_REVENUE.map(d => d.label),
        datasets: [{
          label: lang === 'ar' ? 'الإيرادات' : 'Revenue',
          data: MONTHLY_REVENUE.map(d => d.value),
          backgroundColor: 'rgba(88,166,255,0.7)',
          borderColor: '#58a6ff',
          borderWidth: 1,
          borderRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${(ctx.parsed.y ?? 0).toLocaleString()} ${lang === 'ar' ? 'ريال' : 'SAR'}`,
            },
          },
        },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: labelColor } },
          y: {
            grid: { color: gridColor },
            ticks: { color: labelColor, callback: v => `${Number(v) / 1000}k` },
          },
        },
      },
    })

    return () => chartInstance.current?.destroy()
  }, [theme, lang])

  const recentActivities = [
    { icon: '🏢', text: lang === 'ar' ? 'شركة جديدة: متاجر الريف' : 'New company: Al Reef Stores', time: '5m', type: 'success' as const },
    { icon: '💳', text: lang === 'ar' ? 'تجديد اشتراك: مطعم البرج' : 'Subscription renewed: Al Burj', time: '1h', type: 'info' as const },
    { icon: '⚠️', text: lang === 'ar' ? 'اشتراك على وشك الانتهاء: سوبر ماركت النور' : 'Subscription expiring: Nour Market', time: '2h', type: 'warning' as const },
    { icon: '🚫', text: lang === 'ar' ? 'إيقاف تعليقي: مارت الخليج' : 'Suspended: Gulf Mart', time: '1d', type: 'danger' as const },
    { icon: '👤', text: lang === 'ar' ? 'مستخدم جديد سجل في هايبر ستار' : 'New user joined Hyper Star', time: '1d', type: 'info' as const },
  ]

  if (loading) return (
    <div>
      <div style={{ width: '40%', height: 28, background: 'var(--s3)', borderRadius: 6, marginBottom: 24, animation: 'skeleton-shimmer 1.4s ease-in-out infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg,var(--s3) 25%,var(--s2) 50%,var(--s3) 75%)' }} />
      <div className="grid grid-4 gap-4 mb-6" style={{ marginBottom: 24 }}>
        {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
      </div>
      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        <SkeletonCard /><SkeletonCard />
        <div style={{ gridColumn: '1/-1' }}><SkeletonTable rows={6} /></div>
      </div>
    </div>
  )

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20, color: 'var(--text)' }}>
        {lang === 'ar' ? 'لوحة تحكم الإدارة' : 'Admin Dashboard'}
      </h1>

      {/* Stats */}
      <div className="grid grid-4 gap-4 mb-6" style={{ marginBottom: 24 }}>
        <StatCard icon="💰" label={t('total_revenue')} value={`${(totalRevenue / 1000).toFixed(0)}k`} change="12%" up />
        <StatCard icon="🏢" label={t('active_companies')} value={activeCompanies} change="2 جديدة" up />
        <StatCard icon="👥" label={t('total_users')} value={totalUsers} change="5%" up />
        <StatCard icon="🧪" label={lang === 'ar' ? 'تجريبي' : 'Trial'} value={trialCompanies} />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        {/* Revenue Chart */}
        <Card title={t('monthly_revenue')}>
          <div className="chart-container">
            <canvas ref={chartRef} />
          </div>
        </Card>

        {/* Recent Activities */}
        <Card title={lang === 'ar' ? 'آخر النشاطات' : 'Recent Activities'}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentActivities.map((act, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ fontSize: '1.1rem', marginTop: 2 }}>{act.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text)' }}>{act.text}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Companies Overview */}
        <Card title={lang === 'ar' ? 'الشركات حسب الخطة' : 'Companies by Plan'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('name')}</th>
                  <th>{lang === 'ar' ? 'النوع' : 'Type'}</th>
                  <th>{t('plan')}</th>
                  <th>{t('status')}</th>
                  <th>{lang === 'ar' ? 'المستخدمون' : 'Users'}</th>
                  <th>{lang === 'ar' ? 'الإيرادات' : 'Revenue'}</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_COMPANIES.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>
                      <span className={`badge ${c.type === 'market' ? 'badge-success' : c.type === 'restaurant' ? 'badge-warning' : 'badge-primary'}`}>
                        {c.type === 'market' ? '🛒' : c.type === 'restaurant' ? '🍽️' : '🏪'} {c.type}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${c.plan === 'enterprise' ? 'badge-primary' : c.plan === 'pro' ? 'badge-success' : 'badge-muted'}`}>
                        {t(c.plan as Parameters<typeof t>[0])}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${c.status === 'active' ? 'badge-success' : c.status === 'trial' ? 'badge-info' : c.status === 'suspended' ? 'badge-danger' : 'badge-muted'}`}>
                        {t(c.status as Parameters<typeof t>[0])}
                      </span>
                    </td>
                    <td className="mono">{c.users}</td>
                    <td className="mono" style={{ color: 'var(--accent)' }}>
                      {c.revenue.toLocaleString()}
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
