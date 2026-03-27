import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Card, Btn, StatCard, Badge } from '@/components/ui'
import { MOCK_CUSTOMERS } from '@/data/mockData'

export function MarketCustomers() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')

  const filtered = MOCK_CUSTOMERS.filter(c =>
    c.name.includes(search) || c.phone.includes(search) || (c.email ?? '').includes(search)
  )

  const totalPurchases = MOCK_CUSTOMERS.reduce((s, c) => s + c.totalPurchases, 0)
  const avgDiscount = Math.round(MOCK_CUSTOMERS.reduce((s, c) => s + c.discount, 0) / MOCK_CUSTOMERS.length)

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة العملاء' : 'Customer Management'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'عميل جديد' : 'New Customer'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="👥" label={lang === 'ar' ? 'إجمالي العملاء' : 'Total Customers'} value={MOCK_CUSTOMERS.length} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي المشتريات' : 'Total Purchases'} value={`${(totalPurchases / 1000).toFixed(1)}k`} />
        <StatCard icon="⭐" label={lang === 'ar' ? 'متوسط الخصم' : 'Avg Discount'} value={`${avgDiscount}%`} />
        <StatCard icon="🏆" label={lang === 'ar' ? 'أعلى نقاط' : 'Top Points'} value={Math.max(...MOCK_CUSTOMERS.map(c => c.points))} />
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('phone')}</th>
                <th>{t('email')}</th>
                <th>{t('points')}</th>
                <th>{t('loyalty_discount')}</th>
                <th>{lang === 'ar' ? 'إجمالي المشتريات' : 'Total Purchases'}</th>
                <th>{lang === 'ar' ? 'تاريخ التسجيل' : 'Joined'}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td className="mono" style={{ fontSize: '0.82rem' }}>{c.phone}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.email ?? '—'}</td>
                  <td>
                    <span style={{ color: 'var(--warning)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                      ⭐ {c.points}
                    </span>
                  </td>
                  <td>
                    <Badge variant={c.discount >= 10 ? 'success' : c.discount >= 5 ? 'info' : 'muted'}>
                      {c.discount}%
                    </Badge>
                  </td>
                  <td className="mono" style={{ color: 'var(--success)' }}>
                    {c.totalPurchases.toLocaleString()}
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.joinedAt}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="ghost" size="sm">✏️</Btn>
                      <Btn variant="outline" size="sm">{lang === 'ar' ? 'سجل' : 'History'}</Btn>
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
