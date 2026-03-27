import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, Card, Btn, Badge, StatCard } from '@/components/ui'
import { MOCK_EMPLOYEES } from '@/data/mockData'
import type { EmployeeStatus } from '@/types'

const STATUS_VARIANT: Record<EmployeeStatus, 'success' | 'warning' | 'danger'> = {
  active: 'success', on_leave: 'warning', terminated: 'danger',
}
const STATUS_LABELS: Record<EmployeeStatus, { ar: string; en: string }> = {
  active: { ar: 'نشط', en: 'Active' },
  on_leave: { ar: 'إجازة', en: 'On Leave' },
  terminated: { ar: 'منتهي', en: 'Terminated' },
}

export function MarketHR() {
  const { lang } = useAppStore()
  const [filter, setFilter] = useState<'all' | EmployeeStatus>('all')

  const filtered = MOCK_EMPLOYEES.filter(e => filter === 'all' || e.status === filter)
  const totalSalaries = MOCK_EMPLOYEES.filter(e => e.status !== 'terminated').reduce((s, e) => s + e.salary, 0)

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'الموارد البشرية' : 'Human Resources'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'موظف جديد' : 'New Employee'}</Btn>}
      />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="👥" label={lang === 'ar' ? 'إجمالي الموظفين' : 'Total Employees'} value={MOCK_EMPLOYEES.length} />
        <StatCard icon="✅" label={lang === 'ar' ? 'نشطون' : 'Active'} value={MOCK_EMPLOYEES.filter(e => e.status === 'active').length} />
        <StatCard icon="🏖️" label={lang === 'ar' ? 'في إجازة' : 'On Leave'} value={MOCK_EMPLOYEES.filter(e => e.status === 'on_leave').length} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي الرواتب' : 'Total Salaries'} value={`${(totalSalaries / 1000).toFixed(1)}k`} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['all', 'active', 'on_leave', 'terminated'] as const).map(s => (
          <button
            key={s}
            className={`chip ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : (lang === 'ar' ? STATUS_LABELS[s as EmployeeStatus].ar : STATUS_LABELS[s as EmployeeStatus].en)}
          </button>
        ))}
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                <th>{lang === 'ar' ? 'المنصب' : 'Role'}</th>
                <th>{lang === 'ar' ? 'القسم' : 'Department'}</th>
                <th>{lang === 'ar' ? 'الراتب' : 'Salary'}</th>
                <th>{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th>{lang === 'ar' ? 'تاريخ التوظيف' : 'Hired'}</th>
                <th>{lang === 'ar' ? 'الهاتف' : 'Phone'}</th>
                <th>{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 600 }}>{e.name}</td>
                  <td>{e.role}</td>
                  <td><Badge variant="info">{e.department}</Badge></td>
                  <td className="mono" style={{ color: 'var(--success)' }}>
                    {e.salary.toLocaleString()}
                  </td>
                  <td>
                    <Badge variant={STATUS_VARIANT[e.status]}>
                      {lang === 'ar' ? STATUS_LABELS[e.status].ar : STATUS_LABELS[e.status].en}
                    </Badge>
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{e.joinedAt}</td>
                  <td className="mono" style={{ fontSize: '0.82rem' }}>{e.phone}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="ghost" size="sm">✏️</Btn>
                      <Btn variant="outline" size="sm">{lang === 'ar' ? 'راتب' : 'Pay'}</Btn>
                    </div>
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
