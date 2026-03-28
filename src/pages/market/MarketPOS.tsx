import React, { useState, useRef } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useAuth } from '@/auth/AuthContext'
import { useT } from '@/i18n'
import { Btn, SearchBar, Chip, Badge, Modal } from '@/components/ui'
import { MOCK_PRODUCTS, MOCK_CUSTOMERS, COUPONS } from '@/data/mockData'
import type { Product, Customer, PaymentMethod, ScaleSettings } from '@/types'

// ── Scale barcode parser ──────────────────────────────────────────────────────
function parseScaleBarcode(barcode: string, s: ScaleSettings): { plu: string; weightKg: number } | null {
  if (!s.enabled || barcode.length < 12) return null
  if (!barcode.startsWith(s.prefix)) return null
  const plu       = barcode.substring(s.pluStart, s.pluStart + s.pluLength)
  const weightRaw = barcode.substring(s.weightStart, s.weightStart + s.weightLength)
  if (!/^\d+$/.test(weightRaw)) return null
  const weightKg  = parseInt(weightRaw, 10) / s.weightDivisor
  return { plu, weightKg }
}

const CATEGORIES = ['all', 'dairy', 'bakery', 'meat', 'vegetables', 'fruits', 'beverages', 'snacks', 'cleaning', 'personal_care', 'frozen']

const CAT_LABELS: Record<string, { ar: string; en: string }> = {
  all:         { ar: 'الكل',           en: 'All' },
  dairy:       { ar: 'ألبان',          en: 'Dairy' },
  bakery:      { ar: 'مخبوزات',        en: 'Bakery' },
  meat:        { ar: 'لحوم',           en: 'Meat' },
  vegetables:  { ar: 'خضروات',         en: 'Vegetables' },
  fruits:      { ar: 'فواكه',          en: 'Fruits' },
  beverages:   { ar: 'مشروبات',        en: 'Beverages' },
  snacks:      { ar: 'سناكات',         en: 'Snacks' },
  cleaning:    { ar: 'تنظيف',          en: 'Cleaning' },
  personal_care:{ ar: 'عناية شخصية',  en: 'Personal Care' },
  frozen:      { ar: 'مجمدات',         en: 'Frozen' },
}

const PAYMENT_ICONS: Record<PaymentMethod, string> = { cash: '💵', card: '💳', transfer: '📲', credit: '📋' }

const PAYMENT_LABELS: Record<PaymentMethod, { ar: string; en: string }> = {
  cash: { ar: 'نقداً', en: 'Cash' }, card: { ar: 'بطاقة', en: 'Card' },
  transfer: { ar: 'تحويل', en: 'Transfer' }, credit: { ar: 'آجل', en: 'Credit' },
}

