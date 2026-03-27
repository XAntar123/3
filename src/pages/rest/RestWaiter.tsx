import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { Card, Btn, SectionHeader } from '@/components/ui'
import { MOCK_MENU_ITEMS, MOCK_TABLES } from '@/data/mockData'
import type { MenuItem, Table } from '@/types'

export function RestWaiter() {
  const { lang } = useAppStore()
  const t = useT(lang)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [orderItems, setOrderItems] = useState<{ item: MenuItem; qty: number }[]>([])
  const [step, setStep] = useState<'table' | 'menu' | 'confirm'>('table')
  const [submitted, setSubmitted] = useState(false)

  const availableTables = MOCK_TABLES.filter(tbl => tbl.status === 'available')

  const MENU_CATEGORIES = ['main', 'appetizer', 'salad', 'side', 'drink', 'dessert']
  const CAT_LABELS: Record<string, { ar: string; en: string }> = {
    main: { ar: 'الرئيسية', en: 'Main' }, appetizer: { ar: 'مقبلات', en: 'Appetizers' },
    salad: { ar: 'سلطات', en: 'Salads' }, side: { ar: 'مرافقات', en: 'Sides' },
    drink: { ar: 'مشروبات', en: 'Drinks' }, dessert: { ar: 'حلويات', en: 'Desserts' },
  }

  function addItem(item: MenuItem) {
    const existing = orderItems.find(i => i.item.id === item.id)
    if (existing) {
      setOrderItems(orderItems.map(i => i.item.id === item.id ? { ...i, qty: i.qty + 1 } : i))
    } else {
      setOrderItems([...orderItems, { item, qty: 1 }])
    }
  }

  function removeItem(itemId: string) {
    setOrderItems(orderItems.filter(i => i.item.id !== itemId))
  }

  const orderTotal = orderItems.reduce((s, i) => s + i.item.price * i.qty, 0)

  function handleSubmit() {
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setStep('table')
      setSelectedTable(null)
      setOrderItems([])
    }, 2000)
  }

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16 }}>
        <div style={{ fontSize: '4rem' }}>✅</div>
        <h2 style={{ fontWeight: 800, fontSize: '1.3rem' }}>
          {lang === 'ar' ? 'تم إرسال الطلبية إلى المطبخ!' : 'Order sent to kitchen!'}
        </h2>
        <p style={{ color: 'var(--muted)' }}>
          {lang === 'ar' ? `طاولة ${selectedTable?.number} — ${orderTotal} ريال` : `Table ${selectedTable?.number} — ${orderTotal} SAR`}
        </p>
      </div>
    )
  }

  return (
    <div>
      <SectionHeader title={`🛎️ ${t('waiter')}`} />

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['table', 'menu', 'confirm'].map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: step === s ? 'var(--accent)' : step === 'confirm' && i < 2 ? 'var(--success)' : 'var(--s3)',
              color: step === s ? '#fff' : 'var(--muted)', fontWeight: 700, fontSize: '0.78rem',
            }}>
              {step === 'confirm' && i < 2 ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: '0.78rem', color: step === s ? 'var(--accent)' : 'var(--muted)', fontWeight: step === s ? 700 : 400 }}>
              {s === 'table' ? (lang === 'ar' ? 'اختر طاولة' : 'Select Table') :
               s === 'menu' ? (lang === 'ar' ? 'اختر أصناف' : 'Choose Items') :
               (lang === 'ar' ? 'تأكيد' : 'Confirm')}
            </span>
            {i < 2 && <span style={{ color: 'var(--border)' }}>→</span>}
          </div>
        ))}
      </div>

      {/* Step: Select Table */}
      {step === 'table' && (
        <div>
          <h3 style={{ marginBottom: 16, fontSize: '0.9rem', color: 'var(--muted)' }}>
            {lang === 'ar' ? 'الطاولات المتاحة:' : 'Available Tables:'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12 }}>
            {availableTables.map(tbl => (
              <div
                key={tbl.id}
                onClick={() => { setSelectedTable(tbl); setStep('menu') }}
                style={{
                  padding: '20px 12px', textAlign: 'center',
                  background: 'var(--s2)', border: '2px solid var(--border)',
                  borderRadius: 'var(--r-md)', cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>🪑</div>
                <div style={{ fontWeight: 700 }}>{lang === 'ar' ? 'طاولة' : 'Table'} {tbl.number}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>
                  {tbl.capacity} {lang === 'ar' ? 'أشخاص' : 'pax'}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: 2 }}>{tbl.section}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step: Menu */}
      {step === 'menu' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
          <div>
            <div style={{ marginBottom: 12, padding: '8px 14px', background: 'var(--accent-bg)', border: '1px solid var(--accent)', borderRadius: 'var(--r-sm)', fontSize: '0.875rem' }}>
              🪑 {lang === 'ar' ? 'طاولة' : 'Table'} {selectedTable?.number} — {selectedTable?.section}
            </div>
            {MENU_CATEGORIES.map(cat => {
              const items = MOCK_MENU_ITEMS.filter(m => m.category === cat && m.available)
              if (!items.length) return null
              return (
                <div key={cat} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>
                    {lang === 'ar' ? CAT_LABELS[cat].ar : CAT_LABELS[cat].en}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
                    {items.map(m => {
                      const inOrder = orderItems.find(i => i.item.id === m.id)
                      return (
                        <div
                          key={m.id}
                          onClick={() => addItem(m)}
                          style={{
                            padding: '10px 12px', background: inOrder ? 'var(--accent-bg)' : 'var(--s2)',
                            border: `1px solid ${inOrder ? 'var(--accent)' : 'var(--border)'}`,
                            borderRadius: 'var(--r-sm)', cursor: 'pointer', transition: 'all 0.15s',
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 4 }}>
                            {lang === 'ar' ? m.nameAr : m.name}
                            {inOrder && <span style={{ color: 'var(--accent)', marginInlineStart: 6 }}>×{inOrder.qty}</span>}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                            <span className="mono" style={{ color: 'var(--accent)' }}>{m.price} SAR</span>
                            <span style={{ color: 'var(--muted)' }}>⏱ {m.preparationTime}m</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <Card title={lang === 'ar' ? `سلة الطلب (${orderItems.length})` : `Order (${orderItems.length})`}>
            {orderItems.length === 0
              ? <div style={{ color: 'var(--muted)', textAlign: 'center', padding: 24, fontSize: '0.85rem' }}>
                  {lang === 'ar' ? 'اختر أصنافاً من القائمة' : 'Select items from menu'}
                </div>
              : orderItems.map(i => (
                  <div key={i.item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                    <span>{lang === 'ar' ? i.item.nameAr : i.item.name} ×{i.qty}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ color: 'var(--accent)' }}>{i.item.price * i.qty}</span>
                      <button onClick={() => removeItem(i.item.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>✕</button>
                    </div>
                  </div>
                ))
            }
            {orderItems.length > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, padding: '10px 0', marginTop: 4 }}>
                  <span>{t('total')}</span>
                  <span className="mono" style={{ color: 'var(--accent)' }}>{orderTotal} SAR</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn variant="secondary" size="sm" style={{ flex: 1 }} onClick={() => setStep('table')}>←</Btn>
                  <Btn size="sm" style={{ flex: 2 }} onClick={() => setStep('confirm')}>{lang === 'ar' ? 'تأكيد ←' : 'Review →'}</Btn>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Step: Confirm */}
      {step === 'confirm' && (
        <Card style={{ maxWidth: 480, margin: '0 auto' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
            {lang === 'ar' ? 'تأكيد الطلبية' : 'Confirm Order'}
          </h3>
          <div style={{ padding: '10px 14px', background: 'var(--accent-bg)', borderRadius: 'var(--r-sm)', marginBottom: 16, fontSize: '0.875rem' }}>
            🪑 {lang === 'ar' ? 'طاولة' : 'Table'} {selectedTable?.number} — {selectedTable?.section}
          </div>
          {orderItems.map(i => (
            <div key={i.item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px dashed var(--border)', fontSize: '0.875rem' }}>
              <span>×{i.qty} {lang === 'ar' ? i.item.nameAr : i.item.name}</span>
              <span className="mono" style={{ color: 'var(--accent)' }}>{i.item.price * i.qty} SAR</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', padding: '12px 0', marginTop: 4 }}>
            <span>{t('total')}</span>
            <span className="mono" style={{ color: 'var(--accent)' }}>{orderTotal} SAR</span>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <Btn variant="secondary" style={{ flex: 1 }} onClick={() => setStep('menu')}>← {t('back')}</Btn>
            <Btn variant="success" style={{ flex: 2 }} onClick={handleSubmit}>
              🚀 {lang === 'ar' ? 'إرسال للمطبخ' : 'Send to Kitchen'}
            </Btn>
          </div>
        </Card>
      )}
    </div>
  )
}
