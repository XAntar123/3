import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import type { PublicPage, PublicPageProduct, PublicOrderItem } from '@/types'

interface CartItem {
  product: PublicPageProduct
  qty: number
}

export function PublicPageView() {
  const { slug } = useParams<{ slug: string }>()
  const { getPageBySlug, placePublicOrder, lang } = useAppStore()
  const navigate = useNavigate()

  const page = getPageBySlug(slug ?? '')

  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderForm, setOrderForm] = useState({ name: '', phone: '', email: '', notes: '' })
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    if (page) {
      document.title = lang === 'ar' ? page.titleAr : page.title
    }
  }, [page, lang])

  if (!page) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', fontFamily: 'Cairo,sans-serif' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>الصفحة غير موجودة</h1>
        <p style={{ color: '#64748b', marginBottom: 24 }}>Page not found</p>
        <button onClick={() => navigate('/')} style={{ padding: '10px 24px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 15, fontFamily: 'Cairo,sans-serif' }}>
          العودة للرئيسية
        </button>
      </div>
    )
  }

  if (!page.isPublished) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', fontFamily: 'Cairo,sans-serif' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🚧</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>الصفحة قيد الإنشاء</h1>
        <p style={{ color: '#64748b' }}>This page is not published yet</p>
      </div>
    )
  }

  const { settings } = page
  const isAr = lang === 'ar'
  const dir = isAr ? 'rtl' : 'ltr'

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  const addToCart = (product: PublicPageProduct) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id)
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { product, qty: 1 }]
    })
  }

  const removeFromCart = (productId: string) => setCart(prev => prev.filter(i => i.product.id !== productId))
  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) { removeFromCart(productId); return }
    setCart(prev => prev.map(i => i.product.id === productId ? { ...i, qty } : i))
  }

  const submitOrder = () => {
    if (!orderForm.name || !orderForm.phone) return
    const items: PublicOrderItem[] = cart.map(i => ({
      productId: i.product.id,
      productName: i.product.name,
      productNameAr: i.product.nameAr,
      price: i.product.price,
      qty: i.qty,
    }))
    placePublicOrder({
      pageId: page.id,
      companyId: page.companyId,
      customerName: orderForm.name,
      customerPhone: orderForm.phone,
      customerEmail: orderForm.email || undefined,
      items,
      total: cartTotal,
      status: 'pending',
      notes: orderForm.notes || undefined,
    })
    setOrderSuccess(true)
    setCart([])
    setOrderForm({ name: '', phone: '', email: '', notes: '' })
    setTimeout(() => { setShowOrderModal(false); setOrderSuccess(false) }, 3000)
  }

  const visibleSections = page.sections.filter(s => s.isVisible).sort((a, b) => a.order - b.order)

  return (
    <div dir={dir} style={{ fontFamily: 'Cairo,sans-serif', minHeight: '100vh', background: settings.backgroundColor }}>
      {/* Announcement Banner */}
      {settings.showBanner && (
        <div style={{ background: settings.primaryColor, color: '#fff', textAlign: 'center', padding: '10px 20px', fontSize: 14, fontWeight: 600 }}>
          {isAr ? settings.bannerTextAr : settings.bannerText}
        </div>
      )}

      {/* Navbar */}
      <nav style={{ background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {settings.showLogo && (
              <span style={{ fontSize: 32 }}>{settings.logoEmoji}</span>
            )}
            <span style={{ fontWeight: 700, fontSize: 20, color: settings.primaryColor }}>
              {isAr ? page.titleAr : page.title}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {visibleSections.map(s => (
              <a key={s.id} href={`#section-${s.type}`} style={{ color: '#64748b', textDecoration: 'none', fontSize: 14, padding: '6px 12px', borderRadius: 6, transition: 'background .2s' }}
                onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
                {s.type === 'hero' && (isAr ? 'الرئيسية' : 'Home')}
                {s.type === 'offers' && (isAr ? 'العروض' : 'Offers')}
                {s.type === 'products' && (isAr ? 'المنتجات' : 'Products')}
                {s.type === 'about' && (isAr ? 'من نحن' : 'About')}
                {s.type === 'contact' && (isAr ? 'تواصل' : 'Contact')}
              </a>
            ))}
            {settings.allowOrders && (
              <button onClick={() => setShowCart(true)} style={{ position: 'relative', background: settings.primaryColor, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                🛒 {isAr ? 'السلة' : 'Cart'}
                {cartCount > 0 && (
                  <span style={{ position: 'absolute', top: -6, right: isAr ? 'auto' : -6, left: isAr ? -6 : 'auto', background: '#ef4444', color: '#fff', borderRadius: '50%', width: 20, height: 20, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Sections */}
      {visibleSections.map(section => (
        <div key={section.id} id={`section-${section.type}`}>
          {section.type === 'hero' && <HeroSection page={page} isAr={isAr} />}
          {section.type === 'offers' && page.offers.filter(o => o.isActive).length > 0 && <OffersSection page={page} isAr={isAr} />}
          {section.type === 'products' && <ProductsSection page={page} isAr={isAr} onAddToCart={addToCart} />}
          {section.type === 'about' && <AboutSection page={page} isAr={isAr} />}
          {section.type === 'contact' && <ContactSection page={page} isAr={isAr} />}
        </div>
      ))}

      {/* Footer */}
      <footer style={{ background: '#1e293b', color: '#94a3b8', textAlign: 'center', padding: '24px 20px', fontSize: 14 }}>
        <p style={{ margin: 0 }}>{isAr ? settings.footerTextAr : settings.footerText}</p>
        <p style={{ margin: '8px 0 0', color: '#475569', fontSize: 12 }}>Powered by NexaERP</p>
      </footer>

      {/* Cart Drawer */}
      {showCart && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
          <div onClick={() => setShowCart(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
          <div style={{ position: 'absolute', [isAr ? 'left' : 'right']: 0, top: 0, bottom: 0, width: 380, background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '0 0 30px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1e293b' }}>{isAr ? '🛒 سلة التسوق' : '🛒 Cart'}</h3>
              <button onClick={() => setShowCart(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                  <p>{isAr ? 'السلة فارغة' : 'Cart is empty'}</p>
                </div>
              ) : cart.map(item => (
                <div key={item.product.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{isAr ? item.product.nameAr : item.product.name}</p>
                    <p style={{ margin: '2px 0 0', color: settings.primaryColor, fontWeight: 700, fontSize: 15 }}>{(item.product.price * item.qty).toFixed(2)} ر.س</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => updateQty(item.product.id, item.qty - 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                    <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                    <button onClick={() => updateQty(item.product.id, item.qty + 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: settings.primaryColor, color: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div style={{ padding: 16, borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontWeight: 700, fontSize: 16 }}>
                  <span>{isAr ? 'الإجمالي' : 'Total'}</span>
                  <span style={{ color: settings.primaryColor }}>{cartTotal.toFixed(2)} ر.س</span>
                </div>
                <button onClick={() => { setShowCart(false); setShowOrderModal(true) }}
                  style={{ width: '100%', background: settings.primaryColor, color: '#fff', border: 'none', borderRadius: 10, padding: '14px', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: 16, fontWeight: 700 }}>
                  {isAr ? '✅ إتمام الطلب' : '✅ Place Order'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Modal */}
      {showOrderModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={() => setShowOrderModal(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }} />
          <div style={{ position: 'relative', background: '#fff', borderRadius: 16, width: '100%', maxWidth: 480, padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
            {orderSuccess ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
                <h3 style={{ fontSize: 22, fontWeight: 700, color: '#16a34a', margin: '0 0 8px' }}>{isAr ? 'تم إرسال طلبك!' : 'Order Placed!'}</h3>
                <p style={{ color: '#64748b' }}>{isAr ? 'سنتواصل معك قريباً' : 'We will contact you soon'}</p>
              </div>
            ) : (
              <>
                <h3 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 700, color: '#1e293b' }}>{isAr ? '📋 تفاصيل الطلب' : '📋 Order Details'}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>{isAr ? 'الاسم *' : 'Name *'}</label>
                    <input value={orderForm.name} onChange={e => setOrderForm(f => ({ ...f, name: e.target.value }))}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontFamily: 'Cairo,sans-serif', fontSize: 14, boxSizing: 'border-box' }}
                      placeholder={isAr ? 'اسمك الكامل' : 'Your full name'} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>{isAr ? 'رقم الهاتف *' : 'Phone *'}</label>
                    <input value={orderForm.phone} onChange={e => setOrderForm(f => ({ ...f, phone: e.target.value }))}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontFamily: 'Cairo,sans-serif', fontSize: 14, boxSizing: 'border-box' }}
                      placeholder='+966 5X XXX XXXX' />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>{isAr ? 'البريد الإلكتروني' : 'Email'}</label>
                    <input value={orderForm.email} onChange={e => setOrderForm(f => ({ ...f, email: e.target.value }))}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontFamily: 'Cairo,sans-serif', fontSize: 14, boxSizing: 'border-box' }}
                      placeholder='optional' />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>{isAr ? 'ملاحظات' : 'Notes'}</label>
                    <textarea value={orderForm.notes} onChange={e => setOrderForm(f => ({ ...f, notes: e.target.value }))}
                      rows={3} style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontFamily: 'Cairo,sans-serif', fontSize: 14, resize: 'none', boxSizing: 'border-box' }}
                      placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'} />
                  </div>
                </div>
                <div style={{ marginTop: 20, padding: '12px 16px', background: '#f8fafc', borderRadius: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>{isAr ? 'إجمالي الطلب' : 'Order Total'}</span>
                  <span style={{ color: settings.primaryColor, fontSize: 18 }}>{cartTotal.toFixed(2)} ر.س</span>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button onClick={() => setShowOrderModal(false)}
                    style={{ flex: 1, padding: '12px', border: '1px solid #d1d5db', borderRadius: 10, background: '#fff', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: 15 }}>
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button onClick={submitOrder} disabled={!orderForm.name || !orderForm.phone}
                    style={{ flex: 2, padding: '12px', background: (!orderForm.name || !orderForm.phone) ? '#94a3b8' : settings.primaryColor, color: '#fff', border: 'none', borderRadius: 10, cursor: (!orderForm.name || !orderForm.phone) ? 'not-allowed' : 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: 15, fontWeight: 700 }}>
                    {isAr ? '✅ تأكيد الطلب' : '✅ Confirm Order'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Section Components ───────────────────────────────────────────────────────

function HeroSection({ page, isAr }: { page: PublicPage; isAr: boolean }) {
  const { settings } = page
  return (
    <section style={{ background: `linear-gradient(135deg, ${settings.primaryColor}15, ${settings.secondaryColor}25)`, padding: '80px 20px', textAlign: 'center' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {settings.showLogo && <div style={{ fontSize: 72, marginBottom: 16 }}>{settings.logoEmoji}</div>}
        <h1 style={{ fontSize: 42, fontWeight: 800, color: '#1e293b', margin: '0 0 16px', lineHeight: 1.3 }}>
          {isAr ? page.titleAr : page.title}
        </h1>
        <p style={{ fontSize: 18, color: '#475569', margin: '0 0 32px', lineHeight: 1.7 }}>
          {isAr ? page.descriptionAr : page.description}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href='#section-products' style={{ background: settings.primaryColor, color: '#fff', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: 16, display: 'inline-block' }}>
            {isAr ? '🛍️ تصفح المنتجات' : '🛍️ Browse Products'}
          </a>
          {settings.whatsapp && (
            <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target='_blank' rel='noreferrer'
              style={{ background: '#25d366', color: '#fff', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: 16, display: 'inline-block' }}>
              💬 WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

function OffersSection({ page, isAr }: { page: PublicPage; isAr: boolean }) {
  const activeOffers = page.offers.filter(o => o.isActive)
  if (!activeOffers.length) return null
  return (
    <section style={{ padding: '60px 20px', background: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', marginBottom: 8, textAlign: 'center' }}>
          🔥 {isAr ? 'العروض والتخفيضات' : 'Offers & Deals'}
        </h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: 40 }}>{isAr ? 'استمتع بأفضل الأسعار' : 'Enjoy the best prices'}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {activeOffers.map(offer => (
            <div key={offer.id} style={{ background: `linear-gradient(135deg, ${page.settings.primaryColor}, ${page.settings.secondaryColor})`, borderRadius: 16, padding: 24, color: '#fff', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -20, right: isAr ? 'auto' : -20, left: isAr ? -20 : 'auto', width: 100, height: 100, background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
              <div style={{ position: 'absolute', bottom: -30, left: isAr ? 'auto' : -30, right: isAr ? -30 : 'auto', width: 120, height: 120, background: 'rgba(255,255,255,0.08)', borderRadius: '50%' }} />
              <div style={{ position: 'relative' }}>
                <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 8 }}>{offer.discountPercent}%</div>
                <div style={{ fontSize: 11, opacity: 0.85, marginBottom: 12 }}>{isAr ? 'خصم' : 'OFF'}</div>
                <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>{isAr ? offer.titleAr : offer.title}</h3>
                <p style={{ margin: '0 0 16px', opacity: 0.9, fontSize: 14 }}>{isAr ? offer.descriptionAr : offer.description}</p>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {isAr ? 'صالح حتى:' : 'Valid until:'} {new Date(offer.validUntil).toLocaleDateString(isAr ? 'ar-SA' : 'en-US')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProductsSection({ page, isAr, onAddToCart }: { page: PublicPage; isAr: boolean; onAddToCart: (p: PublicPageProduct) => void }) {
  const { settings } = page
  const available = page.products.filter(p => p.isAvailable)
  const featured = available.filter(p => p.isFeatured)
  const others = available.filter(p => !p.isFeatured)

  return (
    <section style={{ padding: '60px 20px', background: '#f8fafc' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', marginBottom: 8, textAlign: 'center' }}>
          🛍️ {isAr ? 'منتجاتنا' : 'Our Products'}
        </h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: 40 }}>{isAr ? 'اختر من أجود المنتجات' : 'Choose from our finest products'}</p>

        {featured.length > 0 && (
          <>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#475569', marginBottom: 16 }}>⭐ {isAr ? 'المنتجات المميزة' : 'Featured Products'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20, marginBottom: 40 }}>
              {featured.map(product => <ProductCard key={product.id} product={product} isAr={isAr} settings={settings} onAdd={() => onAddToCart(product)} />)}
            </div>
          </>
        )}

        {others.length > 0 && (
          <>
            {featured.length > 0 && <h3 style={{ fontSize: 18, fontWeight: 700, color: '#475569', marginBottom: 16 }}>{isAr ? 'جميع المنتجات' : 'All Products'}</h3>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {others.map(product => <ProductCard key={product.id} product={product} isAr={isAr} settings={settings} onAdd={() => onAddToCart(product)} />)}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function ProductCard({ product, isAr, settings, onAdd }: { product: PublicPageProduct; isAr: boolean; settings: PublicPage['settings']; onAdd: () => void }) {
  const hasDiscount = product.originalPrice && product.originalPrice > product.price
  return (
    <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'transform .2s, box-shadow .2s' }}
      onMouseOver={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)' }}
      onMouseOut={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)' }}>
      <div style={{ height: 140, background: `linear-gradient(135deg, ${settings.primaryColor}20, ${settings.secondaryColor}30)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, position: 'relative' }}>
        🛍️
        {hasDiscount && (
          <span style={{ position: 'absolute', top: 10, right: isAr ? 'auto' : 10, left: isAr ? 10 : 'auto', background: '#ef4444', color: '#fff', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
            -{Math.round((1 - product.price / product.originalPrice!) * 100)}%
          </span>
        )}
        {product.isFeatured && (
          <span style={{ position: 'absolute', top: 10, left: isAr ? 'auto' : 10, right: isAr ? 10 : 'auto', background: '#f59e0b', color: '#fff', padding: '3px 8px', borderRadius: 6, fontSize: 11 }}>⭐</span>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: 15, color: '#1e293b' }}>{isAr ? product.nameAr : product.name}</p>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#64748b', lineHeight: 1.4 }}>{isAr ? product.descriptionAr : product.description}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 18, fontWeight: 800, color: settings.primaryColor }}>{product.price.toFixed(2)}</span>
            <span style={{ fontSize: 12, color: '#64748b', marginRight: 4, marginLeft: 4 }}>ر.س</span>
            {hasDiscount && <span style={{ fontSize: 13, color: '#94a3b8', textDecoration: 'line-through' }}>{product.originalPrice!.toFixed(2)}</span>}
          </div>
          <button onClick={onAdd}
            style={{ background: settings.primaryColor, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: 13, fontWeight: 600 }}>
            + {isAr ? 'أضف' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AboutSection({ page, isAr }: { page: PublicPage; isAr: boolean }) {
  const { settings } = page
  return (
    <section style={{ padding: '60px 20px', background: '#fff' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', marginBottom: 16 }}>
          ℹ️ {isAr ? 'من نحن' : 'About Us'}
        </h2>
        <p style={{ fontSize: 17, color: '#475569', lineHeight: 1.8, marginBottom: 40 }}>
          {isAr ? page.descriptionAr : page.description}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { icon: '⭐', label: isAr ? 'جودة عالية' : 'High Quality' },
            { icon: '🚀', label: isAr ? 'توصيل سريع' : 'Fast Delivery' },
            { icon: '💰', label: isAr ? 'أسعار منافسة' : 'Best Prices' },
          ].map(f => (
            <div key={f.label} style={{ padding: 24, background: `${settings.primaryColor}10`, borderRadius: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{f.icon}</div>
              <p style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>{f.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactSection({ page, isAr }: { page: PublicPage; isAr: boolean }) {
  const { settings } = page
  return (
    <section style={{ padding: '60px 20px', background: `${settings.primaryColor}08` }}>
      <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', marginBottom: 32 }}>
          📞 {isAr ? 'تواصل معنا' : 'Contact Us'}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {settings.whatsapp && (
            <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target='_blank' rel='noreferrer'
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fff', borderRadius: 12, textDecoration: 'none', color: '#1e293b', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <span style={{ fontSize: 28 }}>💬</span>
              <div style={{ textAlign: isAr ? 'right' : 'left' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>WhatsApp</p>
                <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>{settings.whatsapp}</p>
              </div>
            </a>
          )}
          {settings.instagram && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <span style={{ fontSize: 28 }}>📸</span>
              <div style={{ textAlign: isAr ? 'right' : 'left' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>Instagram</p>
                <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>{settings.instagram}</p>
              </div>
            </div>
          )}
          {settings.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <span style={{ fontSize: 28 }}>📍</span>
              <div style={{ textAlign: isAr ? 'right' : 'left' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>{isAr ? 'الموقع' : 'Location'}</p>
                <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>{settings.location}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
