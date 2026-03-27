import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Card, Btn, Badge } from '@/components/ui'
import { MOCK_SUPPLIERS } from '@/data/mockData'

export function MarketSuppliers() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')

  const filtered = MOCK_SUPPLIERS.filter(s =>
    s.name.includes(search) || s.category.includes(search)
  )

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة الموردين' : 'Supplier Management'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'مورد جديد' : 'New Supplier'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
      </SectionHeader>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                <th>{t('phone')}</th>
                <th>{t('email')}</th>
                <th>{lang === 'ar' ? 'الرصيد' : 'Balance'}</th>
                <th>{lang === 'ar' ? 'آخر طلب' : 'Last Order'}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td><Badge variant="info">{s.category}</Badge></td>
                  <td className="mono" style={{ fontSize: '0.82rem' }}>{s.phone}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{s.email ?? '—'}</td>
                  <td>
                    <span className="mono" style={{
                      color: s.balance < 0 ? 'var(--danger)' : s.balance > 0 ? 'var(--success)' : 'var(--muted)',
                      fontWeight: 700,
                    }}>
                      {s.balance > 0 ? '+' : ''}{s.balance.toLocaleString()}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{s.lastOrder}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="outline" size="sm">{lang === 'ar' ? 'طلب' : 'Order'}</Btn>
                      <Btn variant="ghost" size="sm">✏️</Btn>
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
