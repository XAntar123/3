import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Badge, Btn, Card } from '@/components/ui'
import { MOCK_COMPANIES } from '@/data/mockData'
import type { Company, SubStatus } from '@/types'

const STATUS_VARIANT: Record<SubStatus, 'success' | 'info' | 'danger' | 'muted'> = {
  active: 'success', trial: 'info', expired: 'muted', suspended: 'danger',
}

export function AdminCompanies() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')

  const filtered = MOCK_COMPANIES.filter(c => {
    const matchSearch = c.name.includes(search) || c.country.includes(search)
    const matchType = filterType === 'all' || c.type === filterType
    return matchSearch && matchType
  })

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة الشركات' : 'Company Management'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'شركة جديدة' : 'New Company'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
        <select className="input" style={{ width: 'auto' }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">{t('all')}</option>
          <option value="market">{lang === 'ar' ? 'سوبر ماركت' : 'Market'}</option>
          <option value="restaurant">{lang === 'ar' ? 'مطعم' : 'Restaurant'}</option>
          <option value="both">{lang === 'ar' ? 'كلاهما' : 'Both'}</option>
        </select>
      </SectionHeader>

      {/* Stats row */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        {(['active', 'trial', 'suspended', 'expired'] as SubStatus[]).map(s => (
          <Card key={s}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t(s as Parameters<typeof t>[0])}</span>
              <span className="mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: `var(--${s === 'active' ? 'success' : s === 'trial' ? 'info' : s === 'suspended' ? 'danger' : 'muted'})` }}>
                {MOCK_COMPANIES.filter(c => c.status === s).length}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{lang === 'ar' ? 'النوع' : 'Type'}</th>
                <th>{t('plan')}</th>
                <th>{t('status')}</th>
                <th>{t('country')}</th>
                <th>{lang === 'ar' ? 'المستخدمون' : 'Users'}</th>
                <th>{lang === 'ar' ? 'الإيرادات' : 'Revenue'}</th>
                <th>{t('expires')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{c.phone}</div>
                  </td>
                  <td>
                    <Badge variant={c.type === 'market' ? 'success' : c.type === 'restaurant' ? 'warning' : 'primary'}>
                      {c.type === 'market' ? '🛒' : c.type === 'restaurant' ? '🍽️' : '🏪'} {c.type}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={c.plan === 'enterprise' ? 'primary' : c.plan === 'pro' ? 'success' : 'muted'}>
                      {t(c.plan as Parameters<typeof t>[0])}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={STATUS_VARIANT[c.status]}>
                      {t(c.status as Parameters<typeof t>[0])}
                    </Badge>
                  </td>
                  <td>{c.country}</td>
                  <td className="mono">{c.users}</td>
                  <td className="mono" style={{ color: 'var(--success)' }}>
                    {c.revenue.toLocaleString()}
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.expiresAt}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="ghost" size="sm">✏️</Btn>
                      <Btn variant="ghost" size="sm">👁️</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
