import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { SectionHeader, Card, Btn, Badge, StatCard } from '@/components/ui'
import { MOCK_EMPLOYEES } from '@/data/mockData'

const REST_EMPLOYEES = [
  { id: 're1', name: 'ليلى النادلة', role: 'نادلة', department: 'الصالة', salary: 4200, status: 'active' as const, joinedAt: '2023-03-15', phone: '0561111111' },
  { id: 're2', name: 'حسن الطباخ', role: 'طباخ رئيسي', department: 'المطبخ', salary: 6500, status: 'active' as const, joinedAt: '2022-09-01', phone: '0562222222' },
  { id: 're3', name: 'ياسر السائق', role: 'سائق توصيل', department: 'التوصيل', salary: 3800, status: 'active' as const, joinedAt: '2023-07-15', phone: '0563333333' },
  { id: 're4', name: 'منى الكاشيرة', role: 'كاشيرة', department: 'الصالة', salary: 4000, status: 'on_leave' as const, joinedAt: '2024-01-10', phone: '0564444444' },
  { id: 're5', name: 'خالد المساعد', role: 'مساعد طباخ', department: 'المطبخ', salary: 3500, status: 'active' as const, joinedAt: '2023-11-20', phone: '0565555555' },
]

const STATUS_LABELS: Record<string, { ar: string; en: string; variant: 'success' | 'warning' | 'danger' }> = {
  active:     { ar: 'نشط',    en: 'Active',     variant: 'success' },
  on_leave:   { ar: 'إجازة', en: 'On Leave',   variant: 'warning' },
  terminated: { ar: 'منتهي', en: 'Terminated', variant: 'danger' },
}

export function RestHR() {
  const { lang } = useAppStore()

  const totalSalaries = REST_EMPLOYEES.filter(e => e.status === 'active' || e.status === 'on_leave').reduce((s, e) => s + e.salary, 0)

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? '👨‍💼 الموارد البشرية - المطعم' : '👨‍💼 Restaurant HR'}
        action={<Btn size="sm">+ {lang === 'ar' ? 'موظف جديد' : 'New Employee'}</Btn>}
      />

      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="👥" label={lang === 'ar' ? 'إجمالي الموظفين' : 'Total Employees'} value={REST_EMPLOYEES.length} />
        <StatCard icon="✅" label={lang === 'ar' ? 'نشطون' : 'Active'} value={REST_EMPLOYEES.filter(e => e.status === 'active').length} />
        <StatCard icon="💰" label={lang === 'ar' ? 'إجمالي الرواتب' : 'Total Salaries'} value={`${(totalSalaries / 1000).toFixed(1)}k`} />
        <StatCard icon="🏖️" label={lang === 'ar' ? 'في إجازة' : 'On Leave'} value={REST_EMPLOYEES.filter(e => e.status === 'on_leave').length} />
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
              {REST_EMPLOYEES.map(e => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 600 }}>{e.name}</td>
                  <td>{e.role}</td>
                  <td>
                    <Badge variant={e.department === 'المطبخ' || e.department === 'Kitchen' ? 'warning' : 'info'}>
                      {e.department}
                    </Badge>
                  </td>
                  <td className="mono" style={{ color: 'var(--success)' }}>
                    {e.salary.toLocaleString()}
                  </td>
                  <td>
                    <Badge variant={STATUS_LABELS[e.status].variant}>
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
