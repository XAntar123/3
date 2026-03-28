import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { SectionHeader, SearchBar, Badge, Btn, Card, Modal } from '@/components/ui'
import { MOCK_COMPANIES } from '@/data/mockData'
import type { Company, SubStatus } from '@/types'

const STATUS_VARIANT: Record<SubStatus, 'success' | 'info' | 'danger' | 'muted'> = {
  active: 'success', trial: 'info', expired: 'muted', suspended: 'danger',
}

const EMPTY_FORM = { name: '', type: 'market' as Company['type'], plan: 'starter' as Company['plan'], status: 'trial' as SubStatus, country: '', phone: '' }

export function AdminCompanies() {
  const { lang, addToast } = useAppStore()
  const t = useT(lang)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [showView, setShowView] = useState<Company | null>(null)

  function openNew() { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  function openEdit(c: Company) { setEditing(c); setForm({ name: c.name, type: c.type, plan: c.plan, status: c.status, country: c.country, phone: c.phone ?? '' }); setShowModal(true) }

  function handleSave() {
    if (!form.name.trim()) return
    if (editing) {
      setCompanies(prev => prev.map(c => c.id === editing.id ? { ...c, ...form } : c))
      addToast('success', lang === 'ar' ? 'تم تحديث الشركة' : 'Company updated')
    } else {
      const newC: Company = { id: `c${Date.now()}`, ...form, users: 0, revenue: 0, joinedAt: new Date().toISOString().split('T')[0], expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0] }
      setCompanies(prev => [newC, ...prev])
      addToast('success', lang === 'ar' ? 'تمت إضافة الشركة' : 'Company added')
    }
    setShowModal(false)
  }

  function handleDelete(id: string) {
    setCompanies(prev => prev.filter(c => c.id !== id))
    addToast('info', lang === 'ar' ? 'تم حذف الشركة' : 'Company deleted')
  }

  const filtered = companies.filter(c => {
    const matchSearch = c.name.includes(search) || c.country.includes(search)
    const matchType = filterType === 'all' || c.type === filterType
    return matchSearch && matchType
  })

  return (
    <div>
      <SectionHeader
        title={lang === 'ar' ? 'إدارة الشركات' : 'Company Management'}
        action={<Btn size="sm" onClick={openNew}>+ {lang === 'ar' ? 'شركة جديدة' : 'New Company'}</Btn>}
      >
        <SearchBar value={search} onChange={setSearch} />
        <select className="input" style={{ width: 'auto' }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">{t('all')}</option>
          <option value="market">{lang === 'ar' ? 'سوبر ماركت' : 'Market'}</option>
          <option value="restaurant">{lang === 'ar' ? 'مطعم' : 'Restaurant'}</option>
          <option value="both">{lang === 'ar' ? 'كلاهما' : 'Both'}</option>
        </select>
      </SectionHeader>

      {/* Stats row */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        {(['active', 'trial', 'suspended', 'expired'] as SubStatus[]).map(s => (
          <Card key={s}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t(s as Parameters<typeof t>[0])}</span>
              <span className="mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: `var(--${s === 'active' ? 'success' : s === 'trial' ? 'info' : s === 'suspended' ? 'danger' : 'muted'})` }}>
                {companies.filter(c => c.status === s).length}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{lang === 'ar' ? 'النوع' : 'Type'}</th>
                <th>{t('plan')}</th>
                <th>{t('status')}</th>
                <th>{t('country')}</th>
                <th>{lang === 'ar' ? 'المستخدمون' : 'Users'}</th>
                <th>{lang === 'ar' ? 'الإيرادات' : 'Revenue'}</th>
                <th>{t('expires')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{c.phone}</div>
                  </td>
                  <td>
                    <Badge variant={c.type === 'market' ? 'success' : c.type === 'restaurant' ? 'warning' : 'primary'}>
                      {c.type === 'market' ? '🛒' : c.type === 'restaurant' ? '🍽️' : '🏪'} {c.type}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={c.plan === 'enterprise' ? 'primary' : c.plan === 'pro' ? 'success' : 'muted'}>
                      {t(c.plan as Parameters<typeof t>[0])}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={STATUS_VARIANT[c.status]}>
                      {t(c.status as Parameters<typeof t>[0])}
                    </Badge>
                  </td>
                  <td>{c.country}</td>
                  <td className="mono">{c.users}</td>
                  <td className="mono" style={{ color: 'var(--success)' }}>
                    {c.revenue.toLocaleString()}
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.expiresAt}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn variant="ghost" size="sm" onClick={() => openEdit(c)}>✏️</Btn>
                      <Btn variant="ghost" size="sm" onClick={() => setShowView(c)}>👁️</Btn>
                      <Btn variant="danger" size="sm" onClick={() => handleDelete(c.id)}>🗑️</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? (lang === 'ar' ? 'تعديل الشركة' : 'Edit Company') : (lang === 'ar' ? 'شركة جديدة' : 'New Company')}
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>{t('cancel')}</Btn><Btn variant="primary" onClick={handleSave}>{t('save')}</Btn></>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t('name')}
            <input className="input" style={{ marginTop: 4 }} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'النوع' : 'Type'}
              <select className="input" style={{ marginTop: 4 }} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as Company['type'] }))}>
                <option value="market">{lang === 'ar' ? 'سوبر ماركت' : 'Market'}</option>
                <option value="restaurant">{lang === 'ar' ? 'مطعم' : 'Restaurant'}</option>
                <option value="both">{lang === 'ar' ? 'كلاهما' : 'Both'}</option>
              </select>
            </label>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t('plan')}
              <select className="input" style={{ marginTop: 4 }} value={form.plan} onChange={e => setForm(f => ({ ...f, plan: e.target.value as Company['plan'] }))}>
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </label>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t('status')}
              <select className="input" style={{ marginTop: 4 }} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as SubStatus }))}>
                <option value="active">{t('active')}</option>
                <option value="trial">{t('trial')}</option>
                <option value="suspended">{t('suspended')}</option>
                <option value="expired">{t('expired')}</option>
              </select>
            </label>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t('country')}
              <input className="input" style={{ marginTop: 4 }} value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} />
            </label>
          </div>
          <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{lang === 'ar' ? 'الهاتف' : 'Phone'}
            <input className="input" style={{ marginTop: 4 }} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </label>
        </div>
      </Modal>

      {/* View Modal */}
      {showView && (
        <Modal open={!!showView} onClose={() => setShowView(null)} title={showView.name}
          footer={<Btn variant="secondary" onClick={() => setShowView(null)}>{lang === 'ar' ? 'إغلاق' : 'Close'}</Btn>}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: '0.85rem' }}>
            {[
              [lang === 'ar' ? 'النوع' : 'Type', showView.type],
              [t('plan'), showView.plan],
              [t('status'), showView.status],
              [t('country'), showView.country],
              [lang === 'ar' ? 'الهاتف' : 'Phone', showView.phone],
              [lang === 'ar' ? 'المستخدمون' : 'Users', showView.users],
              [lang === 'ar' ? 'الإيرادات' : 'Revenue', `${showView.revenue.toLocaleString()} SAR`],
              [lang === 'ar' ? 'تاريخ الانتهاء' : 'Expires', showView.expiresAt],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <div style={{ color: 'var(--muted)', marginBottom: 2 }}>{label}</div>
                <div style={{ fontWeight: 600 }}>{val}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
