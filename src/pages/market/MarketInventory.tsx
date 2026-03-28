import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Card, Badge, Btn, StatCard, Modal, Skeleton, SkeletonTable } from '@/components/ui'
import { MOCK_PRODUCTS } from '@/data/mockData'
import type { Product } from '@/types'

type AdjustMode = 'add' | 'damage' | 'count'

const ADJUST_MODES: { id: AdjustMode; icon: string; label: { ar: string; en: string } }[] = [
  { id: 'add',    icon: '📦', label: { ar: 'إضافة مخزون',  en: 'Add Stock'    } },
  { id: 'damage', icon: '⚠️', label: { ar: 'تلف / فقدان',  en: 'Damage/Loss'  } },
  { id: 'count',  icon: '🔢', label: { ar: 'جرد فعلي',     en: 'Physical Count'} },
]

export function MarketInventory() {
  const { lang, addToast } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'price'>('name')
  const [products, setProducts] = useState(MOCK_PRODUCTS)
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null)
  const [adjustMode, setAdjustMode] = useState<AdjustMode>('add')
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  function handleAdjust() {
    if (!adjustTarget || !adjustQty) return
    const qty = parseInt(adjustQty)
    if (isNaN(qty) || qty <= 0) return
    setProducts(prev => prev.map(p => {
      if (p.id !== adjustTarget.id) return p
      if (adjustMode === 'add')    return { ...p, stock: p.stock + qty }
      if (adjustMode === 'damage') return { ...p, stock: Math.max(0, p.stock - qty) }
      return { ...p, stock: qty } // count = set actual
    }))
    const msgAr = adjustMode === 'add' ? `تم إضافة ${qty} للمخزون` : adjustMode === 'damage' ? `تم تسجيل تلف ${qty} وحدة` : `تم تحديث الجرد إلى ${qty}`
    const msgEn = adjustMode === 'add' ? `Added ${qty} to stock` : adjustMode === 'damage' ? `Recorded ${qty} damaged` : `Stock count set to ${qty}`
    addToast(adjustMode === 'damage' ? 'warning' : 'success', lang === 'ar' ? msgAr : msgEn)
    setAdjustTarget(null)
    setAdjustQty('')
    setAdjustReason('')
  }

  const filtered = products
    .filter(p => p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search))
    .sort((a, b) => {
      if (sortBy === 'stock') return a.stock - b.stock
      if (sortBy === 'price') return b.price - a.price
      return a.nameAr.localeCompare(b.nameAr)
    })

  const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0)
  const lowStock = products.filter(p => p.stock < 30).length
  const outOfStock = products.filter(p => p.stock === 0).length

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
                        <Btn variant="outline" size="sm" onClick={() => { setAdjustTarget(p); setAdjustMode('add'); setAdjustQty(''); setAdjustReason('') }}>
                          {lang === 'ar' ? 'تعديل' : 'Adjust'}
                        </Btn>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Inventory Adjustment Modal */}
      <Modal
        open={!!adjustTarget}
        onClose={() => setAdjustTarget(null)}
        title={lang === 'ar' ? `تعديل المخزون — ${adjustTarget?.nameAr}` : `Adjust Stock — ${adjustTarget?.name}`}
        footer={<>
          <Btn variant="secondary" onClick={() => setAdjustTarget(null)}>{t('cancel')}</Btn>
          <Btn variant={adjustMode === 'damage' ? 'danger' : 'success'} onClick={handleAdjust} disabled={!adjustQty}>
            {lang === 'ar' ? 'تأكيد التعديل' : 'Confirm'}
          </Btn>
        </>}
      >
        {adjustTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Current stock info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--muted)' }}>{lang === 'ar' ? 'المخزون الحالي' : 'Current Stock'}</span>
              <span className="mono" style={{ fontWeight: 700 }}>{adjustTarget.stock} {adjustTarget.unit}</span>
            </div>

            {/* Mode tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              {ADJUST_MODES.map(m => (
                <button key={m.id} onClick={() => setAdjustMode(m.id)}
                  style={{
                    padding: '8px 6px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.78rem', fontWeight: 600, textAlign: 'center',
                    border: `1px solid ${adjustMode === m.id ? (m.id === 'damage' ? 'var(--danger)' : 'var(--accent)') : 'var(--border)'}`,
                    background: adjustMode === m.id ? (m.id === 'damage' ? 'rgba(248,81,73,0.12)' : 'var(--accent-bg)') : 'var(--s3)',
                    color: adjustMode === m.id ? (m.id === 'damage' ? 'var(--danger)' : 'var(--accent)') : 'var(--muted)',
                  }}>
                  {m.icon}<br />{lang === 'ar' ? m.label.ar : m.label.en}
                </button>
              ))}
            </div>

            {/* Quantity input */}
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {adjustMode === 'count'
                ? (lang === 'ar' ? 'الكمية الفعلية المعدودة' : 'Actual counted quantity')
                : adjustMode === 'add'
                ? (lang === 'ar' ? 'الكمية المضافة' : 'Quantity to add')
                : (lang === 'ar' ? 'الكمية التالفة / المفقودة' : 'Damaged / lost quantity')}
              <input className="input mono" type="number" min="1" style={{ marginTop: 6, fontSize: '1.1rem', fontWeight: 700 }}
                placeholder="0" value={adjustQty} onChange={e => setAdjustQty(e.target.value)} autoFocus />
            </label>

            {/* Preview */}
            {adjustQty && !isNaN(parseInt(adjustQty)) && (
              <div style={{ padding: 10, background: 'var(--accent-bg)', borderRadius: 'var(--r-sm)', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--muted)' }}>{lang === 'ar' ? 'المخزون بعد التعديل' : 'Stock after adjustment'}</span>
                <span className="mono" style={{ fontWeight: 800, color: 'var(--accent)' }}>
                  {adjustMode === 'add'    ? adjustTarget.stock + parseInt(adjustQty)
                   : adjustMode === 'damage' ? Math.max(0, adjustTarget.stock - parseInt(adjustQty))
                   : parseInt(adjustQty)} {adjustTarget.unit}
                </span>
              </div>
            )}

            {/* Reason */}
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {lang === 'ar' ? 'السبب (اختياري)' : 'Reason (optional)'}
              <input className="input" style={{ marginTop: 6 }}
                placeholder={lang === 'ar' ? 'مثال: توريد جديد / كسر / جرد دوري...' : 'e.g. New shipment / breakage / cycle count...'}
                value={adjustReason} onChange={e => setAdjustReason(e.target.value)} />
            </label>
          </div>
        )}
      </Modal>
    </div>
  )
}
