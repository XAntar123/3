import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, StatCard, SectionHeader, Btn } from '@/components/ui'
import { WEEKLY_SALES } from '@/data/mockData'

const COMPANY_ID = 'c1'

const TRANSACTIONS = [
  { id: 't1', date: '2025-01-14', type: 'income', desc: 'مبيعات يومية', amount: 12500, balance: 87400 },
  { id: 't2', date: '2025-01-14', type: 'expense', desc: 'مشتريات موردين', amount: -4200, balance: 74900 },
  { id: 't3', date: '2025-01-13', type: 'income', desc: 'مبيعات يومية', amount: 9800, balance: 79100 },
  { id: 't4', date: '2025-01-13', type: 'expense', desc: 'رواتب موظفين', amount: -8500, balance: 69300 },
  { id: 't5', date: '2025-01-12', type: 'income', desc: 'مبيعات يومية', amount: 11200, balance: 77800 },
  { id: 't6', date: '2025-01-12', type: 'expense', desc: 'إيجار المحل', amount: -6000, balance: 66600 },
  { id: 't7', date: '2025-01-11', type: 'income', desc: 'مبيعات يومية', amount: 10400, balance: 72600 },
]

export function MarketAccounting() {
  const { lang, commissionPayments } = useAppStore()
  const [filterType, setFilterType] = useState('all')
  const myCommPayments = commissionPayments.filter(p => p.companyId === COMPANY_ID)

  const totalIncome = WEEKLY_SALES.reduce((s, d) => s + d.value, 0)
  const totalExpenses = 18700
  const netProfit = totalIncome - totalExpenses

  const filtered = TRANSACTIONS.filter(t => filterType === 'all' || t.type === filterType)

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'المحاسبة والمالية' : 'Accounting & Finance'}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" size="sm">📊 {lang === 'ar' ? 'تصدير' : 'Export'}</Btn>
            <Btn size="sm">+ {lang === 'ar' ? 'قيد جديد' : 'New Entry'}</Btn>
          </div>
        }
      />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 24, gap: 16 }}>
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'} value={`${(totalIncome / 1000).toFixed(1)}k`} change="8%" up />
        <StatCard icon="💸" label={lang === 'ar' ? 'إجمالي المصاريف' : 'Total Expenses'} value={`${(totalExpenses / 1000).toFixed(1)}k`} change="3%" />
        <StatCard icon="📈" label={lang === 'ar' ? 'صافي الربح' : 'Net Profit'} value={`${(netProfit / 1000).toFixed(1)}k`} change="12%" up />
        <StatCard icon="💳" label={lang === 'ar' ? 'الرصيد الحالي' : 'Current Balance'} value="87.4k" change="5%" up />
      </div>

      <Card>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['all', 'income', 'expense'].map(type => (
            <button
              key={type}
              className={`chip ${filterType === type ? 'active' : ''}`}
              onClick={() => setFilterType(type)}
            >
              {type === 'all' ? (lang === 'ar' ? 'الكل' : 'All') :
               type === 'income' ? (lang === 'ar' ? '💰 دخل' : '💰 Income') :
               (lang === 'ar' ? '💸 مصروف' : '💸 Expense')}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th>{lang === 'ar' ? 'النوع' : 'Type'}</th>
                <th>{lang === 'ar' ? 'الوصف' : 'Description'}</th>
                <th>{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                <th>{lang === 'ar' ? 'الرصيد' : 'Balance'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id}>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{tx.date}</td>
                  <td>
                    <span className={`badge ${tx.type === 'income' ? 'badge-success' : 'badge-danger'}`}>
                      {tx.type === 'income'
                        ? (lang === 'ar' ? '↑ دخل' : '↑ Income')
                        : (lang === 'ar' ? '↓ مصروف' : '↓ Expense')}
                    </span>
                  </td>
                  <td>{tx.desc}</td>
                  <td className="mono" style={{ color: tx.type === 'income' ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
                    {tx.type === 'income' ? '+' : ''}{tx.amount.toLocaleString()}
                  </td>
                  <td className="mono" style={{ color: 'var(--accent)' }}>
                    {tx.balance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Commission Payments Section */}
      {myCommPayments.length > 0 && (
        <Card title={`💰 ${lang === 'ar' ? 'مدفوعات العمولات' : 'Commission Payments'}`} style={{ marginTop: 20 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th>{lang === 'ar' ? 'الموظف' : 'Employee'}</th>
                  <th>{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  <th>{lang === 'ar' ? 'الطريقة' : 'Method'}</th>
                  <th>{lang === 'ar' ? 'ملاحظة' : 'Note'}</th>
                </tr>
              </thead>
              <tbody>
                {myCommPayments.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{new Date(p.createdAt).toLocaleDateString('ar-SA')}</td>
                    <td style={{ fontWeight: 600 }}>{p.employeeName}</td>
                    <td className="mono" style={{ color: 'var(--danger)', fontWeight: 700 }}>-{p.amount.toFixed(2)}</td>
                    <td><span className={`badge ${p.method === 'cash' ? 'badge-success' : 'badge-info'}`}>{p.method === 'cash' ? (lang === 'ar' ? '💵 نقداً' : '💵 Cash') : (lang === 'ar' ? '📲 تحويل' : '📲 Transfer')}</span></td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
