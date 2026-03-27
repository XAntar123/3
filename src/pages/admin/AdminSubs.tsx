import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Card, Badge, Btn, ProgressRow } from '@/components/ui'
import { MOCK_COMPANIES } from '@/data/mockData'

export function AdminSubs() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [view, setView] = useState<'grid' | 'table'>('grid')

  const planStats = {
    starter: MOCK_COMPANIES.filter(c => c.plan === 'starter').length,
    pro: MOCK_COMPANIES.filter(c => c.plan === 'pro').length,
    enterprise: MOCK_COMPANIES.filter(c => c.plan === 'enterprise').length,
  }
  const total = MOCK_COMPANIES.length

  const PLAN_COLORS = {
    starter: 'var(--muted)',
    pro: 'var(--success)',
    enterprise: 'var(--admin-primary)',
  }
  const PLAN_PRICES = { starter: 299, pro: 799, enterprise: 1999 }

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة الاشتراكات' : 'Subscription Management'}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant={view === 'grid' ? 'primary' : 'secondary'} size="sm" onClick={() => setView('grid')}>⊞</Btn>
            <Btn variant={view === 'table' ? 'primary' : 'secondary'} size="sm" onClick={() => setView('table')}>☰</Btn>
          </div>
        }
      />

      {/* Plan overview */}
      <div className="grid grid-3 gap-4" style={{ marginBottom: 24, gap: 20 }}>
        {(['starter', 'pro', 'enterprise'] as const).map(plan => (
          <Card key={plan}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: PLAN_COLORS[plan] }}>
                  {t(plan as Parameters<typeof t>[0])}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>
                  {PLAN_PRICES[plan].toLocaleString()} {lang === 'ar' ? 'ريال/شهر' : 'SAR/mo'}
                </div>
              </div>
              <span className="mono" style={{ fontSize: '1.8rem', fontWeight: 800, color: PLAN_COLORS[plan] }}>
                {planStats[plan]}
              </span>
            </div>
            <ProgressRow
              label={lang === 'ar' ? 'نسبة الاستخدام' : 'Usage'}
              value={Math.round((planStats[plan] / total) * 100)}
              color={PLAN_COLORS[plan]}
            />
          </Card>
        ))}
      </div>

      {/* Subscription table */}
      <Card title={lang === 'ar' ? 'قائمة الاشتراكات' : 'Subscription List'}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('plan')}</th>
                <th>{t('status')}</th>
                <th>{lang === 'ar' ? 'تاريخ الانضمام' : 'Joined'}</th>
                <th>{t('expires')}</th>
                <th>{lang === 'ar' ? 'القيمة' : 'Value'}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_COMPANIES.map(c => {
                const daysLeft = Math.max(0, Math.floor((new Date(c.expiresAt).getTime() - Date.now()) / 86400000))
                return (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>
                      <Badge variant={c.plan === 'enterprise' ? 'primary' : c.plan === 'pro' ? 'success' : 'muted'}>
                        {t(c.plan as Parameters<typeof t>[0])}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={c.status === 'active' ? 'success' : c.status === 'trial' ? 'info' : c.status === 'suspended' ? 'danger' : 'muted'}>
                        {t(c.status as Parameters<typeof t>[0])}
                      </Badge>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.joinedAt}</td>
                    <td>
                      <div style={{ fontSize: '0.82rem' }}>{c.expiresAt}</div>
                      {daysLeft <= 30 && daysLeft > 0 && (
                        <div style={{ fontSize: '0.68rem', color: 'var(--warning)', marginTop: 2 }}>
                          ⚠️ {daysLeft} {lang === 'ar' ? 'يوم متبقي' : 'days left'}
                        </div>
                      )}
                      {daysLeft === 0 && (
                        <div style={{ fontSize: '0.68rem', color: 'var(--danger)', marginTop: 2 }}>
                          🚫 {lang === 'ar' ? 'منتهي' : 'Expired'}
                        </div>
                      )}
                    </td>
                    <td className="mono" style={{ color: 'var(--success)' }}>
                      {PLAN_PRICES[c.plan].toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn variant="outline" size="sm">{lang === 'ar' ? 'تجديد' : 'Renew'}</Btn>
                        <Btn variant="ghost" size="sm">✏️</Btn>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
