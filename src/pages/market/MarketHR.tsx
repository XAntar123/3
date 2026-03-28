import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, SectionHeader, Btn, Badge, StatCard } from '@/components/ui'
import type { Employee, EmployeeStatus, EmployeeDocument, DocType, SalaryType, UserRole } from '@/types'
import { MARKET_PERMISSIONS, ROLE_DEFAULT_PERMISSIONS, resolvePermissions } from '@/auth/permissions'

const COMPANY_ID = 'c1'

const STATUS_META: Record<EmployeeStatus, { ar: string; en: string; variant: 'success' | 'warning' | 'danger' }> = {
  active:     { ar: 'نشط',     en: 'Active',      variant: 'success' },
  on_leave:   { ar: 'إجازة',   en: 'On Leave',    variant: 'warning' },
  terminated: { ar: 'منتهي',   en: 'Terminated',  variant: 'danger'  },
}

const DOC_LABELS: Record<DocType, { ar: string; en: string }> = {
  national_id: { ar: 'هوية وطنية',      en: 'National ID' },
  passport:    { ar: 'جواز سفر',        en: 'Passport' },
  residence:   { ar: 'إقامة',           en: 'Residence Permit' },
  contract:    { ar: 'عقد عمل',         en: 'Work Contract' },
  certificate: { ar: 'شهادة / وثيقة',   en: 'Certificate' },
  other:       { ar: 'أخرى',            en: 'Other' },
}

const ROLE_LABELS: Partial<Record<UserRole, { ar: string; en: string }>> = {
  market_owner:   { ar: 'مالك',          en: 'Owner' },
  market_manager: { ar: 'مدير',          en: 'Manager' },
  cashier:        { ar: 'كاشير',         en: 'Cashier' },
}

const PERM_GROUPS: Record<string, { ar: string; en: string }> = {
  sales:   { ar: 'المبيعات والعملاء',  en: 'Sales & Customers' },
  stock:   { ar: 'المخزن والمنتجات',   en: 'Stock & Products' },
  finance: { ar: 'المالية',            en: 'Finance' },
  admin:   { ar: 'الإدارة',            en: 'Admin' },
}

type TabId = 'info' | 'job' | 'permissions' | 'docs'

interface EmpForm {
  name: string; phone: string; email: string; address: string
  jobTitle: string; department: string; role: UserRole
  salary: string; salaryType: SalaryType; startDate: string
  status: EmployeeStatus; notes: string
  useCustomPerms: boolean; permissions: string[]
}

const EMPTY_FORM: EmpForm = {
  name: '', phone: '', email: '', address: '',
  jobTitle: '', department: '', role: 'cashier',
  salary: '', salaryType: 'monthly', startDate: new Date().toISOString().slice(0, 10),
  status: 'active', notes: '',
  useCustomPerms: false, permissions: [],
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      style={{ width: 42, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
        background: on ? 'var(--accent)' : 'var(--s4)', position: 'relative', transition: 'background .25s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, width: 18, height: 18, borderRadius: '50%', background: '#fff',
        transition: 'inset-inline-start .25s', insetInlineStart: on ? 'calc(100% - 21px)' : '3px' }} />
    </button>
  )
}

