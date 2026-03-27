import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Badge, Btn, Card, Avatar } from '@/components/ui'
import { MOCK_USERS } from '@/data/mockData'

const ROLE_LABELS: Record<string, { ar: string; en: string }> = {
  super_admin:     { ar: 'مدير عام',     en: 'Super Admin' },
  support:         { ar: 'دعم فني',      en: 'Support' },
  finance:         { ar: 'محاسب',        en: 'Finance' },
  market_owner:    { ar: 'مالك',         en: 'Owner' },
  market_manager:  { ar: 'مدير فرع',     en: 'Manager' },
  cashier:         { ar: 'كاشير',        en: 'Cashier' },
  rest_owner:      { ar: 'مالك مطعم',    en: 'Rest. Owner' },
  waiter:          { ar: 'نادل',         en: 'Waiter' },
  chef:            { ar: 'طباخ',         en: 'Chef' },
  driver:          { ar: 'سائق',         en: 'Driver' },
}

const PORTAL_COLORS: Record<string, string> = {
  admin: 'var(--admin-primary)',
  market: 'var(--market-primary)',
  restaurant: 'var(--rest-primary)',
}

export function AdminUsers() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [filterPortal, setFilterPortal] = useState('all')

  const filtered = MOCK_USERS.filter(u => {
    const matchSearch = u.name.includes(search) || u.email.includes(search)
    const matchPortal = filterPortal === 'all' || u.portal === filterPortal
    return matchSearch && matchPortal
  })

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة المستخدمين' : 'User Management'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'مستخدم جديد' : 'New User'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
        <select
          className="input"
          style={{ width: 'auto' }}
          value={filterPortal}
          onChange={e => setFilterPortal(e.target.value)}
        >
          <option value="all">{t('all')}</option>
          <option value="admin">{t('portal_admin')}</option>
          <option value="market">{t('portal_market')}</option>
          <option value="restaurant">{t('portal_restaurant')}</option>
        </select>
      </SectionHeader>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {['admin', 'market', 'restaurant'].map(portal => (
          <div
            key={portal}
            style={{
              padding: '8px 16px',
              background: 'var(--s2)',
              border: `1px solid ${PORTAL_COLORS[portal]}`,
              borderRadius: 'var(--r-md)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span style={{ color: PORTAL_COLORS[portal], fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
              {MOCK_USERS.filter(u => u.portal === portal).length}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {lang === 'ar'
                ? portal === 'admin' ? 'إداريون' : portal === 'market' ? 'سوبر ماركت' : 'مطعم'
                : portal.charAt(0).toUpperCase() + portal.slice(1)}
            </span>
          </div>
        ))}
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('email')}</th>
                <th>{lang === 'ar' ? 'الدور' : 'Role'}</th>
                <th>{lang === 'ar' ? 'البوابة' : 'Portal'}</th>
                <th>{lang === 'ar' ? 'الشركة' : 'Company'}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar name={u.name} size={30} />
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{u.email}</td>
                  <td>
                    <Badge variant="primary">
                      {lang === 'ar' ? ROLE_LABELS[u.role]?.ar : ROLE_LABELS[u.role]?.en}
                    </Badge>
                  </td>
                  <td>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: `${PORTAL_COLORS[u.portal]}20`,
                      color: PORTAL_COLORS[u.portal],
                      fontSize: '0.72rem',
                      fontWeight: 600,
                    }}>
                      {u.portal}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{u.company}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="ghost" size="sm">✏️</Btn>
                      <Btn variant="danger" size="sm">🗑️</Btn>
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
