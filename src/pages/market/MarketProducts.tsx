import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { SectionHeader, SearchBar, Btn, Card, Chip } from '@/components/ui'
import { MOCK_PRODUCTS } from '@/data/mockData'
import type { Product, ProductCategory, WeightUnit } from '@/types'

const COMPANY_ID = 'c1'

const CATEGORIES = ['all', 'dairy', 'bakery', 'meat', 'vegetables', 'fruits', 'beverages', 'snacks', 'cleaning', 'personal_care', 'frozen', 'electronics']

const CAT_LABELS: Record<string, { ar: string; en: string }> = {
  all:          { ar: 'الكل',          en: 'All' },
  dairy:        { ar: 'ألبان',         en: 'Dairy' },
  bakery:       { ar: 'مخبوزات',       en: 'Bakery' },
  meat:         { ar: 'لحوم',          en: 'Meat' },
  vegetables:   { ar: 'خضروات',        en: 'Vegetables' },
  fruits:       { ar: 'فواكه',         en: 'Fruits' },
  beverages:    { ar: 'مشروبات',       en: 'Beverages' },
  snacks:       { ar: 'سناكات',        en: 'Snacks' },
  cleaning:     { ar: 'تنظيف',         en: 'Cleaning' },
  personal_care:{ ar: 'عناية شخصية',  en: 'Personal Care' },
  frozen:       { ar: 'مجمدات',        en: 'Frozen' },
  electronics:  { ar: 'إلكترونيات',   en: 'Electronics' },
}

const CAT_EMOJIS: Record<string, string> = {
  dairy: '🥛', bakery: '🍞', meat: '🥩', vegetables: '🥦', fruits: '🍎',
  beverages: '🥤', snacks: '🍿', cleaning: '🧹', personal_care: '💄',
  frozen: '🧊', electronics: '📱',
}

const WEIGHT_UNIT_LABELS: Record<WeightUnit, string> = { kg: 'كيلوغرام (kg)', g: 'جرام (g)', lb: 'رطل (lb)' }

interface ProductForm {
  nameAr: string; name: string; barcode: string; category: ProductCategory
  price: string; cost: string; stock: string; unit: string
  supplier: string; expiryDate: string
  // Weight
  soldByWeight: boolean; weightUnit: WeightUnit; pricePerKg: string; scalePlu: string
  // Electronic
  isElectronic: boolean; requiresImei: boolean
  // Currency & Tax
  currencyId: string
  taxIds: string[]
}

const EMPTY_FORM: ProductForm = {
  nameAr: '', name: '', barcode: '', category: 'dairy',
  price: '', cost: '', stock: '', unit: 'قطعة',
  supplier: '', expiryDate: '',
  soldByWeight: false, weightUnit: 'kg', pricePerKg: '', scalePlu: '',
  isElectronic: false, requiresImei: false,
  currencyId: '', taxIds: [],
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
      <button type="button" onClick={() => onChange(!on)}
        style={{ width: 42, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', position: 'relative',
          background: on ? 'var(--accent)' : 'var(--s4)', transition: 'background .25s', flexShrink: 0 }}>
        <span style={{ position: 'absolute', top: 3, width: 18, height: 18, borderRadius: '50%', background: '#fff',
          transition: 'inset-inline-start .25s', insetInlineStart: on ? 'calc(100% - 21px)' : '3px' }} />
      </button>
      <span style={{ fontWeight: 600, fontSize: '0.87rem' }}>{label}</span>
    </label>
  )
}