export function MarketPOS() {
  const { lang, cartItems, addToCart, addCartItemFull, removeCartItemByKey, updateQty, clearCart,
    couponCode, couponDiscount, applyCoupon, removeCoupon,
    selectedCustomer, setCustomer, paymentMethod, setPaymentMethod,
    getSubtotal, getDiscount, getTax, getTotal,
    heldTransactions, holdTransaction, recallTransaction, removeHeld,
    addSale, addToast, commissionSettings, addCommissionRecord,
    scaleSettings, getTaxBreakdown } = useAppStore()
  const { user } = useAuth()
  const t = useT(lang)

  // Mobile cart drawer
  const [mobileCartOpen, setMobileCartOpen] = React.useState(false)

  const scale = scaleSettings['c1']

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [showInvoice, setShowInvoice] = useState(false)
  const [lastInvoice, setLastInvoice] = useState<{ id: string; items: typeof cartItems; total: number; customer?: Customer } | null>(null)
  const invoiceRef = useRef<HTMLDivElement>(null)

  // Hold / Recall
  const [showHoldNote, setShowHoldNote] = useState(false)
  const [holdNote, setHoldNote] = useState('')
  const [showRecall, setShowRecall] = useState(false)

  // Cash change calculator
  const [cashReceived, setCashReceived] = useState('')

  // Split payment
  const [showSplit, setShowSplit] = useState(false)
  const [splitAmounts, setSplitAmounts] = useState<Record<PaymentMethod, string>>({ cash: '', card: '', transfer: '', credit: '' })

  // Pinned favorites (first 6 products by default)
  const [pinnedIds, setPinnedIds] = useState<string[]>(MOCK_PRODUCTS.slice(0, 6).map(p => p.id))

  // IMEI dialog
  const [imeiPending, setImeiPending] = useState<Product | null>(null)
  const [imeiInput, setImeiInput] = useState('')

  // Weight dialog
  const [weightPending, setWeightPending] = useState<{ product: Product; detectedKg?: number } | null>(null)
  const [weightInput, setWeightInput] = useState('')

  const splitTotal = Object.values(splitAmounts).reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const splitRemaining = getTotal() - splitTotal

  // Detect scale barcode when search changes
  const scaleParsed = scale ? parseScaleBarcode(search.trim(), scale) : null
  const scaleProduct = scaleParsed
    ? MOCK_PRODUCTS.find(p => p.soldByWeight && p.scalePlu === scaleParsed.plu)
    : null

  const filteredProducts = MOCK_PRODUCTS.filter(p => {
    const matchSearch = p.nameAr.includes(search) || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)
    const matchCat = category === 'all' || p.category === category
    return matchSearch && matchCat
  })

  // Handle clicking a product card (or barcode scan result)
  function handleProductClick(p: Product, detectedWeightKg?: number) {
    if (p.soldByWeight) {
      setWeightPending({ product: p, detectedKg: detectedWeightKg })
      setWeightInput(detectedWeightKg !== undefined ? String(detectedWeightKg) : '')
    } else if (p.requiresImei) {
      setImeiPending(p)
      setImeiInput('')
    } else {
      addToCart(p)
    }
  }

  function confirmWeight() {
    if (!weightPending) return
    const kg = parseFloat(weightInput)
    if (!kg || kg <= 0) return
    const p = weightPending.product
    addCartItemFull({ product: p, qty: 1, discount: 0, weightKg: kg })
    setWeightPending(null)
    setWeightInput('')
    setSearch('')
  }

  function confirmImei() {
    if (!imeiPending || !imeiInput.trim()) return
    addCartItemFull({ product: imeiPending, qty: 1, discount: 0, imei: imeiInput.trim() })
    setImeiPending(null)
    setImeiInput('')
  }

  // Auto-trigger weight dialog when scale barcode is fully scanned
  React.useEffect(() => {
    if (scaleProduct && scaleParsed) {
      handleProductClick(scaleProduct, scaleParsed.weightKg)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const customerResults = customerSearch
    ? MOCK_CUSTOMERS.filter(c => c.name.includes(customerSearch) || c.phone.includes(customerSearch))
    : []

  function handleApplyCoupon() {
    const code = couponInput.toUpperCase().trim()
    if (COUPONS[code]) {
      applyCoupon(code, COUPONS[code])
      setCouponError('')
      setCouponInput('')
    } else {
      setCouponError(lang === 'ar' ? 'كوبون غير صالح' : 'Invalid coupon')
    }
  }

  function handleCheckout() {
    if (cartItems.length === 0) return
    const invoiceId = `INV-${Date.now()}`
    const total = getTotal()
    const invoice = { id: invoiceId, items: [...cartItems], total, customer: selectedCustomer ?? undefined }
    addSale(total)
    // Record commission if enabled
    const cfg = commissionSettings['c1']
    if (cfg?.enabled && user) {
      addCommissionRecord({
        id: `cr${Date.now()}`,
        companyId: 'c1',
        employeeId: user.id,
        employeeName: user.name,
        role: 'cashier',
        invoiceId,
        saleAmount: total,
        rate: cfg.rate,
        commissionAmount: parseFloat((total * cfg.rate / 100).toFixed(2)),
        createdAt: new Date().toISOString(),
        paid: false,
      })
    }
    setLastInvoice(invoice)
    setShowInvoice(true)
  }

  function handleSplitCheckout() {
    if (Math.abs(splitRemaining) > 0.01) return
    handleCheckout()
    setShowSplit(false)
  }

  function handleHold() {
    if (!cartItems.length) return
    holdTransaction(holdNote)
    addToast('info', lang === 'ar' ? `تم تعليق الفاتورة: ${holdNote || 'بدون ملاحظة'}` : `Transaction held: ${holdNote || 'no note'}`)
    setHoldNote('')
    setShowHoldNote(false)
  }

  function handleRecall(id: string) {
    recallTransaction(id)
    setShowRecall(false)
    addToast('success', lang === 'ar' ? 'تم استرجاع الفاتورة' : 'Transaction recalled')
  }

  function togglePin(id: string) {
    setPinnedIds(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev.slice(-5), id])
  }

  function handlePrint() { window.print() }

  function handleNewSale() {
    clearCart()
    setCashReceived('')
    setShowInvoice(false)
    setLastInvoice(null)
  }

  const subtotal = getSubtotal()
  const discount = getDiscount()
  const tax = getTax()
  const total = getTotal()

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, height: 'calc(100vh - 90px)' }} className="pos-layout">
      {/* Mobile: overlay behind cart drawer */}
      <div className={`pos-cart-overlay${mobileCartOpen ? ' visible' : ''}`} onClick={() => setMobileCartOpen(false)} />
      {/* Products Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <SearchBar value={search} onChange={setSearch} placeholder={lang === 'ar' ? 'اسم / باركود...' : 'Name / Barcode...'} style={{ flex: 1, minWidth: 200 }} />
        </div>
        <div className="chips-row" style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {CATEGORIES.map(cat => (
            <Chip
              key={cat}
              label={lang === 'ar' ? CAT_LABELS[cat].ar : CAT_LABELS[cat].en}
              active={category === cat}
              onClick={() => setCategory(cat)}
            />
          ))}
        </div>

        {/* Pinned Favorites */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {pinnedIds.map(id => {
            const p = MOCK_PRODUCTS.find(x => x.id === id)
            if (!p) return null
            return (
              <button key={id} onClick={() => handleProductClick(p)} onContextMenu={e => { e.preventDefault(); togglePin(id) }}
                style={{ flexShrink: 0, padding: '5px 10px', background: 'var(--accent-bg)', border: '1px solid var(--accent)', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--accent)', fontFamily: 'Cairo, sans-serif', fontWeight: 600, whiteSpace: 'nowrap' }}>
                ⭐ {lang === 'ar' ? p.nameAr : p.name} <span className="mono">{p.price.toFixed(0)}</span>
              </button>
            )
          })}
          <button onClick={() => {}} title={lang === 'ar' ? 'انقر بزر الفأرة الأيمن على منتج لتثبيته' : 'Right-click product to pin'}
            style={{ flexShrink: 0, padding: '5px 10px', background: 'transparent', border: '1px dashed var(--border)', borderRadius: 'var(--r-sm)', cursor: 'default', fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'Cairo, sans-serif' }}>
            {lang === 'ar' ? '+ تثبيت' : '+ Pin'}
          </button>
        </div>

        {/* Products Grid */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 10,
          alignContent: 'start',
        }} className="pos-products-grid">
          {filteredProducts.map(p => (
            <div
              key={p.id}
              className="product-card"
              onClick={() => handleProductClick(p)}
              onContextMenu={e => { e.preventDefault(); togglePin(p.id) }}
              style={{ position: 'relative' }}
            >
              {pinnedIds.includes(p.id) && <span style={{ position: 'absolute', top: 4, insetInlineEnd: 4, fontSize: '0.6rem' }}>⭐</span>}
              {p.soldByWeight && <span style={{ position: 'absolute', top: 4, insetInlineStart: 4, fontSize: '0.6rem', background: 'var(--info)', color: '#fff', borderRadius: 99, padding: '0 4px' }}>⚖️</span>}
              {p.requiresImei && <span style={{ position: 'absolute', top: 4, insetInlineStart: 4, fontSize: '0.6rem', background: 'var(--accent)', color: '#fff', borderRadius: 99, padding: '0 4px' }}>📱</span>}
              <div style={{ fontSize: '1.6rem', textAlign: 'center', marginBottom: 4 }}>
                {p.category === 'dairy' ? '🥛' : p.category === 'bakery' ? '🍞' : p.category === 'meat' ? '🥩' : p.category === 'beverages' ? '🥤' : p.category === 'fruits' ? '🍎' : p.category === 'vegetables' ? '🥦' : p.category === 'snacks' ? '🍿' : p.category === 'frozen' ? '🧊' : p.category === 'cleaning' ? '🧹' : p.category === 'electronics' ? '📱' : '🛒'}
              </div>
              <div className="product-name">{lang === 'ar' ? p.nameAr : p.name}</div>
              <div className="product-price">
                {p.soldByWeight
                  ? `${(p.pricePerKg ?? p.price).toFixed(2)}/${p.weightUnit ?? 'kg'}`
                  : p.price.toFixed(2)}
              </div>
              <div className="product-stock">
                <span style={{ color: p.stock < 20 ? 'var(--danger)' : p.stock < 50 ? 'var(--warning)' : 'var(--success)' }}>■</span>
                {' '}{p.stock} {p.soldByWeight ? (p.weightUnit ?? 'kg') : p.unit}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile cart bar — shows only on mobile */}
      <div
        className={`pos-cart-bar${cartItems.length === 0 ? ' empty' : ''}`}
        onClick={() => setMobileCartOpen(true)}
      >
        <div className="pos-cart-bar-count">
          🛒 <span>{cartItems.length}</span>
        </div>
        <div className="pos-cart-bar-total">
          {cartItems.length > 0 ? `${total.toFixed(2)} SAR` : (lang === 'ar' ? 'السلة فارغة' : 'Cart empty')}
        </div>
        <div className="pos-cart-bar-action">
          {lang === 'ar' ? 'السلة ▲' : 'Cart ▲'}
        </div>
      </div>

      {/* Cart Panel */}
      <div className={`pos-cart-panel${mobileCartOpen ? ' open' : ''}`} style={{
        background: 'var(--s2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-md)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Drag handle — mobile only */}
        <div className="pos-cart-handle" onClick={() => setMobileCartOpen(false)} />
        {/* Cart header */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--s3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700 }}>🛒 {t('cart')} ({cartItems.length})</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {heldTransactions.length > 0 && (
              <button onClick={() => setShowRecall(true)} style={{ background: 'var(--warning)', border: 'none', borderRadius: 'var(--r-sm)', color: '#000', cursor: 'pointer', fontSize: '0.72rem', padding: '3px 8px', fontFamily: 'Cairo, sans-serif', fontWeight: 700 }}>
                📋 {heldTransactions.length}
              </button>
            )}
            {cartItems.length > 0 && (
              <button onClick={() => setShowHoldNote(true)} style={{ background: 'none', border: 'none', color: 'var(--warning)', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'Cairo, sans-serif' }}>
                ⏸ {lang === 'ar' ? 'تعليق' : 'Hold'}
              </button>
            )}
            {cartItems.length > 0 && (
              <button onClick={clearCart} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'Cairo, sans-serif' }}>
                {t('clear_cart')}
              </button>
            )}
          </div>
        </div>

        {/* Cart items */}
        <div style={{ flex: 1, overflow: 'auto', padding: '0 16px' }}>
          {cartItems.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>🛒</div>
              <div style={{ fontSize: '0.85rem' }}>{lang === 'ar' ? 'السلة فارغة — انقر على منتج' : 'Cart is empty — click a product'}</div>
            </div>
          ) : (
            cartItems.map((item, idx) => {
              const lineTotal = item.weightKg !== undefined && item.product.pricePerKg !== undefined
                ? item.product.pricePerKg * item.weightKg
                : item.product.price * item.qty
              const isWeightItem = item.weightKg !== undefined
              const isImeiItem   = item.imei !== undefined
              return (
                <div key={`${item.product.id}-${idx}`} className="cart-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="cart-item-name" style={{ flex: 1 }}>{lang === 'ar' ? item.product.nameAr : item.product.name}</div>
                    {isWeightItem ? (
                      <button className="cart-qty-btn" onClick={() => removeCartItemByKey(String(idx))} style={{ color: 'var(--danger)' }}>✕</button>
                    ) : isImeiItem ? (
                      <button className="cart-qty-btn" onClick={() => removeCartItemByKey(String(idx))} style={{ color: 'var(--danger)' }}>✕</button>
                    ) : (
                      <div className="cart-qty-control">
                        <button className="cart-qty-btn" onClick={() => updateQty(item.product.id, item.qty - 1)}>−</button>
                        <span className="mono" style={{ minWidth: 24, textAlign: 'center', fontWeight: 600 }}>{item.qty}</span>
                        <button className="cart-qty-btn" onClick={() => updateQty(item.product.id, item.qty + 1)}>+</button>
                      </div>
                    )}
                    <div className="cart-item-price">{lineTotal.toFixed(2)}</div>
                  </div>
                  {isWeightItem && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--info)', paddingInlineStart: 2 }}>
                      ⚖️ {item.weightKg?.toFixed(3)} {item.product.weightUnit ?? 'kg'} × {item.product.pricePerKg?.toFixed(2)} SAR
                    </div>
                  )}
                  {isImeiItem && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--accent)', paddingInlineStart: 2, fontFamily: 'monospace' }}>
                      📱 IMEI: {item.imei}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Customer search */}
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ position: 'relative' }}>
            <input
              className="input"
              style={{ fontSize: '0.82rem' }}
              placeholder={lang === 'ar' ? '👤 بحث عميل...' : '👤 Customer search...'}
              value={selectedCustomer ? selectedCustomer.name : customerSearch}
              onChange={e => { setCustomerSearch(e.target.value); if (selectedCustomer) setCustomer(null) }}
            />
            {customerResults.length > 0 && (
              <div style={{
                position: 'absolute', bottom: '100%', left: 0, right: 0,
                background: 'var(--s3)', border: '1px solid var(--border)',
                borderRadius: 'var(--r-sm)', zIndex: 10, maxHeight: 160, overflow: 'auto',
              }}>
                {customerResults.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setCustomer(c); setCustomerSearch('') }}
                    style={{ padding: '8px 12px', cursor: 'pointer', fontSize: '0.82rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                    <span style={{ color: 'var(--success)', fontSize: '0.72rem' }}>
                      {t('loyalty_discount')}: {c.discount}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {selectedCustomer && (
            <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--success)' }}>
                ✓ {selectedCustomer.name} — {t('loyalty_discount')}: {selectedCustomer.discount}%
              </span>
              <button onClick={() => setCustomer(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.75rem' }}>✕</button>
            </div>
          )}
        </div>

        {/* Coupon */}
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              style={{ fontSize: '0.82rem', textTransform: 'uppercase' }}
              placeholder={lang === 'ar' ? '🎫 كوبون خصم...' : '🎫 Coupon code...'}
              value={couponCode ? `✓ ${couponCode} (${couponDiscount}%)` : couponInput}
              onChange={e => !couponCode && setCouponInput(e.target.value)}
              readOnly={!!couponCode}
            />
            {couponCode
              ? <Btn variant="danger" size="sm" onClick={removeCoupon}>✕</Btn>
              : <Btn variant="outline" size="sm" onClick={handleApplyCoupon}>{t('apply')}</Btn>
            }
          </div>
          {couponError && <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: 4 }}>{couponError}</div>}
        </div>

        {/* Payment method */}
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>{t('payment_method')}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {(['cash', 'card', 'transfer', 'credit'] as PaymentMethod[]).map(pm => (
              <button
                key={pm}
                onClick={() => setPaymentMethod(pm)}
                style={{
                  padding: '7px 10px',
                  borderRadius: 'var(--r-sm)',
                  border: `1px solid ${paymentMethod === pm ? 'var(--accent)' : 'var(--border)'}`,
                  background: paymentMethod === pm ? 'var(--accent-bg)' : 'var(--s3)',
                  color: paymentMethod === pm ? 'var(--accent)' : 'var(--muted)',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  transition: 'all 0.15s ease',
                }}
              >
                {PAYMENT_ICONS[pm]} {t(pm as Parameters<typeof t>[0])}
              </button>
            ))}
          </div>
        </div>

        {/* Cash Change Calculator */}
        {paymentMethod === 'cash' && (
          <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                className="input mono"
                style={{ fontSize: '0.85rem', flex: 1 }}
                type="number"
                placeholder={lang === 'ar' ? '💵 المبلغ المستلم...' : '💵 Cash received...'}
                value={cashReceived}
                onChange={e => setCashReceived(e.target.value)}
              />
              {parseFloat(cashReceived) > 0 && (
                <div style={{ textAlign: 'center', minWidth: 80 }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'الباقي' : 'Change'}</div>
                  <div className="mono" style={{ fontWeight: 800, fontSize: '1rem', color: parseFloat(cashReceived) >= getTotal() ? 'var(--success)' : 'var(--danger)' }}>
                    {(parseFloat(cashReceived) - getTotal()).toFixed(2)}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              {[50, 100, 200, 500].map(v => (
                <button key={v} onClick={() => setCashReceived(String(v))}
                  style={{ padding: '3px 10px', borderRadius: 99, border: '1px solid var(--border)', background: 'var(--s3)', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'Cairo, sans-serif', color: 'var(--text)' }}>
                  {v}
                </button>
              ))}
              <button onClick={() => setCashReceived(getTotal().toFixed(2))}
                style={{ padding: '3px 10px', borderRadius: 99, border: '1px solid var(--success)', background: 'transparent', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'Cairo, sans-serif', color: 'var(--success)' }}>
                {lang === 'ar' ? 'المبلغ بالضبط' : 'Exact'}
              </button>
            </div>
          </div>
        )}

        {/* Totals */}
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', background: 'var(--s3)' }}>
          {/* Subtotal */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--muted)' }}>{t('subtotal')}</span>
            <span className="mono">{subtotal.toFixed(2)}</span>
          </div>
          {/* Discount */}
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--muted)' }}>{t('discount')} {couponCode ? `(${couponCode})` : selectedCustomer ? `(${t('loyalty_discount')})` : ''}</span>
              <span className="mono" style={{ color: 'var(--success)' }}>-{discount.toFixed(2)}</span>
            </div>
          )}
          {/* Dynamic tax lines */}
          {getTaxBreakdown('c1').map(tx => (
            <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--muted)' }}>{lang === 'ar' ? tx.nameAr : tx.nameEn} ({tx.rate}%)</span>
              <span className="mono" style={{ color: 'var(--warning)' }}>{tx.amount.toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', paddingTop: 8, borderTop: '1px solid var(--border)', marginTop: 6 }}>
            <span>{t('total')}</span>
            <span className="mono" style={{ color: 'var(--accent)' }}>{total.toFixed(2)} SAR</span>
          </div>
        </div>

        {/* Checkout buttons */}
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Btn variant="success" size="lg" style={{ width: '100%' }} onClick={handleCheckout} disabled={cartItems.length === 0}>
            ✓ {t('checkout')} — {total.toFixed(2)} SAR
          </Btn>
          <Btn variant="outline" size="sm" style={{ width: '100%' }} onClick={() => { setSplitAmounts({ cash: '', card: '', transfer: '', credit: '' }); setShowSplit(true) }} disabled={cartItems.length === 0}>
            ⚡ {lang === 'ar' ? 'دفع مقسّم' : 'Split Payment'}
          </Btn>
        </div>
      </div>

      {/* Hold Note Modal */}
      <Modal open={showHoldNote} onClose={() => setShowHoldNote(false)}
        title={lang === 'ar' ? 'تعليق الفاتورة' : 'Hold Transaction'}
        footer={<><Btn variant="secondary" onClick={() => setShowHoldNote(false)}>{t('cancel')}</Btn><Btn variant="outline" onClick={handleHold}>{lang === 'ar' ? '⏸ تعليق' : '⏸ Hold'}</Btn></>}>
        <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>
          {lang === 'ar' ? 'أضف ملاحظة للفاتورة المعلقة (اختياري)' : 'Add a note for this held transaction (optional)'}
        </div>
        <input className="input" autoFocus placeholder={lang === 'ar' ? 'مثال: العميل ذهب يحضر بطاقته...' : 'e.g. Customer fetching card...'}
          value={holdNote} onChange={e => setHoldNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleHold()} />
      </Modal>

      {/* Recall Modal */}
      <Modal open={showRecall} onClose={() => setShowRecall(false)} title={lang === 'ar' ? 'الفواتير المعلقة' : 'Held Transactions'}
        footer={<Btn variant="secondary" onClick={() => setShowRecall(false)}>{lang === 'ar' ? 'إغلاق' : 'Close'}</Btn>}>
        {heldTransactions.length === 0
          ? <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>{lang === 'ar' ? 'لا توجد فواتير معلقة' : 'No held transactions'}</div>
          : heldTransactions.map(h => (
            <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{h.note || (lang === 'ar' ? 'بدون ملاحظة' : 'No note')}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                  {h.items.length} {lang === 'ar' ? 'منتج' : 'items'} — {h.customer?.name ?? (lang === 'ar' ? 'زائر' : 'Guest')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Btn variant="primary" size="sm" onClick={() => handleRecall(h.id)}>{lang === 'ar' ? 'استرجاع' : 'Recall'}</Btn>
                <Btn variant="danger" size="sm" onClick={() => removeHeld(h.id)}>✕</Btn>
              </div>
            </div>
          ))
        }
      </Modal>

      {/* Split Payment Modal */}
      <Modal open={showSplit} onClose={() => setShowSplit(false)}
        title={lang === 'ar' ? 'الدفع المقسّم' : 'Split Payment'}
        footer={<>
          <Btn variant="secondary" onClick={() => setShowSplit(false)}>{t('cancel')}</Btn>
          <Btn variant="success" onClick={handleSplitCheckout} disabled={Math.abs(splitRemaining) > 0.01}>
            {lang === 'ar' ? 'إتمام الدفع' : 'Complete Payment'}
          </Btn>
        </>}>
        <div style={{ marginBottom: 12, padding: 10, background: 'var(--s3)', borderRadius: 'var(--r-sm)', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t('total')}</span>
          <span className="mono" style={{ fontWeight: 800, color: 'var(--accent)' }}>{total.toFixed(2)} SAR</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(['cash', 'card', 'transfer', 'credit'] as PaymentMethod[]).map(pm => (
            <div key={pm} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 80, fontSize: '0.82rem' }}>{PAYMENT_ICONS[pm]} {lang === 'ar' ? PAYMENT_LABELS[pm].ar : PAYMENT_LABELS[pm].en}</span>
              <input className="input mono" type="number" min="0" style={{ flex: 1 }}
                placeholder="0.00" value={splitAmounts[pm]}
                onChange={e => setSplitAmounts(prev => ({ ...prev, [pm]: e.target.value }))} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, padding: 10, borderRadius: 'var(--r-sm)', background: Math.abs(splitRemaining) < 0.01 ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'المتبقي' : 'Remaining'}</span>
          <span className="mono" style={{ fontWeight: 700, color: Math.abs(splitRemaining) < 0.01 ? 'var(--success)' : 'var(--danger)' }}>
            {splitRemaining.toFixed(2)} SAR
          </span>
        </div>
      </Modal>

      {/* Invoice Modal */}
      <Modal
        open={showInvoice}
        onClose={() => setShowInvoice(false)}
        title={`🧾 ${t('invoice')} — ${lastInvoice?.id}`}
        footer={
          <>
            <Btn variant="secondary" onClick={handleNewSale}>{lang === 'ar' ? 'بيع جديد' : 'New Sale'}</Btn>
            <Btn variant="primary" onClick={handlePrint}>🖨️ {t('print')}</Btn>
          </>
        }
      >
        {lastInvoice && (
          <div ref={invoiceRef} className="invoice-print">
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>سوبر ماركت النور</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                {lastInvoice.id} — {new Date().toLocaleDateString('ar-SA')}
              </div>
              {lastInvoice.customer && (
                <div style={{ fontSize: '0.78rem', color: 'var(--accent)', marginTop: 4 }}>
                  العميل: {lastInvoice.customer.name}
                </div>
              )}
              <Badge variant="success" style={{ marginTop: 6 }}>
                {lang === 'ar' ? 'ZATCA مطابق' : 'ZATCA Compliant'}
              </Badge>
            </div>

            <div style={{ margin: '12px 0', borderTop: '1px dashed var(--border)', borderBottom: '1px dashed var(--border)', padding: '8px 0' }}>
              {lastInvoice.items.map(item => (
                <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                  <span>{lang === 'ar' ? item.product.nameAr : item.product.name} × {item.qty}</span>
                  <span className="mono">{(item.product.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: 'var(--muted)' }}>{t('subtotal')}</span>
                <span className="mono">{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, color: 'var(--success)' }}>
                  <span>{t('discount')}</span>
                  <span className="mono">-{discount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: 'var(--muted)' }}>ضريبة 15%</span>
                <span className="mono">{tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                <span>{t('total')}</span>
                <span className="mono" style={{ color: 'var(--accent)' }}>{lastInvoice.total.toFixed(2)} SAR</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Weight Input Dialog ── */}
      {weightPending && (
        <div className="modal-overlay" onClick={() => setWeightPending(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">⚖️ {lang === 'ar' ? 'إدخال الوزن' : 'Enter Weight'}</h3>
              <button className="modal-close" onClick={() => setWeightPending(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ fontWeight: 700, marginBottom: 12 }}>
                {lang === 'ar' ? weightPending.product.nameAr : weightPending.product.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 14 }}>
                {lang === 'ar' ? 'السعر:' : 'Price:'} {(weightPending.product.pricePerKg ?? weightPending.product.price).toFixed(2)} SAR / {weightPending.product.weightUnit ?? 'kg'}
              </div>
              <label className="form-label">{lang === 'ar' ? `الوزن (${weightPending.product.weightUnit ?? 'kg'})` : `Weight (${weightPending.product.weightUnit ?? 'kg'})`}</label>
              <input className="form-input" type="number" min="0.001" step="0.001" autoFocus
                value={weightInput} onChange={e => setWeightInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && confirmWeight()}
                placeholder={weightPending.detectedKg !== undefined ? `${weightPending.detectedKg} (من الميزان)` : '0.000'}
                style={{ fontFamily: 'monospace', fontSize: '1.3rem', textAlign: 'center', letterSpacing: 2 }} />
              {weightInput && parseFloat(weightInput) > 0 && weightPending.product.pricePerKg && (
                <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'الإجمالي' : 'Total'}: </span>
                  <span style={{ fontWeight: 800, color: 'var(--accent)', fontFamily: 'monospace', fontSize: '1.1rem' }}>
                    {(weightPending.product.pricePerKg * parseFloat(weightInput)).toFixed(2)} SAR
                  </span>
                </div>
              )}
              {weightPending.detectedKg !== undefined && (
                <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--info)', textAlign: 'center' }}>
                  📡 {lang === 'ar' ? `تم قراءة الوزن من باركود الميزان: ${weightPending.detectedKg} ${weightPending.product.weightUnit ?? 'kg'}` : `Weight detected from scale barcode: ${weightPending.detectedKg} ${weightPending.product.weightUnit ?? 'kg'}`}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setWeightPending(null)}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn onClick={confirmWeight} disabled={!weightInput || parseFloat(weightInput) <= 0}>
                ✅ {lang === 'ar' ? 'إضافة للسلة' : 'Add to Cart'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* ── IMEI Input Dialog ── */}
      {imeiPending && (
        <div className="modal-overlay" onClick={() => setImeiPending(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">📱 {lang === 'ar' ? 'إدخال رقم IMEI' : 'Enter IMEI Number'}</h3>
              <button className="modal-close" onClick={() => setImeiPending(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ fontWeight: 700, marginBottom: 6 }}>
                {lang === 'ar' ? imeiPending.nameAr : imeiPending.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 14 }}>
                {lang === 'ar'
                  ? 'يُرجى إدخال رقم IMEI الموجود على صندوق المنتج أو على الجهاز. يُستخدم لتسجيل الضمان.'
                  : 'Enter the IMEI number found on the product box or device. Used for warranty registration.'}
              </div>
              <label className="form-label">IMEI *</label>
              <input className="form-input" type="text" autoFocus maxLength={17}
                value={imeiInput} onChange={e => setImeiInput(e.target.value.replace(/\D/g, '').slice(0, 15))}
                onKeyDown={e => e.key === 'Enter' && confirmImei()}
                placeholder="123456789012345"
                style={{ fontFamily: 'monospace', fontSize: '1.1rem', textAlign: 'center', letterSpacing: 2 }} />
              <div style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--muted)' }}>
                {lang === 'ar' ? 'اطبع *#06# على الجهاز لعرض رقم IMEI' : 'Dial *#06# on the device to show IMEI'}
              </div>
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setImeiPending(null)}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn onClick={confirmImei} disabled={imeiInput.length < 15}>
                ✅ {lang === 'ar' ? 'إضافة للسلة' : 'Add to Cart'}
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