export function MarketHR() {
  const { lang, employees, addEmployee, updateEmployee, deleteEmployee } = useAppStore()
  const ar = lang === 'ar'

  const companyEmps = employees.filter(e => e.companyId === COMPANY_ID)
  const [statusFilter, setStatusFilter] = useState<'all' | EmployeeStatus>('all')
  const filtered = companyEmps.filter(e => statusFilter === 'all' || e.status === statusFilter)

  const [modal, setModal]         = useState<'add' | 'edit' | 'view' | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('info')
  const [form, setForm]           = useState<EmpForm>(EMPTY_FORM)
  const [editId, setEditId]       = useState<string | null>(null)
  const [viewEmp, setViewEmp]     = useState<Employee | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  // Document add state (inside modal tab)
  const [newDocName, setNewDocName] = useState('')
  const [newDocType, setNewDocType] = useState<DocType>('national_id')
  const [pendingDocs, setPendingDocs] = useState<EmployeeDocument[]>([])

  function openAdd() {
    setForm(EMPTY_FORM)
    setEditId(null)
    setPendingDocs([])
    setActiveTab('info')
    setModal('add')
  }

  function openEdit(e: Employee) {
    const effectivePerms = resolvePermissions(e.role, e.permissions)
    const isCustom = e.permissions.length > 0
    setForm({
      name: e.name, phone: e.phone, email: e.email, address: e.address,
      jobTitle: e.jobTitle, department: e.department, role: e.role,
      salary: String(e.salary), salaryType: e.salaryType,
      startDate: e.startDate, status: e.status, notes: e.notes ?? '',
      useCustomPerms: isCustom,
      permissions: isCustom ? e.permissions : effectivePerms,
    })
    setPendingDocs([...e.documents])
    setEditId(e.id)
    setActiveTab('info')
    setModal('edit')
  }

  function handleSave() {
    if (!form.name || !form.phone) return
    const finalPerms = form.useCustomPerms ? form.permissions : []
    if (modal === 'add') {
      addEmployee({
        id: `emp${Date.now()}`, companyId: COMPANY_ID,
        name: form.name, phone: form.phone, email: form.email, address: form.address,
        jobTitle: form.jobTitle, department: form.department, role: form.role,
        salary: parseFloat(form.salary) || 0, salaryType: form.salaryType,
        startDate: form.startDate, status: form.status, notes: form.notes || undefined,
        permissions: finalPerms, documents: pendingDocs,
        createdAt: new Date().toISOString(),
      })
    } else if (editId) {
      updateEmployee(editId, {
        name: form.name, phone: form.phone, email: form.email, address: form.address,
        jobTitle: form.jobTitle, department: form.department, role: form.role,
        salary: parseFloat(form.salary) || 0, salaryType: form.salaryType,
        startDate: form.startDate, status: form.status, notes: form.notes || undefined,
        permissions: finalPerms, documents: pendingDocs,
      })
    }
    setModal(null)
  }

  function addDoc() {
    if (!newDocName.trim()) return
    const doc: EmployeeDocument = {
      id: `doc${Date.now()}`, name: newDocName.trim(),
      type: newDocType, uploadedAt: new Date().toISOString().slice(0, 10),
    }
    setPendingDocs(d => [...d, doc])
    setNewDocName('')
  }

  function removeDoc(id: string) { setPendingDocs(d => d.filter(x => x.id !== id)) }

  function togglePerm(key: string) {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(key)
        ? f.permissions.filter(p => p !== key)
        : [...f.permissions, key],
    }))
  }

  // When role changes in form, update default permissions preview
  function handleRoleChange(role: UserRole) {
    const defaults = ROLE_DEFAULT_PERMISSIONS[role] ?? []
    setForm(f => ({ ...f, role, permissions: f.useCustomPerms ? f.permissions : defaults }))
  }

  const totalSalaries = companyEmps.filter(e => e.status !== 'terminated').reduce((s, e) => s + e.salary, 0)
  const f = form
  const set = (patch: Partial<EmpForm>) => setForm(prev => ({ ...prev, ...patch }))

  const TABS: { id: TabId; icon: string; labelAr: string; labelEn: string }[] = [
    { id: 'info',        icon: '👤', labelAr: 'المعلومات الشخصية', labelEn: 'Personal Info' },
    { id: 'job',         icon: '💼', labelAr: 'الوظيفة والراتب',   labelEn: 'Job & Salary' },
    { id: 'permissions', icon: '🔑', labelAr: 'الصلاحيات',         labelEn: 'Permissions' },
    { id: 'docs',        icon: '📄', labelAr: 'المستندات',          labelEn: 'Documents' },
  ]

  return (
    <div>
      <SectionHeader title={ar ? '👥 الموارد البشرية' : '👥 Human Resources'}
        action={<Btn size="sm" onClick={openAdd}>+ {ar ? 'موظف جديد' : 'New Employee'}</Btn>} />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        <StatCard icon="👥" label={ar ? 'إجمالي الموظفين' : 'Total'} value={companyEmps.length} />
        <StatCard icon="✅" label={ar ? 'نشطون' : 'Active'} value={companyEmps.filter(e => e.status === 'active').length} />
        <StatCard icon="🏖️" label={ar ? 'في إجازة' : 'On Leave'} value={companyEmps.filter(e => e.status === 'on_leave').length} />
        <StatCard icon="💰" label={ar ? 'إجمالي الرواتب' : 'Total Salaries'} value={`${(totalSalaries / 1000).toFixed(1)}k SAR`} />
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['all', 'active', 'on_leave', 'terminated'] as const).map(s => (
          <button key={s} className={`chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
            {s === 'all' ? (ar ? 'الكل' : 'All') : (ar ? STATUS_META[s as EmployeeStatus].ar : STATUS_META[s as EmployeeStatus].en)}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>{ar ? 'الموظف' : 'Employee'}</th>
              <th>{ar ? 'المسمى الوظيفي' : 'Job Title'}</th>
              <th>{ar ? 'القسم' : 'Dept.'}</th>
              <th>{ar ? 'الراتب' : 'Salary'}</th>
              <th>{ar ? 'الصلاحيات' : 'Permissions'}</th>
              <th>{ar ? 'الحالة' : 'Status'}</th>
              <th>{ar ? 'إجراءات' : 'Actions'}</th>
            </tr></thead>
            <tbody>
              {filtered.map(e => {
                const perms = resolvePermissions(e.role, e.permissions)
                const isCustom = e.permissions.length > 0
                return (
                  <tr key={e.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{e.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{e.phone}</div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{e.jobTitle}</td>
                    <td><Badge variant="info">{e.department}</Badge></td>
                    <td className="mono" style={{ color: 'var(--success)' }}>
                      {e.salary > 0 ? `${e.salary.toLocaleString()} SAR` : '—'}
                    </td>
                    <td>
                      <span style={{ fontSize: '0.7rem', padding: '2px 7px', borderRadius: 99,
                        background: isCustom ? 'var(--accent)20' : 'var(--s3)',
                        color: isCustom ? 'var(--accent)' : 'var(--muted)', fontWeight: 700 }}>
                        {isCustom ? `🔑 ${perms.length} ${ar ? 'مخصص' : 'custom'}` : `📋 ${ar ? ROLE_LABELS[e.role]?.ar ?? e.role : ROLE_LABELS[e.role]?.en ?? e.role}`}
                      </span>
                    </td>
                    <td><Badge variant={STATUS_META[e.status].variant}>{ar ? STATUS_META[e.status].ar : STATUS_META[e.status].en}</Badge></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <Btn variant="ghost" size="sm" onClick={() => { setViewEmp(e); setModal('view') }}>👁</Btn>
                        <Btn variant="ghost" size="sm" onClick={() => openEdit(e)}>✏️</Btn>
                        <Btn variant="danger" size="sm" onClick={() => setConfirmDelete(e.id)}>🗑</Btn>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Add / Edit Modal ── */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 640, width: '95%', maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}
            onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal === 'add' ? (ar ? '➕ موظف جديد' : '➕ New Employee') : (ar ? '✏️ تعديل الموظف' : '✏️ Edit Employee')}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--s2)', flexShrink: 0 }}>
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  style={{ flex: 1, padding: '10px 6px', border: 'none', cursor: 'pointer', fontFamily: 'Cairo,sans-serif',
                    fontWeight: 700, fontSize: '0.75rem', background: 'transparent',
                    color: activeTab === tab.id ? 'var(--accent)' : 'var(--muted)',
                    borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent', transition: 'all .15s' }}>
                  {tab.icon} {ar ? tab.labelAr : tab.labelEn}
                </button>
              ))}
            </div>

            <div className="modal-body" style={{ flex: 1, overflowY: 'auto' }}>

              {/* ── TAB 1: Personal Info ── */}
              {activeTab === 'info' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="form-label">{ar ? 'الاسم الكامل' : 'Full Name'} *</label>
                      <input className="form-input" value={f.name} onChange={e => set({ name: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'رقم الهاتف' : 'Phone'} *</label>
                      <input className="form-input" value={f.phone} onChange={e => set({ phone: e.target.value })} style={{ direction: 'ltr' }} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">{ar ? 'البريد الإلكتروني' : 'Personal Email'}</label>
                    <input className="form-input" type="email" value={f.email} onChange={e => set({ email: e.target.value })} style={{ direction: 'ltr' }} />
                  </div>
                  <div>
                    <label className="form-label">{ar ? 'العنوان / مكان السكن' : 'Home Address'}</label>
                    <textarea className="form-input" rows={2} value={f.address} onChange={e => set({ address: e.target.value })} />
                  </div>
                </div>
              )}

              {/* ── TAB 2: Job & Salary ── */}
              {activeTab === 'job' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="form-label">{ar ? 'المسمى الوظيفي' : 'Job Title'}</label>
                      <input className="form-input" value={f.jobTitle} onChange={e => set({ jobTitle: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'القسم' : 'Department'}</label>
                      <input className="form-input" value={f.department} onChange={e => set({ department: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">{ar ? 'الدور في النظام' : 'System Role'}</label>
                    <select className="form-input" value={f.role} onChange={e => handleRoleChange(e.target.value as UserRole)}>
                      <option value="market_owner">{ar ? 'مالك' : 'Owner'}</option>
                      <option value="market_manager">{ar ? 'مدير' : 'Manager'}</option>
                      <option value="cashier">{ar ? 'كاشير' : 'Cashier'}</option>
                    </select>
                    <small style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>
                      {ar ? 'يُحدد البريد الإلكتروني المرتبط بحساب الدخول' : 'Linked to the login account email'}
                    </small>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="form-label">{ar ? 'الراتب' : 'Salary'}</label>
                      <input className="form-input" type="number" min="0" value={f.salary} onChange={e => set({ salary: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'نوع الراتب' : 'Salary Type'}</label>
                      <select className="form-input" value={f.salaryType} onChange={e => set({ salaryType: e.target.value as SalaryType })}>
                        <option value="monthly">{ar ? 'شهري' : 'Monthly'}</option>
                        <option value="daily">{ar ? 'يومي' : 'Daily'}</option>
                        <option value="hourly">{ar ? 'ساعي' : 'Hourly'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'تاريخ البدء' : 'Start Date'}</label>
                      <input className="form-input" type="date" value={f.startDate} onChange={e => set({ startDate: e.target.value })} />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="form-label">{ar ? 'الحالة' : 'Status'}</label>
                      <select className="form-input" value={f.status} onChange={e => set({ status: e.target.value as EmployeeStatus })}>
                        <option value="active">{ar ? 'نشط' : 'Active'}</option>
                        <option value="on_leave">{ar ? 'في إجازة' : 'On Leave'}</option>
                        <option value="terminated">{ar ? 'منتهي' : 'Terminated'}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="form-label">{ar ? 'ملاحظات' : 'Notes'}</label>
                    <textarea className="form-input" rows={2} value={f.notes} onChange={e => set({ notes: e.target.value })} />
                  </div>
                </div>
              )}

              {/* ── TAB 3: Permissions ── */}
              {activeTab === 'permissions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--s2)', borderRadius: 'var(--r-sm)' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.87rem' }}>{ar ? 'صلاحيات مخصصة' : 'Custom Permissions'}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--muted)', marginTop: 2 }}>
                        {ar ? 'إيقاف = استخدام صلاحيات الدور الافتراضي' : 'Off = use role default permissions'}
                      </div>
                    </div>
                    <Toggle on={f.useCustomPerms} onChange={v => {
                      const defaults = ROLE_DEFAULT_PERMISSIONS[f.role] ?? []
                      set({ useCustomPerms: v, permissions: v ? (f.permissions.length > 0 ? f.permissions : defaults) : defaults })
                    }} />
                  </div>

                  {!f.useCustomPerms && (
                    <div style={{ padding: '10px 14px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', fontSize: '0.8rem', color: 'var(--muted)' }}>
                      ℹ️ {ar ? `الدور الحالي "${ar ? ROLE_LABELS[f.role]?.ar ?? f.role : ROLE_LABELS[f.role]?.en ?? f.role}" يمنح الصلاحيات التالية تلقائياً:` : `Role "${ROLE_LABELS[f.role]?.en ?? f.role}" grants these permissions automatically:`}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                        {(ROLE_DEFAULT_PERMISSIONS[f.role] ?? []).map(p => {
                          const meta = MARKET_PERMISSIONS.find(x => x.key === p)
                          return meta ? (
                            <span key={p} style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 99, background: 'var(--accent)20', color: 'var(--accent)' }}>
                              {ar ? meta.labelAr : meta.labelEn}
                            </span>
                          ) : null
                        })}
                      </div>
                    </div>
                  )}

                  {f.useCustomPerms && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {Object.entries(PERM_GROUPS).map(([group, label]) => {
                        const groupPerms = MARKET_PERMISSIONS.filter(p => p.group === group)
                        if (groupPerms.length === 0) return null
                        return (
                          <div key={group}>
                            <div style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
                              {ar ? label.ar : label.en}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                              {groupPerms.map(p => {
                                const checked = f.permissions.includes(p.key)
                                return (
                                  <label key={p.key}
                                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 'var(--r-sm)', cursor: 'pointer',
                                      background: checked ? 'var(--accent)15' : 'var(--s2)',
                                      border: `1px solid ${checked ? 'var(--accent)40' : 'var(--border)'}`,
                                      transition: 'all .15s' }}>
                                    <input type="checkbox" checked={checked} onChange={() => togglePerm(p.key)}
                                      style={{ width: 15, height: 15, accentColor: 'var(--accent)' }} />
                                    <span style={{ fontSize: '0.82rem', fontWeight: checked ? 700 : 400 }}>
                                      {ar ? p.labelAr : p.labelEn}
                                    </span>
                                  </label>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                        {ar ? `✅ ${f.permissions.length} صلاحية محددة` : `✅ ${f.permissions.length} permissions selected`}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 4: Documents ── */}
              {activeTab === 'docs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* Add document */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px auto', gap: 8, alignItems: 'flex-end' }}>
                    <div>
                      <label className="form-label">{ar ? 'اسم المستند' : 'Document Name'}</label>
                      <input className="form-input" value={newDocName} onChange={e => setNewDocName(e.target.value)}
                        placeholder={ar ? 'مثال: هوية وطنية رقم...' : 'e.g. National ID No...'} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'النوع' : 'Type'}</label>
                      <select className="form-input" value={newDocType} onChange={e => setNewDocType(e.target.value as DocType)}>
                        {(Object.entries(DOC_LABELS) as [DocType, { ar: string; en: string }][]).map(([k, v]) => (
                          <option key={k} value={k}>{ar ? v.ar : v.en}</option>
                        ))}
                      </select>
                    </div>
                    <Btn onClick={addDoc} disabled={!newDocName.trim()}>+ {ar ? 'إضافة' : 'Add'}</Btn>
                  </div>

                  {pendingDocs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 32, color: 'var(--muted)', fontSize: '0.85rem' }}>
                      📄 {ar ? 'لم تُضَف مستندات بعد' : 'No documents added yet'}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {pendingDocs.map(doc => (
                        <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                          background: 'var(--s2)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                          <span style={{ fontSize: '1.2rem' }}>
                            {doc.type === 'national_id' ? '🪪' : doc.type === 'passport' ? '📔' : doc.type === 'contract' ? '📋' : doc.type === 'certificate' ? '🏅' : '📄'}
                          </span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{doc.name}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>
                              {ar ? DOC_LABELS[doc.type].ar : DOC_LABELS[doc.type].en} · {doc.uploadedAt}
                            </div>
                          </div>
                          <button onClick={() => removeDoc(doc.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.9rem' }}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {TABS.map((tab, i) => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    style={{ width: 8, height: 8, borderRadius: '50%', border: 'none', cursor: 'pointer',
                      background: activeTab === tab.id ? 'var(--accent)' : 'var(--s4)', padding: 0 }} />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn variant="outline" onClick={() => setModal(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
                <Btn onClick={handleSave} disabled={!f.name || !f.phone}>{ar ? '💾 حفظ' : '💾 Save'}</Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── View Modal ── */}
      {modal === 'view' && viewEmp && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 560, width: '95%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">👤 {viewEmp.name}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Header card */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 16px', background: 'var(--s2)', borderRadius: 'var(--r-md)' }}>
                <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'var(--accent)30', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                  {viewEmp.role === 'chef' ? '👨‍🍳' : viewEmp.role === 'cashier' ? '🧑‍💼' : viewEmp.role === 'driver' ? '🚗' : '👤'}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{viewEmp.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{viewEmp.jobTitle} — {viewEmp.department}</div>
                  <Badge variant={STATUS_META[viewEmp.status].variant} style={{ marginTop: 4 }}>
                    {ar ? STATUS_META[viewEmp.status].ar : STATUS_META[viewEmp.status].en}
                  </Badge>
                </div>
              </div>
              {/* Info rows */}
              {[
                { icon: '📞', label: ar ? 'الهاتف' : 'Phone', value: viewEmp.phone },
                { icon: '📧', label: ar ? 'البريد' : 'Email', value: viewEmp.email || '—' },
                { icon: '🏠', label: ar ? 'العنوان' : 'Address', value: viewEmp.address || '—' },
                { icon: '💰', label: ar ? 'الراتب' : 'Salary', value: viewEmp.salary > 0 ? `${viewEmp.salary.toLocaleString()} SAR / ${ar ? {monthly:'شهري',daily:'يومي',hourly:'ساعي'}[viewEmp.salaryType] : viewEmp.salaryType}` : '—' },
                { icon: '📅', label: ar ? 'تاريخ البدء' : 'Start Date', value: viewEmp.startDate },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', gap: 10, fontSize: '0.85rem' }}>
                  <span>{row.icon}</span>
                  <span style={{ color: 'var(--muted)', minWidth: 80 }}>{row.label}:</span>
                  <span style={{ fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
              {/* Permissions */}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>🔑 {ar ? 'الصلاحيات' : 'Permissions'}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {resolvePermissions(viewEmp.role, viewEmp.permissions).map(p => {
                    const meta = MARKET_PERMISSIONS.find(x => x.key === p)
                    return meta ? (
                      <span key={p} style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 99, background: 'var(--accent)15', color: 'var(--accent)', border: '1px solid var(--accent)30' }}>
                        {ar ? meta.labelAr : meta.labelEn}
                      </span>
                    ) : null
                  })}
                </div>
              </div>
              {/* Documents */}
              {viewEmp.documents.length > 0 && (
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>📄 {ar ? 'المستندات' : 'Documents'}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {viewEmp.documents.map(doc => (
                      <div key={doc.id} style={{ display: 'flex', gap: 8, padding: '8px 12px', background: 'var(--s2)', borderRadius: 'var(--r-sm)', fontSize: '0.82rem' }}>
                        <span>{doc.type === 'national_id' ? '🪪' : doc.type === 'contract' ? '📋' : '📄'}</span>
                        <span style={{ flex: 1 }}>{doc.name}</span>
                        <span style={{ color: 'var(--muted)' }}>{doc.uploadedAt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {viewEmp.notes && (
                <div style={{ padding: '10px 14px', background: 'var(--warning)10', borderRadius: 'var(--r-sm)', fontSize: '0.82rem', color: 'var(--warning)' }}>
                  📝 {viewEmp.notes}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setModal(null)}>{ar ? 'إغلاق' : 'Close'}</Btn>
              <Btn onClick={() => { setModal(null); openEdit(viewEmp) }}>✏️ {ar ? 'تعديل' : 'Edit'}</Btn>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑 {ar ? 'حذف الموظف' : 'Delete Employee'}</h3>
              <button className="modal-close" onClick={() => setConfirmDelete(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--muted)' }}>{ar ? 'سيتم حذف سجل الموظف نهائياً. هل أنت متأكد؟' : 'The employee record will be permanently deleted. Are you sure?'}</p>
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setConfirmDelete(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn variant="danger" onClick={() => { deleteEmployee(confirmDelete); setConfirmDelete(null) }}>{ar ? 'حذف' : 'Delete'}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
