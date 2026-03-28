import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { usePublicStore } from '@/store/usePublicStore'
import { MOCK_PRODUCTS, MOCK_MENU_ITEMS } from '@/data/mockData'
import type { StorePageConfig, OnlineOrder, OnlineReservation } from '@/types'

// ─── Cart item type ────────────────────────────────────────────────────────────
interface CartEntry { name: string; nameAr: string; price: number; qty: number }

// ─── Color helpers ─────────────────────────────────────────────────────────────
function hex2rgba(hex: string, a: number) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${a})`
}

// ─── Sub-components ────────────────────────────────────────────────────────────
function StoreNav({ config, cartCount, onCartClick }: { config: StorePageConfig; cartCount: number; onCartClick: () => void }) {
  return (
    <nav style={{ background: config.primaryColor, padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 2px 12px rgba(0,0,0,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: '1.6rem' }}>{config.logoEmoji}</span>
        <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'Cairo, sans-serif' }}>{config.title}</span>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {config.sections.reservation && (
          <a href="#reservation" style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', textDecoration: 'none', fontFamily: 'Cairo, sans-serif' }}>
            📆 حجز طاولة
          </a>
        )}
        <button onClick={onCartClick} style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 99, padding: '6px 14px', color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          🛒 {cartCount > 0 ? <span style={{ background: '#fff', color: config.primaryColor, borderRadius: 99, padding: '0 6px', fontSize: '0.75rem', fontWeight: 800 }}>{cartCount}</span> : 'السلة'}
        </button>
      </div>
    </nav>
  )
}

function HeroSection({ config }: { config: StorePageConfig }) {
  return (
    <div style={{ background: `linear-gradient(135deg, ${config.primaryColor} 0%, ${hex2rgba(config.primaryColor, 0.7)} 100%)`, padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
      <div style={{ fontSize: '4rem', marginBottom: 16 }}>{config.logoEmoji}</div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 10px', fontFamily: 'Cairo, sans-serif' }}>{config.title}</h1>
      <p style={{ fontSize: '1.1rem', margin: '0 0 20px', opacity: 0.9, fontFamily: 'Cairo, sans-serif' }}>{config.subtitle}</p>
      {config.bannerText && (
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.2)', borderRadius: 99, padding: '8px 20px', fontSize: '0.9rem', fontFamily: 'Cairo, sans-serif', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)' }}>
          {config.bannerText}
        </div>
      )}
    </div>
  )
}

function ProductCard({ name, nameAr, price, category, onAdd, primaryColor }: { name: string; nameAr: string; price: number; category: string; onAdd: () => void; primaryColor: string }) {
  const emoji = category === 'dairy' ? '🥛' : category === 'bakery' ? '🍞' : category === 'meat' ? '🥩' : category === 'beverages' ? '🥤' : category === 'fruits' ? '🍎' : category === 'vegetables' ? '🥦' : category === 'main' ? '🍽️' : category === 'salad' ? '🥗' : category === 'drink' ? '🥤' : category === 'dessert' ? '🍮' : category === 'side' ? '🍟' : '🛒'
  return (
    <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', transition: 'transform 0.15s', cursor: 'default' }}
      onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'none')}>
      <div style={{ height: 80, background: hex2rgba(primaryColor, 0.1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>{emoji}</div>
      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a2e', fontFamily: 'Cairo, sans-serif', marginBottom: 4 }}>{nameAr}</div>
        <div style={{ color: '#666', fontSize: '0.75rem', fontFamily: 'Cairo, sans-serif', marginBottom: 10 }}>{name}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, color: primaryColor, fontFamily: 'JetBrains Mono, monospace' }}>{price.toFixed(2)} SAR</span>
          <button onClick={onAdd} style={{ background: primaryColor, border: 'none', borderRadius: 99, padding: '5px 12px', color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.78rem' }}>+ أضف</button>
        </div>
      </div>
    </div>
  )
}

function CartPanel({ cart, onClose, onCheckout, primaryColor, type }: { cart: CartEntry[]; onClose: () => void; onCheckout: () => void; primaryColor: string; type: string }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
      <div style={{ flex: 1, background: 'rgba(0,0,0,0.5)' }} onClick={onClose} />
      <div style={{ width: 340, background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 24px rgba(0,0,0,0.2)', overflowY: 'auto' }}>
        <div style={{ padding: '16px 20px', background: primaryColor, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontFamily: 'Cairo, sans-serif', fontSize: '1rem' }}>🛒 سلة التسوق ({cart.reduce((s, i) => s + i.qty, 0)})</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
        </div>
        <div style={{ flex: 1, padding: 16 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', padding: 40, fontFamily: 'Cairo, sans-serif' }}>السلة فارغة</div>
          ) : cart.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eee' }}>
              <div><div style={{ fontWeight: 600, fontFamily: 'Cairo, sans-serif', fontSize: '0.85rem', color: '#333' }}>{item.nameAr}</div>
                <div style={{ fontSize: '0.72rem', color: '#999' }}>×{item.qty} × {item.price.toFixed(2)}</div></div>
              <span style={{ fontWeight: 700, color: primaryColor, fontFamily: 'JetBrains Mono, monospace' }}>{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div style={{ padding: 16, borderTop: '2px solid #eee' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontWeight: 800, fontSize: '1rem', fontFamily: 'Cairo, sans-serif' }}>
              <span>الإجمالي</span><span style={{ color: primaryColor, fontFamily: 'JetBrains Mono, monospace' }}>{total.toFixed(2)} SAR</span>
            </div>
            <button onClick={onCheckout} style={{ width: '100%', padding: '12px', background: primaryColor, border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 800, fontSize: '1rem' }}>
              {type === 'restaurant' ? '📦 اطلب الآن' : '🚚 اطلب وسيُوصَّل لك'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function OrderForm({ cart, config, onSuccess, onClose }: { cart: CartEntry[]; config: StorePageConfig; onSuccess: () => void; onClose: () => void }) {
  const { submitOnlineOrder } = usePublicStore()
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', notes: '', type: 'delivery' as 'delivery' | 'pickup' })
  const [err, setErr] = useState('')
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)

  function handleSubmit() {
    if (!form.customerName.trim()) { setErr('الاسم مطلوب'); return }
    if (form.phone.length < 10) { setErr('رقم الهاتف غير صحيح'); return }
    if (form.type === 'delivery' && !form.address.trim()) { setErr('العنوان مطلوب للتوصيل'); return }
    submitOnlineOrder({ companyId: config.companyId!, slug: config.slug, type: form.type, customerName: form.customerName, phone: form.phone, address: form.address, items: cart, total, notes: form.notes })
    onSuccess()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 480, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '16px 20px', background: config.primaryColor, color: '#fff', display: 'flex', justifyContent: 'space-between', borderRadius: '16px 16px 0 0' }}>
          <span style={{ fontWeight: 800, fontFamily: 'Cairo, sans-serif' }}>📦 تفاصيل الطلب</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Order type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(['delivery', 'pickup'] as const).map(t => (
              <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                style={{ padding: '10px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.85rem', border: `2px solid ${form.type === t ? config.primaryColor : '#ddd'}`, background: form.type === t ? hex2rgba(config.primaryColor, 0.1) : '#f9f9f9', color: form.type === t ? config.primaryColor : '#666' }}>
                {t === 'delivery' ? '🚚 توصيل للمنزل' : '🏪 استلام من الفرع'}
              </button>
            ))}
          </div>
          {[
            { key: 'customerName', label: 'الاسم الكامل *', placeholder: 'مثال: أحمد محمد' },
            { key: 'phone', label: 'رقم الهاتف *', placeholder: '05XXXXXXXX' },
            ...(form.type === 'delivery' ? [{ key: 'address', label: 'العنوان *', placeholder: 'الحي، الشارع، رقم المنزل' }] : []),
            { key: 'notes', label: 'ملاحظات (اختياري)', placeholder: 'أي تعليمات إضافية...' },
          ].map(f => (
            <label key={f.key} style={{ fontFamily: 'Cairo, sans-serif', fontSize: '0.85rem', color: '#555' }}>
              {f.label}
              <input style={{ display: 'block', width: '100%', marginTop: 4, padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', fontFamily: 'Cairo, sans-serif', fontSize: '0.9rem', boxSizing: 'border-box' }}
                placeholder={f.placeholder} value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
            </label>
          ))}
          {err && <div style={{ color: '#e53e3e', fontSize: '0.82rem', fontFamily: 'Cairo, sans-serif' }}>⚠️ {err}</div>}
          {/* Cart summary */}
          <div style={{ background: '#f9f9f9', borderRadius: 8, padding: 12 }}>
            {cart.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontFamily: 'Cairo, sans-serif', marginBottom: 4 }}>
                <span>{item.nameAr} ×{item.qty}</span><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, marginTop: 8, fontFamily: 'Cairo, sans-serif', borderTop: '1px solid #ddd', paddingTop: 8 }}>
              <span>الإجمالي</span><span style={{ color: config.primaryColor, fontFamily: 'JetBrains Mono, monospace' }}>{total.toFixed(2)} SAR</span>
            </div>
          </div>
          <button onClick={handleSubmit} style={{ padding: '12px', background: config.primaryColor, border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 800, fontSize: '1rem' }}>
            ✓ تأكيد الطلب
          </button>
        </div>
      </div>
    </div>
  )
}

function ReservationForm({ config, onSuccess, onClose }: { config: StorePageConfig; onSuccess: () => void; onClose: () => void }) {
  const { submitOnlineReservation } = usePublicStore()
  const [form, setForm] = useState({ customerName: '', phone: '', date: '', time: '19:00', guests: 2, notes: '' })
  const [err, setErr] = useState('')

  function handleSubmit() {
    if (!form.customerName.trim()) { setErr('الاسم مطلوب'); return }
    if (form.phone.length < 10) { setErr('رقم الهاتف غير صحيح'); return }
    if (!form.date) { setErr('التاريخ مطلوب'); return }
    submitOnlineReservation({ companyId: config.companyId!, slug: config.slug, customerName: form.customerName, phone: form.phone, date: form.date, time: form.time, guests: form.guests, notes: form.notes })
    onSuccess()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '16px 20px', background: config.primaryColor, color: '#fff', display: 'flex', justifyContent: 'space-between', borderRadius: '16px 16px 0 0' }}>
          <span style={{ fontWeight: 800, fontFamily: 'Cairo, sans-serif' }}>📆 حجز طاولة</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { key: 'customerName', label: 'الاسم الكامل *', placeholder: 'مثال: أحمد محمد', type: 'text' },
            { key: 'phone', label: 'رقم الهاتف *', placeholder: '05XXXXXXXX', type: 'tel' },
            { key: 'date', label: 'تاريخ الحجز *', placeholder: '', type: 'date' },
            { key: 'time', label: 'الوقت *', placeholder: '', type: 'time' },
          ].map(f => (
            <label key={f.key} style={{ fontFamily: 'Cairo, sans-serif', fontSize: '0.85rem', color: '#555' }}>
              {f.label}
              <input type={f.type} style={{ display: 'block', width: '100%', marginTop: 4, padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', fontFamily: 'Cairo, sans-serif', fontSize: '0.9rem', boxSizing: 'border-box' }}
                placeholder={f.placeholder} value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
            </label>
          ))}
          <label style={{ fontFamily: 'Cairo, sans-serif', fontSize: '0.85rem', color: '#555' }}>
            عدد الأشخاص *
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <button onClick={() => setForm(f => ({ ...f, guests: Math.max(1, f.guests - 1) }))} style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${config.primaryColor}`, background: '#fff', cursor: 'pointer', fontWeight: 800, color: config.primaryColor, fontSize: '1.1rem' }}>−</button>
              <span style={{ fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', fontSize: '1.1rem', minWidth: 30, textAlign: 'center' }}>{form.guests}</span>
              <button onClick={() => setForm(f => ({ ...f, guests: Math.min(20, f.guests + 1) }))} style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${config.primaryColor}`, background: '#fff', cursor: 'pointer', fontWeight: 800, color: config.primaryColor, fontSize: '1.1rem' }}>+</button>
            </div>
          </label>
          <label style={{ fontFamily: 'Cairo, sans-serif', fontSize: '0.85rem', color: '#555' }}>
            ملاحظات<input style={{ display: 'block', width: '100%', marginTop: 4, padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', fontFamily: 'Cairo, sans-serif', fontSize: '0.9rem', boxSizing: 'border-box' }} placeholder="مناسبة خاصة، طلبات معينة..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </label>
          {err && <div style={{ color: '#e53e3e', fontSize: '0.82rem', fontFamily: 'Cairo, sans-serif' }}>⚠️ {err}</div>}
          <button onClick={handleSubmit} style={{ padding: '12px', background: config.primaryColor, border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 800, fontSize: '1rem' }}>
            ✓ تأكيد الحجز
          </button>
        </div>
      </div>
    </div>
  )
}

function SuccessScreen({ config, message, onBack }: { config: StorePageConfig; message: string; onBack: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 40, textAlign: 'center', maxWidth: 360, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>✅</div>
        <h2 style={{ fontFamily: 'Cairo, sans-serif', color: config.primaryColor, marginBottom: 8 }}>{message}</h2>
        <p style={{ fontFamily: 'Cairo, sans-serif', color: '#666', fontSize: '0.9rem', marginBottom: 24 }}>سيتم التواصل معك قريباً لتأكيد طلبك.</p>
        <button onClick={onBack} style={{ padding: '10px 28px', background: config.primaryColor, border: 'none', borderRadius: 99, color: '#fff', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700 }}>العودة للمتجر</button>
      </div>
    </div>
  )
}

// ─── Main StorePage ────────────────────────────────────────────────────────────
export function StorePage() {
  const { slug } = useParams<{ slug: string }>()
  const config = usePublicStore(s => s.getConfigBySlug(slug ?? ''))

  const [cart, setCart] = useState<CartEntry[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showOrder, setShowOrder] = useState(false)
  const [showReservation, setShowReservation] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  if (!config || !config.published) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cairo, sans-serif' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔍</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1a1a2e', marginBottom: 8 }}>الصفحة غير موجودة</h1>
          <p style={{ color: '#666', marginBottom: 24 }}>الرابط الذي أدخلته غير صحيح أو الصفحة غير منشورة.</p>
          <Link to="/" style={{ color: '#3fb950', fontWeight: 700, textDecoration: 'none' }}>← العودة للرئيسية</Link>
        </div>
      </div>
    )
  }

  const products = config.type === 'market'
    ? MOCK_PRODUCTS.filter(p => p.stock > 0)
    : MOCK_MENU_ITEMS.filter(m => m.available)

  function addToCart(name: string, nameAr: string, price: number) {
    setCart(prev => {
      const exists = prev.find(i => i.name === name)
      if (exists) return prev.map(i => i.name === name ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { name, nameAr, price, qty: 1 }]
    })
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa', fontFamily: 'Cairo, sans-serif' }} dir="rtl" lang="ar">
      <StoreNav config={config} cartCount={cartCount} onCartClick={() => setShowCart(true)} />

      {config.sections.hero && <HeroSection config={config} />}

      {/* Deals banner */}
      {config.sections.deals && config.bannerText && (
        <div style={{ background: hex2rgba(config.primaryColor, 0.08), borderTop: `2px dashed ${config.primaryColor}`, borderBottom: `2px dashed ${config.primaryColor}`, padding: '12px 24px', textAlign: 'center', color: config.primaryColor, fontWeight: 700, fontSize: '0.95rem' }}>
          🎉 {config.bannerText}
        </div>
      )}

      {/* Products / Menu section */}
      {config.sections.products && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a1a2e', marginBottom: 20 }}>
            {config.type === 'market' ? '🛒 منتجاتنا' : '📋 قائمة الطعام'}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
            {products.map((item: any) => (
              <ProductCard key={item.id}
                name={item.name} nameAr={item.nameAr}
                price={item.price} category={item.category}
                primaryColor={config.primaryColor}
                onAdd={() => addToCart(item.name, item.nameAr, item.price)} />
            ))}
          </div>
        </div>
      )}

      {/* About section */}
      {config.aboutText && (
        <div style={{ background: '#fff', padding: '32px 20px' }}>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1a1a2e', marginBottom: 12 }}>من نحن</h2>
            <p style={{ color: '#555', lineHeight: 1.8, fontSize: '0.95rem' }}>{config.aboutText}</p>
          </div>
        </div>
      )}

      {/* Reservation section */}
      {config.sections.reservation && (
        <div id="reservation" style={{ background: hex2rgba(config.primaryColor, 0.06), padding: '40px 20px', textAlign: 'center', borderTop: `3px solid ${config.primaryColor}` }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📆</div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a1a2e', marginBottom: 8 }}>احجز طاولتك الآن</h2>
          <p style={{ color: '#666', marginBottom: 20, fontSize: '0.9rem' }}>احجز مقعدك مسبقاً وتأكد من حصولك على أفضل تجربة</p>
          <button onClick={() => setShowReservation(true)} style={{ padding: '12px 32px', background: config.primaryColor, border: 'none', borderRadius: 99, color: '#fff', cursor: 'pointer', fontWeight: 800, fontSize: '1rem' }}>
            احجز الآن
          </button>
        </div>
      )}

      {/* Contact */}
      {config.sections.contact && (
        <div style={{ background: '#1a1a2e', color: '#fff', padding: '32px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{config.logoEmoji}</div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 4 }}>{config.title}</div>
          <div style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: 16 }}>{config.subtitle}</div>
          <div style={{ color: '#666', fontSize: '0.75rem' }}>مدعوم بـ NexaERP v4 ⚡</div>
        </div>
      )}

      {/* Floating order button */}
      {cart.length > 0 && !showCart && (
        <button onClick={() => setShowCart(true)} style={{ position: 'fixed', bottom: 24, insetInlineStart: 24, background: config.primaryColor, border: 'none', borderRadius: 99, padding: '14px 24px', color: '#fff', cursor: 'pointer', fontWeight: 800, fontSize: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', zIndex: 40 }}>
          🛒 {cartCount} — {cart.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)} SAR
        </button>
      )}

      {showCart && <CartPanel cart={cart} onClose={() => setShowCart(false)} onCheckout={() => { setShowCart(false); setShowOrder(true) }} primaryColor={config.primaryColor} type={config.type} />}
      {showOrder && <OrderForm cart={cart} config={config} onClose={() => setShowOrder(false)} onSuccess={() => { setShowOrder(false); setCart([]); setSuccess('تم استلام طلبك بنجاح! 🎉') }} />}
      {showReservation && <ReservationForm config={config} onClose={() => setShowReservation(false)} onSuccess={() => { setShowReservation(false); setSuccess('تم تأكيد حجزك! 📆') }} />}
      {success && <SuccessScreen config={config} message={success} onBack={() => setSuccess(null)} />}
    </div>
  )
}
