import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, SectionHeader, Btn, StatCard } from '@/components/ui'
import { MOCK_PRODUCTS } from '@/data/mockData'

export function MarketExpiry() {
  const { lang } = useAppStore()

  const today = new Date()
  const in30Days = new Date(today.getTime() + 30 * 86400000)
  const in7Days = new Date(today.getTime() + 7 * 86400000)

  const productsWithExpiry = MOCK_PRODUCTS.filter(p => p.expiryDate).map(p => {
    const expDate = new Date(p.expiryDate!)
    const daysLeft = Math.ceil((expDate.getTime() - today.getTime()) / 86400000)
    return { ...p, expiryDateObj: expDate, daysLeft }
  }).sort((a, b) => a.daysLeft - b.daysLeft)

  const expired = productsWithExpiry.filter(p => p.daysLeft <= 0)
  const critial = productsWithExpiry.filter(p => p.daysLeft > 0 && p.daysLeft <= 7)
  const warning = productsWithExpiry.filter(p => p.daysLeft > 7 && p.daysLeft <= 30)
  const ok = productsWithExpiry.filter(p => p.daysLeft > 30)

  function getRowStyle(daysLeft: number) {
    if (daysLeft <= 0) return { background: 'rgba(248,81,73,0.06)' }
    if (daysLeft <= 7) return { background: 'rgba(248,81,73,0.03)' }
    if (daysLeft <= 30) return { background: 'rgba(210,153,34,0.04)' }
    return {}
  }

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'تواريخ الانتهاء' : 'Expiry Dates'}
        action={<Btn variant="secondary" size="sm">📊 {lang === 'ar' ? 'تصدير تقرير' : 'Export Report'}</Btn>}
      />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="🚫" label={lang === 'ar' ? 'منتهية الصلاحية' : 'Expired'} value={expired.length} />
        <StatCard icon="🔴" label={lang === 'ar' ? 'تنتهي خلال 7 أيام' : 'Expires in 7 days'} value={critial.length} />
        <StatCard icon="🟡" label={lang === 'ar' ? 'تنتهي خلال 30 يوم' : 'Expires in 30 days'} value={warning.length} />
        <StatCard icon="🟢" label={lang === 'ar' ? 'سليمة' : 'Good'} value={ok.length} />
      </div>

      <Card title={lang === 'ar' ? 'قائمة المنتجات بحسب الصلاحية' : 'Products by Expiry'}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                <th>{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                <th>{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
                <th>{lang === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'}</th>
                <th>{lang === 'ar' ? 'المتبقي' : 'Days Left'}</th>
                <th>{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th>{lang === 'ar' ? 'إجراء' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {productsWithExpiry.map(p => (
                <tr key={p.id} style={getRowStyle(p.daysLeft)}>
                  <td style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</td>
                  <td><span className="badge badge-muted">{p.category}</span></td>
                  <td className="mono">{p.stock} {p.unit}</td>
                  <td style={{ fontSize: '0.82rem' }}>{p.expiryDate}</td>
                  <td>
                    <span className="mono" style={{
                      fontWeight: 700,
                      color: p.daysLeft <= 0 ? 'var(--danger)' : p.daysLeft <= 7 ? 'var(--danger)' : p.daysLeft <= 30 ? 'var(--warning)' : 'var(--success)',
                    }}>
                      {p.daysLeft <= 0 ? (lang === 'ar' ? 'منتهية!' : 'Expired!') : `${p.daysLeft} ${lang === 'ar' ? 'يوم' : 'd'}`}
                    </span>
                  </td>
                  <td>
                    {p.daysLeft <= 0
                      ? <span className="badge badge-danger">{lang === 'ar' ? 'منتهية' : 'Expired'}</span>
                      : p.daysLeft <= 7
                      ? <span className="badge badge-danger">{lang === 'ar' ? 'حرج' : 'Critical'}</span>
                      : p.daysLeft <= 30
                      ? <span className="badge badge-warning">{lang === 'ar' ? 'تحذير' : 'Warning'}</span>
                      : <span className="badge badge-success">{lang === 'ar' ? 'سليم' : 'Good'}</span>
                    }
                  </td>
                  <td>
                    {p.daysLeft <= 30 && (
                      <Btn variant="danger" size="sm">
                        {lang === 'ar' ? 'عرض خاص' : 'Discount'}
                      </Btn>
                    )}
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
