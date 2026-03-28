import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Card, Badge, Btn, ProgressRow, Modal } from '@/components/ui'
import { MOCK_COMPANIES } from '@/data/mockData'
import type { Company } from '@/types'

export function AdminSubs() {
  const { lang, addToast } = useAppStore()
  const t = useT(lang)
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [companies, setCompanies] = useState(MOCK_COMPANIES)
  const [renewTarget, setRenewTarget] = useState<Company | null>(null)
  const [renewMonths, setRenewMonths] = useState(12)

  function handleRenew() {
    if (!renewTarget) return
    setCompanies(prev => prev.map(c => {
      if (c.id !== renewTarget.id) return c
      const base = new Date(c.expiresAt) > new Date() ? new Date(c.expiresAt) : new Date()
      base.setMonth(base.getMonth() + renewMonths)
      return { ...c, status: 'active' as const, expiresAt: base.toISOString().split('T')[0] }
    }))
    addToast('success', lang === 'ar' ? `تم تجديد اشتراك ${renewTarget.name}` : `Renewed ${renewTarget.name}`)
    setRenewTarget(null)
  }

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
                {companies.filter(c => c.plan === plan).length}
              </span>
            </div>
            <ProgressRow
              label={lang === 'ar' ? 'نسبة الاستخدام' : 'Usage'}
              value={Math.round((companies.filter(c => c.plan === plan).length / companies.length) * 100)}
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
              {companies.map(c => {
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
                        <Btn variant="outline" size="sm" onClick={() => { setRenewTarget(c); setRenewMonths(12) }}>{lang === 'ar' ? 'تجديد' : 'Renew'}</Btn>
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

      <Modal
        open={!!renewTarget}
        onClose={() => setRenewTarget(null)}
        title={lang === 'ar' ? 'تجديد الاشتراك' : 'Renew Subscription'}
        footer={<><Btn variant="secondary" onClick={() => setRenewTarget(null)}>{t('cancel')}</Btn><Btn variant="success" onClick={handleRenew}>{lang === 'ar' ? 'تجديد' : 'Renew'}</Btn></>}
      >
        {renewTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 12, background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.85rem' }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{renewTarget.name}</div>
              <div style={{ color: 'var(--muted)' }}>{t('plan')}: <strong>{renewTarget.plan}</strong></div>
              <div style={{ color: 'var(--muted)' }}>{lang === 'ar' ? 'الانتهاء الحالي' : 'Current expiry'}: <strong>{renewTarget.expiresAt}</strong></div>
            </div>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {lang === 'ar' ? 'مدة التجديد' : 'Renewal Period'}
              <select className="input" style={{ marginTop: 4 }} value={renewMonths} onChange={e => setRenewMonths(Number(e.target.value))}>
                <option value={1}>{lang === 'ar' ? 'شهر واحد' : '1 Month'}</option>
                <option value={3}>{lang === 'ar' ? '3 أشهر' : '3 Months'}</option>
                <option value={6}>{lang === 'ar' ? '6 أشهر' : '6 Months'}</option>
                <option value={12}>{lang === 'ar' ? 'سنة كاملة' : '1 Year'}</option>
              </select>
            </label>
            <div style={{ padding: 10, background: 'var(--accent-bg)', borderRadius: 'var(--r-sm)', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--muted)' }}>{lang === 'ar' ? 'التكلفة الإجمالية' : 'Total Cost'}</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                {(PLAN_PRICES[renewTarget.plan] * renewMonths).toLocaleString()} SAR
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
