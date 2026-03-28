import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, SectionHeader, Btn, Modal } from '@/components/ui'
import type { CommissionPayment } from '@/types'

const COMPANY_ID = 'c1'

export function MarketCommissions() {
  const { lang, commissionSettings, commissionRecords, commissionPayments, payCommissions, addToast } = useAppStore()
  const settings = commissionSettings[COMPANY_ID] ?? { enabled: false, rate: 2.5 }

  const records  = commissionRecords.filter(r => r.companyId === COMPANY_ID)
  const payments = commissionPayments.filter(p => p.companyId === COMPANY_ID)

  // Group records by employee
  const employees = Array.from(new Set(records.map(r => r.employeeId))).map(eid => {
    const emp = records.filter(r => r.employeeId === eid)
    const name = emp[0].employeeName
    const totalSales = emp.reduce((s, r) => s + r.saleAmount, 0)
    const totalEarned = emp.reduce((s, r) => s + r.commissionAmount, 0)
    const totalPaid = payments.filter(p => p.employeeId === eid).reduce((s, p) => s + p.amount, 0)
    const pending = parseFloat((totalEarned - totalPaid).toFixed(2))
    const unpaidRecords = emp.filter(r => !r.paid)
    return { id: eid, name, totalSales, totalEarned, totalPaid, pending, unpaidRecords }
  })

  const grandPending = employees.reduce((s, e) => s + e.pending, 0)
  const grandPaid    = payments.reduce((s, p) => s + p.amount, 0)
  const grandEarned  = employees.reduce((s, e) => s + e.totalEarned, 0)

  // Payment modal
  const [payTarget, setPayTarget] = useState<typeof employees[0] | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMethod, setPayMethod] = useState<'cash' | 'transfer'>('cash')
  const [payNote, setPayNote] = useState('')

  function openPay(emp: typeof employees[0]) {
    setPayTarget(emp)
    setPayAmount(emp.pending.toFixed(2))
    setPayMethod('cash')
    setPayNote('')
  }

  function handlePay() {
    if (!payTarget || !payAmount) return
    payCommissions({
      companyId: COMPANY_ID,
      employeeId: payTarget.id,
      employeeName: payTarget.name,
      amount: parseFloat(payAmount),
      method: payMethod,
      recordIds: payTarget.unpaidRecords.map(r => r.id),
      note: payNote,
    })
    addToast('success', lang === 'ar'
      ? `تم دفع ${payAmount} SAR لـ ${payTarget.name} (${payMethod === 'cash' ? 'نقداً' : 'تحويل'})`
      : `Paid ${payAmount} SAR to ${payTarget.name} (${payMethod})`)
    setPayTarget(null)
  }

  if (!settings.enabled) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>💤</div>
        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>
          {lang === 'ar' ? 'نظام العمولات غير مفعّل' : 'Commission system is disabled'}
        </div>
        <div style={{ fontSize: '0.85rem' }}>
          {lang === 'ar' ? 'يمكن تفعيله من مدير النظام في لوحة الإدارة' : 'Enable it from the system admin panel'}
        </div>
      </div>
    )
  }

  return (
    <div>
      <SectionHeader title={`💰 ${lang === 'ar' ? 'عمولات الموظفين' : 'Employee Commissions'}`}>
        <span style={{ fontSize: '0.82rem', color: 'var(--success)', background: 'rgba(63,185,80,0.12)', padding: '3px 10px', borderRadius: 99, fontWeight: 600 }}>
          ● {lang === 'ar' ? `نسبة العمولة: ${settings.rate}%` : `Commission Rate: ${settings.rate}%`}
        </span>
      </SectionHeader>

      {/* Summary */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي المكتسب' : 'Total Earned'}   value={`${grandEarned.toFixed(2)} SAR`} />
        <StatCard icon="✅" label={lang === 'ar' ? 'تم دفعه'         : 'Total Paid'}    value={`${grandPaid.toFixed(2)} SAR`} />
        <StatCard icon="⏳" label={lang === 'ar' ? 'معلّق للدفع'     : 'Pending'}       value={`${grandPending.toFixed(2)} SAR`} />
        <StatCard icon="📄" label={lang === 'ar' ? 'عدد السجلات'     : 'Records'}       value={records.length} />
      </div>

      {/* Employee table */}
      <Card title={lang === 'ar' ? 'تفصيل العمولات بالموظف' : 'Commission by Employee'}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'الموظف' : 'Employee'}</th>
                <th>{lang === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</th>
                <th>{lang === 'ar' ? 'العمولة المكتسبة' : 'Earned'}</th>
                <th>{lang === 'ar' ? 'المدفوع' : 'Paid'}</th>
                <th>{lang === 'ar' ? 'المعلّق' : 'Pending'}</th>
                <th>{lang === 'ar' ? 'الإجراء' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id}>
                  <td style={{ fontWeight: 600 }}>{emp.name}</td>
                  <td className="mono">{emp.totalSales.toFixed(2)}</td>
                  <td className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>{emp.totalEarned.toFixed(2)}</td>
                  <td className="mono" style={{ color: 'var(--success)' }}>{emp.totalPaid.toFixed(2)}</td>
                  <td>
                    <span className="mono" style={{ fontWeight: 700, color: emp.pending > 0 ? 'var(--warning)' : 'var(--muted)' }}>
                      {emp.pending.toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <Btn size="sm" variant={emp.pending > 0 ? 'success' : 'ghost'} disabled={emp.pending <= 0} onClick={() => openPay(emp)}>
                      💳 {lang === 'ar' ? 'دفع' : 'Pay'}
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detailed records */}
      <Card title={lang === 'ar' ? 'سجل العمولات التفصيلي' : 'Detailed Commission Log'} style={{ marginTop: 20 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'الموظف' : 'Employee'}</th>
                <th>{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice'}</th>
                <th>{lang === 'ar' ? 'المبيعة' : 'Sale'}</th>
                <th>{lang === 'ar' ? 'النسبة' : 'Rate'}</th>
                <th>{lang === 'ar' ? 'العمولة' : 'Commission'}</th>
                <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th>{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id}>
                  <td>{r.employeeName}</td>
                  <td className="mono" style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.invoiceId}</td>
                  <td className="mono">{r.saleAmount.toFixed(2)}</td>
                  <td className="mono" style={{ color: 'var(--muted)' }}>{r.rate}%</td>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{r.commissionAmount.toFixed(2)}</td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{new Date(r.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>
                    <span className={`badge ${r.paid ? 'badge-success' : 'badge-warning'}`}>
                      {r.paid ? (lang === 'ar' ? '✓ مدفوع' : '✓ Paid') : (lang === 'ar' ? '⏳ معلّق' : '⏳ Pending')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payment history */}
      {payments.length > 0 && (
        <Card title={lang === 'ar' ? 'سجل المدفوعات' : 'Payment History'} style={{ marginTop: 20 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'ar' ? 'الموظف' : 'Employee'}</th>
                  <th>{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  <th>{lang === 'ar' ? 'الطريقة' : 'Method'}</th>
                  <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th>{lang === 'ar' ? 'ملاحظة' : 'Note'}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.employeeName}</td>
                    <td className="mono" style={{ color: 'var(--success)', fontWeight: 700 }}>{p.amount.toFixed(2)} SAR</td>
                    <td><span className={`badge ${p.method === 'cash' ? 'badge-success' : 'badge-info'}`}>{p.method === 'cash' ? (lang === 'ar' ? '💵 نقداً' : '💵 Cash') : (lang === 'ar' ? '📲 تحويل' : '📲 Transfer')}</span></td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{new Date(p.createdAt).toLocaleDateString('ar-SA')}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pay modal */}
      <Modal open={!!payTarget} onClose={() => setPayTarget(null)}
        title={lang === 'ar' ? `دفع عمولة — ${payTarget?.name}` : `Pay Commission — ${payTarget?.name}`}
        footer={<><Btn variant="secondary" onClick={() => setPayTarget(null)}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Btn><Btn variant="success" onClick={handlePay} disabled={!payAmount}>{lang === 'ar' ? '✓ تأكيد الدفع' : '✓ Confirm Payment'}</Btn></>}>
        {payTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 12, background: 'var(--s3)', borderRadius: 'var(--r-sm)', fontSize: '0.82rem' }}>
              <div><div style={{ color: 'var(--muted)', marginBottom: 2 }}>{lang === 'ar' ? 'العمولة المعلّقة' : 'Pending'}</div><div className="mono" style={{ fontWeight: 800, color: 'var(--warning)' }}>{payTarget.pending.toFixed(2)} SAR</div></div>
              <div><div style={{ color: 'var(--muted)', marginBottom: 2 }}>{lang === 'ar' ? 'عدد السجلات' : 'Records'}</div><div className="mono" style={{ fontWeight: 700 }}>{payTarget.unpaidRecords.length}</div></div>
            </div>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {lang === 'ar' ? 'المبلغ المدفوع' : 'Amount to Pay'}
              <input className="input mono" type="number" style={{ marginTop: 5, fontSize: '1.1rem', fontWeight: 700 }} value={payAmount} onChange={e => setPayAmount(e.target.value)} />
            </label>
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 8 }}>{lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {(['cash', 'transfer'] as const).map(m => (
                  <button key={m} onClick={() => setPayMethod(m)}
                    style={{ padding: '10px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.85rem', border: `1px solid ${payMethod === m ? 'var(--accent)' : 'var(--border)'}`, background: payMethod === m ? 'var(--accent-bg)' : 'var(--s3)', color: payMethod === m ? 'var(--accent)' : 'var(--muted)', transition: 'all 0.15s' }}>
                    {m === 'cash' ? '💵 ' : '📲 '}{lang === 'ar' ? (m === 'cash' ? 'درج النقدية' : 'تحويل بنكي') : (m === 'cash' ? 'Cash Drawer' : 'Bank Transfer')}
                  </button>
                ))}
              </div>
            </div>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {lang === 'ar' ? 'ملاحظة (اختياري)' : 'Note (optional)'}
              <input className="input" style={{ marginTop: 5 }} placeholder={lang === 'ar' ? 'مثال: تسوية نهاية الوردية...' : 'e.g. End of shift settlement...'} value={payNote} onChange={e => setPayNote(e.target.value)} />
            </label>
          </div>
        )}
      </Modal>
    </div>
  )
}
