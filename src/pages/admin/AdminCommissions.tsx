import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, SectionHeader } from '@/components/ui'
import { MOCK_COMPANIES } from '@/data/mockData'

export function AdminCommissions() {
  const { lang, commissionSettings, setCommissionSettings, commissionRecords, commissionPayments, addToast } = useAppStore()
  const [editRates, setEditRates] = useState<Record<string, string>>({})

  const totalPending = commissionRecords.filter(r => !r.paid).reduce((s, r) => s + r.commissionAmount, 0)
  const totalPaid    = commissionPayments.reduce((s, p) => s + p.amount, 0)
  const enabledCount = Object.values(commissionSettings).filter(s => s.enabled).length

  function toggleCompany(id: string) {
    const cur = commissionSettings[id] ?? { enabled: false, rate: 2.5 }
    setCommissionSettings(id, { ...cur, enabled: !cur.enabled })
    addToast('success', lang === 'ar'
      ? `${!cur.enabled ? 'تم تفعيل' : 'تم إلغاء'} العمولة لـ ${MOCK_COMPANIES.find(c => c.id === id)?.name}`
      : `Commission ${!cur.enabled ? 'enabled' : 'disabled'} for ${MOCK_COMPANIES.find(c => c.id === id)?.name}`)
  }

  function saveRate(id: string) {
    const val = parseFloat(editRates[id] ?? '')
    if (isNaN(val) || val < 0 || val > 50) return
    const cur = commissionSettings[id] ?? { enabled: false, rate: 2.5 }
    setCommissionSettings(id, { ...cur, rate: val })
    setEditRates(prev => { const n = { ...prev }; delete n[id]; return n })
    addToast('success', lang === 'ar' ? `تم تحديث نسبة العمولة إلى ${val}%` : `Rate updated to ${val}%`)
  }

  return (
    <div>
      <SectionHeader title={`💰 ${lang === 'ar' ? 'إدارة نظام العمولات' : 'Commission Management'}`} />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="🏢" label={lang === 'ar' ? 'شركات مفعّلة' : 'Enabled Companies'} value={enabledCount} />
        <StatCard icon="📄" label={lang === 'ar' ? 'سجلات العمولة' : 'Total Records'} value={commissionRecords.length} />
        <StatCard icon="⏳" label={lang === 'ar' ? 'معلّق للدفع' : 'Pending Payments'} value={`${totalPending.toFixed(2)} SAR`} />
        <StatCard icon="✅" label={lang === 'ar' ? 'إجمالي المدفوع' : 'Total Paid'} value={`${totalPaid.toFixed(2)} SAR`} />
      </div>

      <Card title={lang === 'ar' ? 'إعدادات العمولة لكل شركة' : 'Commission Settings per Company'}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'الشركة' : 'Company'}</th>
                <th>{lang === 'ar' ? 'النوع' : 'Type'}</th>
                <th>{lang === 'ar' ? 'التفعيل' : 'Enabled'}</th>
                <th>{lang === 'ar' ? 'نسبة العمولة' : 'Rate %'}</th>
                <th>{lang === 'ar' ? 'العمولات المعلّقة' : 'Pending'}</th>
                <th>{lang === 'ar' ? 'المدفوع' : 'Paid'}</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_COMPANIES.map(company => {
                const cfg = commissionSettings[company.id] ?? { enabled: false, rate: 2.5 }
                const pending = commissionRecords.filter(r => r.companyId === company.id && !r.paid).reduce((s, r) => s + r.commissionAmount, 0)
                const paid    = commissionPayments.filter(p => p.companyId === company.id).reduce((s, p) => s + p.amount, 0)
                const isEditing = editRates[company.id] !== undefined
                return (
                  <tr key={company.id}>
                    <td style={{ fontWeight: 600 }}>{company.name}</td>
                    <td><span className={`badge ${company.type === 'market' ? 'badge-success' : company.type === 'restaurant' ? 'badge-warning' : 'badge-primary'}`}>{company.type === 'market' ? '🛒' : company.type === 'restaurant' ? '🍽️' : '🏪'} {company.type}</span></td>
                    <td>
                      <button onClick={() => toggleCompany(company.id)} style={{
                        width: 44, height: 24, borderRadius: 99, border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s',
                        background: cfg.enabled ? 'var(--success)' : 'var(--border)',
                      }}>
                        <span style={{ position: 'absolute', top: 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s, right 0.2s', [lang === 'ar' ? 'right' : 'left']: cfg.enabled ? 3 : 23 }} />
                      </button>
                    </td>
                    <td>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input className="input mono" type="number" style={{ width: 70, padding: '3px 8px', fontSize: '0.85rem' }} value={editRates[company.id]} onChange={e => setEditRates(prev => ({ ...prev, [company.id]: e.target.value }))} />
                          <button onClick={() => saveRate(company.id)} style={{ background: 'var(--success)', border: 'none', borderRadius: 4, color: '#fff', cursor: 'pointer', padding: '3px 8px', fontSize: '0.75rem' }}>✓</button>
                          <button onClick={() => setEditRates(prev => { const n = { ...prev }; delete n[company.id]; return n })} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.9rem' }}>✕</button>
                        </div>
                      ) : (
                        <span onClick={() => cfg.enabled && setEditRates(prev => ({ ...prev, [company.id]: String(cfg.rate) }))}
                          className="mono" style={{ fontWeight: 700, color: cfg.enabled ? 'var(--accent)' : 'var(--muted)', cursor: cfg.enabled ? 'pointer' : 'default', textDecoration: cfg.enabled ? 'underline dotted' : 'none' }}>
                          {cfg.rate}%
                        </span>
                      )}
                    </td>
                    <td className="mono" style={{ color: pending > 0 ? 'var(--warning)' : 'var(--muted)', fontWeight: pending > 0 ? 700 : 400 }}>{pending.toFixed(2)}</td>
                    <td className="mono" style={{ color: paid > 0 ? 'var(--success)' : 'var(--muted)' }}>{paid.toFixed(2)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Global commission log */}
      <Card title={lang === 'ar' ? 'آخر سجلات العمولة' : 'Recent Commission Records'} style={{ marginTop: 20 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>{lang === 'ar' ? 'الشركة' : 'Company'}</th><th>{lang === 'ar' ? 'الموظف' : 'Employee'}</th><th>{lang === 'ar' ? 'الفاتورة' : 'Invoice'}</th><th>{lang === 'ar' ? 'المبيعة' : 'Sale'}</th><th>{lang === 'ar' ? 'العمولة' : 'Comm.'}</th><th>{lang === 'ar' ? 'الحالة' : 'Status'}</th></tr></thead>
            <tbody>
              {commissionRecords.slice(0, 10).map(r => (
                <tr key={r.id}>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{MOCK_COMPANIES.find(c => c.id === r.companyId)?.name}</td>
                  <td>{r.employeeName}</td>
                  <td className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{r.invoiceId}</td>
                  <td className="mono">{r.saleAmount.toFixed(2)}</td>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{r.commissionAmount.toFixed(2)}</td>
                  <td><span className={`badge ${r.paid ? 'badge-success' : 'badge-warning'}`}>{r.paid ? (lang === 'ar' ? '✓ مدفوع' : '✓ Paid') : (lang === 'ar' ? '⏳ معلّق' : '⏳ Pending')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
