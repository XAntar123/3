import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Btn, Card, Chip, Modal, Input } from '@/components/ui'
import { MOCK_PRODUCTS } from '@/data/mockData'

const CATEGORIES = ['all', 'dairy', 'bakery', 'meat', 'vegetables', 'fruits', 'beverages', 'snacks', 'cleaning', 'personal_care', 'frozen']

export function MarketProducts() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [showModal, setShowModal] = useState(false)

  const filtered = MOCK_PRODUCTS.filter(p => {
    const matchSearch = p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'all' || p.category === category
    return matchSearch && matchCat
  })

  const CAT_EMOJIS: Record<string, string> = {
    dairy: '🥛', bakery: '🍞', meat: '🥩', vegetables: '🥦', fruits: '🍎',
    beverages: '🥤', snacks: '🍿', cleaning: '🧹', personal_care: '💄', frozen: '🧊',
  }

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة المنتجات' : 'Product Management'}
        action={<Btn size="sm" onClick={() => setShowModal(true)}>+ {lang === 'ar' ? 'منتج جديد' : 'New Product'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
      </SectionHeader>

      <div className="chips-row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {CATEGORIES.map(cat => (
          <Chip
            key={cat}
            label={`${cat === 'all' ? '📦' : CAT_EMOJIS[cat] ?? ''} ${cat === 'all' ? t('all') : cat}`}
            active={category === cat}
            onClick={() => setCategory(cat)}
          />
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        {filtered.map(p => (
          <Card key={p.id} style={{ padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: '2rem', marginBottom: 8 }}>
              {CAT_EMOJIS[p.category] ?? '🛒'}
            </div>
            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: '0.9rem' }}>
              {lang === 'ar' ? p.nameAr : p.name}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 8 }}>
              {p.barcode}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                {p.price.toFixed(2)} SAR
              </span>
              <span style={{
                padding: '2px 8px',
                borderRadius: 99,
                background: p.stock < 30 ? 'rgba(248,81,73,0.15)' : 'rgba(63,185,80,0.15)',
                color: p.stock < 30 ? 'var(--danger)' : 'var(--success)',
                fontSize: '0.72rem',
                fontWeight: 600,
              }}>
                {p.stock} {p.unit}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Btn variant="ghost" size="sm" style={{ flex: 1 }}>✏️</Btn>
              <Btn variant="danger" size="sm">🗑️</Btn>
            </div>
          </Card>
        ))}
      </div>

      {/* Add Product Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={lang === 'ar' ? 'إضافة منتج جديد' : 'Add New Product'}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>{t('cancel')}</Btn>
            <Btn variant="primary" onClick={() => setShowModal(false)}>{t('save')}</Btn>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-row">
            <Input label={lang === 'ar' ? 'الاسم بالعربية' : 'Arabic Name'} placeholder="اسم المنتج" />
            <Input label={lang === 'ar' ? 'الاسم بالإنجليزية' : 'English Name'} placeholder="Product name" />
          </div>
          <Input label={t('barcode')} placeholder="6281234567890" />
          <div className="form-row">
            <Input label={t('price')} type="number" placeholder="0.00" />
            <Input label={lang === 'ar' ? 'التكلفة' : 'Cost'} type="number" placeholder="0.00" />
          </div>
          <div className="form-row">
            <Input label={t('stock')} type="number" placeholder="0" />
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">{t('category')}</label>
              <select className="input">
                {CATEGORIES.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
