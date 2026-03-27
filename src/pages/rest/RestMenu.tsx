import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Btn, Card, Badge, SearchBar } from '@/components/ui'
import { MOCK_MENU_ITEMS } from '@/data/mockData'

const CATEGORIES = ['all', 'main', 'appetizer', 'salad', 'side', 'drink', 'dessert']
const CAT_LABELS: Record<string, { ar: string; en: string; icon: string }> = {
  all:       { ar: 'الكل',      en: 'All',        icon: '📋' },
  main:      { ar: 'رئيسية',   en: 'Main',       icon: '🍽️' },
  appetizer: { ar: 'مقبلات',   en: 'Appetizers', icon: '🥗' },
  salad:     { ar: 'سلطات',    en: 'Salads',     icon: '🥬' },
  side:      { ar: 'مرافقات',  en: 'Sides',      icon: '🍟' },
  drink:     { ar: 'مشروبات',  en: 'Drinks',     icon: '🥤' },
  dessert:   { ar: 'حلويات',   en: 'Desserts',   icon: '🍰' },
}

export function RestMenu() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = MOCK_MENU_ITEMS.filter(m => {
    const matchCat = category === 'all' || m.category === category
    const matchSearch = m.nameAr.includes(search) || m.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div>
      <SectionHeader
        title={`📋 ${t('menu')}`}
        action={<Btn size="sm">+ {lang === 'ar' ? 'صنف جديد' : 'New Item'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
      </SectionHeader>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`chip ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {CAT_LABELS[cat].icon} {lang === 'ar' ? CAT_LABELS[cat].ar : CAT_LABELS[cat].en}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
        {filtered.map(m => (
          <Card key={m.id} style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ fontSize: '1.5rem' }}>{CAT_LABELS[m.category]?.icon ?? '🍽️'}</div>
              <Badge variant={m.available ? 'success' : 'danger'}>
                {m.available ? (lang === 'ar' ? 'متاح' : 'Available') : (lang === 'ar' ? 'غير متاح' : 'Unavailable')}
              </Badge>
            </div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{lang === 'ar' ? m.nameAr : m.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 10 }}>
              <span className="badge badge-muted">{m.category}</span>
              <span style={{ marginInlineStart: 8 }}>⏱ {m.preparationTime} {lang === 'ar' ? 'دقيقة' : 'min'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="mono" style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.05rem' }}>
                {m.price} SAR
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Btn variant="ghost" size="sm" style={{ flex: 1 }}>✏️</Btn>
              <Btn variant={m.available ? 'danger' : 'success'} size="sm" style={{ flex: 1 }}>
                {m.available ? (lang === 'ar' ? '🚫 إيقاف' : '🚫 Disable') : (lang === 'ar' ? '✅ تفعيل' : '✅ Enable')}
              </Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
