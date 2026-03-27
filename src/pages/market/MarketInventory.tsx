import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Card, Badge, Btn, StatCard } from '@/components/ui'
import { MOCK_PRODUCTS } from '@/data/mockData'

export function MarketInventory() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'price'>('name')

  const filtered = MOCK_PRODUCTS
    .filter(p => p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search))
    .sort((a, b) => {
      if (sortBy === 'stock') return a.stock - b.stock
      if (sortBy === 'price') return b.price - a.price
      return a.nameAr.localeCompare(b.nameAr)
    })

  const totalValue = MOCK_PRODUCTS.reduce((s, p) => s + p.price * p.stock, 0)
  const lowStock = MOCK_PRODUCTS.filter(p => p.stock < 30).length
  const outOfStock = MOCK_PRODUCTS.filter(p => p.stock === 0).length

  return (
    <div>
      <SectionHeader title={lang === 'ar' ? 'إدارة المخزون' : 'Inventory Management'}>
        <SearchBar value={search} onChange={setSearch} />
        <select className="input" style={{ width: 'auto' }} value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}>
          <option value="name">{lang === 'ar' ? 'ترتيب: الاسم' : 'Sort: Name'}</option>
          <option value="stock">{lang === 'ar' ? 'ترتيب: المخزون' : 'Sort: Stock'}</option>
          <option value="price">{lang === 'ar' ? 'ترتيب: السعر' : 'Sort: Price'}</option>
        </select>
      </SectionHeader>

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="📦" label={lang === 'ar' ? 'إجمالي المنتجات' : 'Total Products'} value={MOCK_PRODUCTS.length} />
        <StatCard icon="💰" label={lang === 'ar' ? 'قيمة المخزون' : 'Stock Value'} value={`${(totalValue / 1000).toFixed(1)}k`} />
        <StatCard icon="⚠️" label={lang === 'ar' ? 'مخزون منخفض' : 'Low Stock'} value={lowStock} />
        <StatCard icon="🚫" label={lang === 'ar' ? 'نفد المخزون' : 'Out of Stock'} value={outOfStock} />
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('barcode')}</th>
                <th>{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                <th>{t('category')}</th>
                <th>{t('stock')}</th>
                <th>{t('price')}</th>
                <th>{lang === 'ar' ? 'التكلفة' : 'Cost'}</th>
                <th>{lang === 'ar' ? 'هامش الربح' : 'Margin'}</th>
                <th>{lang === 'ar' ? 'انتهاء الصلاحية' : 'Expiry'}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const margin = ((p.price - p.cost) / p.price * 100).toFixed(0)
                const stockStatus = p.stock === 0 ? 'danger' : p.stock < 30 ? 'warning' : 'success'
                return (
                  <tr key={p.id}>
                    <td className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{p.barcode}</td>
                    <td style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</td>
                    <td><Badge variant="muted">{p.category}</Badge></td>
                    <td>
                      <span className={`badge badge-${stockStatus}`}>
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="mono" style={{ color: 'var(--accent)' }}>{p.price.toFixed(2)}</td>
                    <td className="mono" style={{ color: 'var(--muted)' }}>{p.cost.toFixed(2)}</td>
                    <td>
                      <span className="mono" style={{ color: Number(margin) > 30 ? 'var(--success)' : 'var(--warning)' }}>
                        {margin}%
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {p.expiryDate ?? '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn variant="ghost" size="sm">✏️</Btn>
                        <Btn variant="outline" size="sm">{lang === 'ar' ? 'تعبئة' : 'Restock'}</Btn>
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