export function MarketProducts() {
  const { lang, companySettings } = useAppStore()
  const ar = lang === 'ar'
  const cs = companySettings[COMPANY_ID]
  const [products, setProducts] = useState(MOCK_PRODUCTS)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [modal, setModal] = useState<'add' | 'edit' | null>(null)
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filtered = products.filter(p => {
    const matchSearch = p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)
    const matchCat = category === 'all' || p.category === category
    return matchSearch && matchCat
  })

  function openAdd() {
    setForm(EMPTY_FORM)
    setEditId(null)
    setModal('add')
  }

  function openEdit(p: Product) {
    setForm({
      nameAr: p.nameAr, name: p.name, barcode: p.barcode,
      category: p.category, price: String(p.price), cost: String(p.cost),
      stock: String(p.stock), unit: p.unit, supplier: p.supplier ?? '', expiryDate: p.expiryDate ?? '',
      soldByWeight: p.soldByWeight ?? false, weightUnit: p.weightUnit ?? 'kg',
      pricePerKg: p.pricePerKg ? String(p.pricePerKg) : '', scalePlu: p.scalePlu ?? '',
      isElectronic: p.isElectronic ?? false, requiresImei: p.requiresImei ?? false,
      currencyId: p.currencyId ?? '', taxIds: p.taxIds ?? [],
    })
    setEditId(p.id)
    setModal('edit')
  }

  function handleSave() {
    if (!form.nameAr || !form.barcode || !form.price) return
    const product: Product = {
      id: editId ?? `p${Date.now()}`,
      nameAr: form.nameAr, name: form.name || form.nameAr,
      barcode: form.barcode, category: form.category,
      price: parseFloat(form.price) || 0,
      cost: parseFloat(form.cost) || 0,
      stock: parseInt(form.stock) || 0,
      unit: form.unit || 'قطعة',
      supplier: form.supplier || undefined,
      expiryDate: form.expiryDate || undefined,
      soldByWeight: form.soldByWeight,
      weightUnit: form.soldByWeight ? form.weightUnit : undefined,
      pricePerKg: form.soldByWeight && form.pricePerKg ? parseFloat(form.pricePerKg) : undefined,
      scalePlu: form.soldByWeight && form.scalePlu ? form.scalePlu : undefined,
      isElectronic: form.isElectronic,
      requiresImei: form.isElectronic ? form.requiresImei : undefined,
      currencyId: form.currencyId || undefined,
      taxIds: form.taxIds.length > 0 ? form.taxIds : undefined,
    }
    if (editId) {
      setProducts(ps => ps.map(p => p.id === editId ? product : p))
    } else {
      setProducts(ps => [product, ...ps])
    }
    setModal(null)
  }

  function handleDelete(id: string) {
    setProducts(ps => ps.filter(p => p.id !== id))
    setDeleteId(null)
  }

  const f = form
  const set = (patch: Partial<ProductForm>) => setForm(prev => ({ ...prev, ...patch }))

  return (
    <div>
      <SectionHeader
        title={ar ? '🏷️ إدارة المنتجات' : '🏷️ Product Management'}
        action={<Btn size="sm" onClick={openAdd}>+ {ar ? 'منتج جديد' : 'New Product'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
      </SectionHeader>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {CATEGORIES.map(cat => (
          <Chip key={cat}
            label={`${CAT_EMOJIS[cat] ?? '📦'} ${ar ? CAT_LABELS[cat].ar : CAT_LABELS[cat].en}`}
            active={category === cat}
            onClick={() => setCategory(cat)}
          />
        ))}
      </div>

      {/* Products grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        {filtered.map(p => (
          <Card key={p.id} style={{ padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: '2rem', marginBottom: 8 }}>{CAT_EMOJIS[p.category] ?? '🛒'}</div>
            <div style={{ fontWeight: 700, marginBottom: 2, fontSize: '0.9rem' }}>{ar ? p.nameAr : p.name}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 6, fontFamily: 'monospace' }}>{p.barcode}</div>

            {/* Tags */}
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
              {p.soldByWeight && (
                <span style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 99, background: 'var(--info)20', color: 'var(--info)', fontWeight: 700 }}>
                  ⚖️ {ar ? 'وزن' : 'Weight'}
                </span>
              )}
              {p.isElectronic && (
                <span style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 99, background: 'var(--accent)20', color: 'var(--accent)', fontWeight: 700 }}>
                  📱 IMEI
                </span>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 700 }}>
                {(() => {
                  const cur = p.currencyId ? companySettings[COMPANY_ID]?.currencies.find(c => c.id === p.currencyId) : null
                  const sym = cur ? cur.symbol : 'SAR'
                  return p.soldByWeight
                    ? `${(p.pricePerKg ?? p.price).toFixed(2)} ${sym}/${p.weightUnit ?? 'kg'}`
                    : `${p.price.toFixed(2)} ${sym}`
                })()}
              </span>
              <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.7rem', fontWeight: 600,
                background: p.stock < 30 ? 'rgba(248,81,73,.15)' : 'rgba(63,185,80,.15)',
                color: p.stock < 30 ? 'var(--danger)' : 'var(--success)' }}>
                {p.soldByWeight ? `${p.stock} ${p.weightUnit ?? 'kg'}` : `${p.stock} ${p.unit}`}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Btn variant="ghost" size="sm" style={{ flex: 1 }} onClick={() => openEdit(p)}>✏️</Btn>
              <Btn variant="danger" size="sm" onClick={() => setDeleteId(p.id)}>🗑️</Btn>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 620, width: '95%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal === 'add' ? (ar ? '➕ منتج جديد' : '➕ New Product') : (ar ? '✏️ تعديل المنتج' : '✏️ Edit Product')}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* ─ Basic info ─ */}
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--accent)', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                📋 {ar ? 'المعلومات الأساسية' : 'Basic Info'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'الاسم بالعربية' : 'Arabic Name'} *</label>
                  <input className="form-input" value={f.nameAr} onChange={e => set({ nameAr: e.target.value })} placeholder="اسم المنتج" />
                </div>
                <div>
                  <label className="form-label">{ar ? 'الاسم بالإنجليزية' : 'English Name'}</label>
                  <input className="form-input" value={f.name} onChange={e => set({ name: e.target.value })} placeholder="Product name" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'الباركود' : 'Barcode'} *</label>
                  <input className="form-input" value={f.barcode} onChange={e => set({ barcode: e.target.value })} placeholder="6281234567890" style={{ fontFamily: 'monospace' }} />
                </div>
                <div>
                  <label className="form-label">{ar ? 'الفئة' : 'Category'}</label>
                  <select className="form-input" value={f.category} onChange={e => set({ category: e.target.value as ProductCategory })}>
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{CAT_EMOJIS[cat]} {ar ? CAT_LABELS[cat].ar : CAT_LABELS[cat].en}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'السعر' : 'Price'} *</label>
                  <input className="form-input" type="number" min="0" step="0.01" value={f.price} onChange={e => set({ price: e.target.value })} placeholder="0.00" />
                </div>
                <div>
                  <label className="form-label">{ar ? 'التكلفة' : 'Cost'}</label>
                  <input className="form-input" type="number" min="0" step="0.01" value={f.cost} onChange={e => set({ cost: e.target.value })} placeholder="0.00" />
                </div>
                <div>
                  <label className="form-label">{ar ? 'المخزون' : 'Stock'}</label>
                  <input className="form-input" type="number" min="0" value={f.stock} onChange={e => set({ stock: e.target.value })} placeholder="0" />
                </div>
                <div>
                  <label className="form-label">{ar ? 'وحدة القياس' : 'Unit'}</label>
                  <input className="form-input" value={f.unit} onChange={e => set({ unit: e.target.value })} placeholder={ar ? 'قطعة' : 'piece'} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'المورد' : 'Supplier'}</label>
                  <input className="form-input" value={f.supplier} onChange={e => set({ supplier: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">{ar ? 'تاريخ الانتهاء' : 'Expiry Date'}</label>
                  <input className="form-input" type="date" value={f.expiryDate} onChange={e => set({ expiryDate: e.target.value })} />
                </div>
              </div>

              {/* ─ Weight section ─ */}
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--info)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginTop: 4 }}>
                ⚖️ {ar ? 'إعدادات البيع بالوزن' : 'Sold by Weight Settings'}
              </div>
              <Toggle on={f.soldByWeight} onChange={v => set({ soldByWeight: v })}
                label={ar ? 'هذا المنتج يُباع بالوزن (يقرأ الميزان باركوده تلقائياً)' : 'This product is sold by weight (scale barcode auto-parsed)'} />

              {f.soldByWeight && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, background: 'var(--s2)', padding: 14, borderRadius: 'var(--r-sm)' }}>
                  <div>
                    <label className="form-label">{ar ? 'وحدة الوزن' : 'Weight Unit'}</label>
                    <select className="form-input" value={f.weightUnit} onChange={e => set({ weightUnit: e.target.value as WeightUnit })}>
                      {(Object.entries(WEIGHT_UNIT_LABELS) as [WeightUnit, string][]).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">{ar ? `سعر الـ ${f.weightUnit}` : `Price per ${f.weightUnit}`}</label>
                    <input className="form-input" type="number" min="0" step="0.01" value={f.pricePerKg}
                      onChange={e => set({ pricePerKg: e.target.value })} placeholder="0.00" />
                  </div>
                  <div>
                    <label className="form-label">
                      {ar ? 'رقم PLU للميزان' : 'Scale PLU Code'}
                      <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '0.72rem' }}> ({ar ? '5 أرقام' : '5 digits'})</span>
                    </label>
                    <input className="form-input" value={f.scalePlu} maxLength={5}
                      onChange={e => set({ scalePlu: e.target.value.replace(/\D/g, '').slice(0, 5) })}
                      placeholder="00001" style={{ fontFamily: 'monospace', letterSpacing: 3 }} />
                  </div>
                  <div style={{ gridColumn: '1/-1', fontSize: '0.75rem', color: 'var(--muted)', background: 'var(--s3)', padding: '8px 12px', borderRadius: 'var(--r-sm)' }}>
                    💡 {ar
                      ? `مثال: إذا كان PLU = 00001 فالباركود من الميزان سيبدو هكذا: 2 00001 WWWWW C حيث WWWWW هو الوزن بالجرام`
                      : `Example: PLU=00001 → scale prints barcode: 2 00001 WWWWW C where WWWWW = weight in grams`}
                  </div>
                </div>
              )}

              {/* ─ Electronics / IMEI section ─ */}
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--accent)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginTop: 4 }}>
                📱 {ar ? 'إعدادات المنتجات الإلكترونية' : 'Electronics / IMEI Settings'}
              </div>
              <Toggle on={f.isElectronic} onChange={v => set({ isElectronic: v, requiresImei: v ? f.requiresImei : false })}
                label={ar ? 'منتج إلكتروني (جهاز، هاتف، لابتوب...)' : 'Electronic product (device, phone, laptop...)'} />

              {f.isElectronic && (
                <div style={{ background: 'var(--s2)', padding: 14, borderRadius: 'var(--r-sm)' }}>
                  <Toggle on={f.requiresImei} onChange={v => set({ requiresImei: v })}
                    label={ar ? 'طلب رقم IMEI عند كل عملية بيع (للضمان)' : 'Require IMEI at point of sale (for warranty)'} />
                  {f.requiresImei && (
                    <div style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--muted)', background: 'var(--s3)', padding: '8px 12px', borderRadius: 'var(--r-sm)' }}>
                      💡 {ar
                        ? 'عند بيع هذا المنتج في نقطة البيع ستظهر نافذة لإدخال رقم IMEI الذي يُسجَّل في الفاتورة لأغراض الضمان'
                        : 'When selling this product at POS, a dialog will appear to enter the IMEI number, which is recorded in the invoice for warranty purposes'}
                    </div>
                  )}
                </div>
              )}

              {/* ─ Currency & Tax ─ */}
              {cs && (
                <>
                  <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--warning)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginTop: 4 }}>
                    💱 {ar ? 'العملة والضريبة' : 'Currency & Tax'}
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="form-label">
                      {ar ? 'عملة المنتج' : 'Product Currency'}
                      <span style={{ color: 'var(--muted)', fontWeight: 400, marginInlineStart: 6, fontSize: '0.72rem' }}>
                        ({ar ? 'افتراضي: عملة الشركة الأساسية' : 'default: company base currency'})
                      </span>
                    </label>
                    <select className="form-input" value={f.currencyId} onChange={e => set({ currencyId: e.target.value })}>
                      <option value="">{ar ? '— عملة الشركة الأساسية —' : '— Company base currency —'}</option>
                      {cs.currencies.filter(c => !c.isBase).map(c => (
                        <option key={c.id} value={c.id}>
                          {c.symbol} {ar ? c.nameAr : c.nameEn} ({c.code}) — 1 {c.code} = {c.rateToBase} {cs.currencies.find(x => x.isBase)?.code ?? 'SAR'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Tax override */}
                  {cs.taxes.length > 0 && (
                    <div>
                      <label className="form-label">
                        {ar ? 'الضرائب المطبقة على هذا المنتج' : 'Taxes applied to this product'}
                        <span style={{ color: 'var(--muted)', fontWeight: 400, marginInlineStart: 6, fontSize: '0.72rem' }}>
                          ({ar ? 'اتركها فارغة لتطبيق الضرائب العامة' : 'leave empty to use company-wide taxes'})
                        </span>
                      </label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {cs.taxes.map(tax => {
                          const checked = f.taxIds.includes(tax.id)
                          return (
                            <label key={tax.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                              borderRadius: 'var(--r-sm)', cursor: 'pointer',
                              background: checked ? 'var(--warning)12' : 'var(--s2)',
                              border: `1px solid ${checked ? 'var(--warning)50' : 'var(--border)'}` }}>
                              <input type="checkbox" checked={checked}
                                onChange={() => set({ taxIds: checked ? f.taxIds.filter(id => id !== tax.id) : [...f.taxIds, tax.id] })}
                                style={{ accentColor: 'var(--warning)', width: 15, height: 15 }} />
                              <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: checked ? 700 : 400 }}>
                                {ar ? tax.nameAr : tax.nameEn}
                              </span>
                              <span style={{ fontSize: '0.78rem', fontFamily: 'monospace', color: 'var(--warning)', fontWeight: 700 }}>
                                {tax.rate}%
                              </span>
                              {!tax.enabled && (
                                <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>({ar ? 'معطّلة' : 'disabled'})</span>
                              )}
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

            </div>

            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setModal(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn onClick={handleSave} disabled={!f.nameAr || !f.barcode || !f.price}>
                {ar ? 'حفظ المنتج' : 'Save Product'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑️ {ar ? 'حذف المنتج' : 'Delete Product'}</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--muted)' }}>{ar ? 'هل أنت متأكد من حذف هذا المنتج؟' : 'Are you sure you want to delete this product?'}</p>
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setDeleteId(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn variant="danger" onClick={() => handleDelete(deleteId)}>{ar ? 'حذف' : 'Delete'}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
