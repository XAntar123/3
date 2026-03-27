import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, ProgressRow } from '@/components/ui'
import { MOCK_COMPANIES, MONTHLY_REVENUE } from '@/data/mockData'

export function AdminReports() {
  const { lang } = useAppStore()

  const totalRevenue = MOCK_COMPANIES.reduce((s, c) => s + c.revenue, 0)
  const activeRevenue = MOCK_COMPANIES.filter(c => c.status === 'active').reduce((s, c) => s + c.revenue, 0)

  const planRevenue = {
    starter: MOCK_COMPANIES.filter(c => c.plan === 'starter').reduce((s, c) => s + c.revenue, 0),
    pro:     MOCK_COMPANIES.filter(c => c.plan === 'pro').reduce((s, c) => s + c.revenue, 0),
    enterprise: MOCK_COMPANIES.filter(c => c.plan === 'enterprise').reduce((s, c) => s + c.revenue, 0),
  }

  const countryGroups = MOCK_COMPANIES.reduce<Record<string, number>>((acc, c) => {
    acc[c.country] = (acc[c.country] || 0) + c.revenue
    return acc
  }, {})

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'التقارير والتحليلات' : 'Reports & Analytics'}
      </h1>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'} value={`${(totalRevenue / 1000).toFixed(0)}k`} change="15%" up />
        <StatCard icon="✅" label={lang === 'ar' ? 'إيرادات نشطة' : 'Active Revenue'} value={`${(activeRevenue / 1000).toFixed(0)}k`} change="8%" up />
        <StatCard icon="📊" label={lang === 'ar' ? 'متوسط لكل شركة' : 'Avg per Company'} value={`${Math.round(totalRevenue / MOCK_COMPANIES.length / 1000)}k`} />
        <StatCard icon="🌍" label={lang === 'ar' ? 'الدول' : 'Countries'} value={Object.keys(countryGroups).length} />
      </div>

      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        <Card title={lang === 'ar' ? 'الإيرادات حسب الخطة' : 'Revenue by Plan'}>
          {Object.entries(planRevenue).map(([plan, rev]) => (
            <ProgressRow
              key={plan}
              label={plan}
              value={Math.round((rev / totalRevenue) * 100)}
              color={plan === 'enterprise' ? 'var(--accent)' : plan === 'pro' ? 'var(--success)' : 'var(--muted)'}
            />
          ))}
        </Card>

        <Card title={lang === 'ar' ? 'الإيرادات حسب الدولة' : 'Revenue by Country'}>
          {Object.entries(countryGroups).map(([country, rev]) => (
            <div key={country} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
              <span>{country}</span>
              <span className="mono" style={{ color: 'var(--success)' }}>{rev.toLocaleString()}</span>
            </div>
          ))}
        </Card>

        <Card title={lang === 'ar' ? 'ملخص شهري' : 'Monthly Summary'} style={{ gridColumn: '1 / -1' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'ar' ? 'الشهر' : 'Month'}</th>
                  <th>{lang === 'ar' ? 'الإيرادات' : 'Revenue'}</th>
                  <th>{lang === 'ar' ? 'النمو' : 'Growth'}</th>
                  <th>{lang === 'ar' ? 'التقييم' : 'Rating'}</th>
                </tr>
              </thead>
              <tbody>
                {MONTHLY_REVENUE.map((m, i) => {
                  const prev = i > 0 ? MONTHLY_REVENUE[i - 1].value : m.value
                  const growth = ((m.value - prev) / prev * 100).toFixed(1)
                  const isUp = m.value >= prev
                  return (
                    <tr key={m.label}>
                      <td style={{ fontWeight: 600 }}>{m.label}</td>
                      <td className="mono" style={{ color: 'var(--success)' }}>
                        {m.value.toLocaleString()}
                      </td>
                      <td style={{ color: isUp ? 'var(--success)' : 'var(--danger)' }}>
                        {isUp ? '↑' : '↓'} {Math.abs(Number(growth))}%
                      </td>
                      <td>
                        {m.value > 80000 ? '⭐⭐⭐⭐⭐' : m.value > 60000 ? '⭐⭐⭐⭐' : '⭐⭐⭐'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
