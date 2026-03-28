import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { usePublicStore } from '@/store/usePublicStore'
import { Card, SectionHeader, Btn } from '@/components/ui'
import type { StorePageConfig } from '@/types'

const EMPTY_CONFIG: Omit<StorePageConfig, 'id' | 'createdAt'> = {
  slug: '', companyId: null, type: 'market',
  title: '', subtitle: '', logoEmoji: '🏪',
  primaryColor: '#3fb950', bannerText: '', aboutText: '',
  sections: { hero: true, products: true, deals: true, reservation: false, contact: true },
  published: false,
}

const COMPANY_OPTIONS = [
  { id: null,  label: '— Admin personal page —' },
  { id: 'c1',  label: 'سوبر ماركت النور (c1)' },
  { id: 'c2',  label: 'مطعم البرج (c2)' },
  { id: 'c3',  label: 'Spice Hub (c3)' },
]

export function AdminStoreBuilder() {
  const { lang } = useAppStore()
  const { pageConfigs, upsertPageConfig, deletePageConfig } = usePublicStore()
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<StorePageConfig | null>(null)
  const [form, setForm] = useState<Omit<StorePageConfig, 'id' | 'createdAt'>>(EMPTY_CONFIG)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const ar = lang === 'ar'

  function openCreate() {
    setForm(EMPTY_CONFIG)
    setEditing(null)
    setModal('create')
  }

  function openEdit(cfg: StorePageConfig) {
    setForm({ slug: cfg.slug, companyId: cfg.companyId, type: cfg.type, title: cfg.title, subtitle: cfg.subtitle,
      logoEmoji: cfg.logoEmoji, primaryColor: cfg.primaryColor, bannerText: cfg.bannerText, aboutText: cfg.aboutText,
      sections: { ...cfg.sections }, published: cfg.published })
    setEditing(cfg)
    setModal('edit')
  }

  function handleSave() {
    if (!form.slug || !form.title) return
    const slug = form.slug.trim().toLowerCase().replace(/\s+/g, '-')
    if (modal === 'create') {
      upsertPageConfig({ ...form, slug, id: `pg${Date.now()}`, createdAt: new Date().toISOString() })
    } else if (editing) {
      upsertPageConfig({ ...editing, ...form, slug })
    }
    setModal(null)
  }

  function handleDelete(id: string) {
    deletePageConfig(id)
    setDeleteId(null)
  }

  const storeUrl = (slug: string) => `/store/${slug}`

  return (
    <div>
      <SectionHeader title={`🌐 ${ar ? 'منشئ الصفحات العامة' : 'Public Store Builder'}`}>
        <Btn onClick={openCreate}>{ar ? '+ صفحة جديدة' : '+ New Page'}</Btn>
      </SectionHeader>

      {/* Pages grid */}
      {pageConfigs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🌐</div>
          <div>{ar ? 'لا توجد صفحات بعد' : 'No pages yet'}</div>
        </div>
      ) : (
        <div className="grid grid-3" style={{ gap: 16 }}>
          {pageConfigs.map(cfg => (
            <Card key={cfg.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: '2rem' }}>{cfg.logoEmoji}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cfg.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{cfg.subtitle}</div>
                </div>
                <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: '0.68rem', fontWeight: 700,
                  background: cfg.published ? 'var(--success)20' : 'var(--muted)20',
                  color: cfg.published ? 'var(--success)' : 'var(--muted)' }}>
                  {cfg.published ? (ar ? 'منشور' : 'Published') : (ar ? 'مسودة' : 'Draft')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: '0.78rem' }}>
                <span style={{ background: 'var(--s2)', padding: '2px 8px', borderRadius: 99, fontFamily: 'monospace' }}>
                  /store/{cfg.slug}
                </span>
                <span style={{ color: 'var(--muted)' }}>·</span>
                <span style={{ padding: '2px 8px', borderRadius: 99, background: `${cfg.primaryColor}20`, color: cfg.primaryColor, fontWeight: 700 }}>
                  {cfg.type}
                </span>
                {cfg.companyId && <span style={{ color: 'var(--muted)' }}>{cfg.companyId}</span>}
              </div>

              {/* Section chips */}
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
                {Object.entries(cfg.sections).filter(([, v]) => v).map(([k]) => (
                  <span key={k} style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 99, background: 'var(--accent-bg)', color: 'var(--accent)' }}>{k}</span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <a href={storeUrl(cfg.slug)} target="_blank" rel="noopener noreferrer"
                  style={{ flex: 1, textAlign: 'center', padding: '6px 0', background: 'var(--accent-bg)', color: 'var(--accent)', borderRadius: 'var(--r-sm)', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700 }}>
                  🔗 {ar ? 'فتح' : 'Open'}
                </a>
                <button onClick={() => openEdit(cfg)}
                  style={{ flex: 1, padding: '6px 0', background: 'var(--s2)', border: 'none', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: '0.78rem', color: 'var(--fg)' }}>
                  ✏️ {ar ? 'تعديل' : 'Edit'}
                </button>
                <button onClick={() => setDeleteId(cfg.id)}
                  style={{ padding: '6px 10px', background: 'none', border: '1px solid var(--danger)', borderRadius: 'var(--r-sm)', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.75rem' }}>
                  🗑
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 560, width: '95%' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal === 'create' ? (ar ? 'صفحة جديدة' : 'New Page') : (ar ? 'تعديل الصفحة' : 'Edit Page')}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'رابط الصفحة (slug)' : 'Page Slug'} *</label>
                  <input className="form-input" value={form.slug} placeholder="e.g. my-store"
                    onChange={e => setForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))} />
                  <small style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>/store/{form.slug || '...'}</small>
                </div>
                <div>
                  <label className="form-label">{ar ? 'نوع الصفحة' : 'Page Type'}</label>
                  <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as StorePageConfig['type'] }))}>
                    <option value="market">{ar ? 'سوبر ماركت' : 'Market'}</option>
                    <option value="restaurant">{ar ? 'مطعم' : 'Restaurant'}</option>
                    <option value="custom">{ar ? 'مخصص' : 'Custom'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">{ar ? 'ربط بشركة' : 'Link to Company'}</label>
                <select className="form-input" value={form.companyId ?? ''} onChange={e => setForm(f => ({ ...f, companyId: e.target.value || null }))}>
                  {COMPANY_OPTIONS.map(c => <option key={String(c.id)} value={c.id ?? ''}>{c.label}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '3rem 1fr', gap: 8 }}>
                <div>
                  <label className="form-label">{ar ? 'أيقونة' : 'Emoji'}</label>
                  <input className="form-input" value={form.logoEmoji} style={{ textAlign: 'center', fontSize: '1.4rem' }}
                    onChange={e => setForm(f => ({ ...f, logoEmoji: e.target.value }))} />
                </div>
                <div>
                  <label className="form-label">{ar ? 'اسم الصفحة' : 'Page Title'} *</label>
                  <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="form-label">{ar ? 'وصف مختصر' : 'Subtitle'}</label>
                <input className="form-input" value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">{ar ? 'اللون الرئيسي' : 'Primary Color'}</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))}
                      style={{ width: 40, height: 36, padding: 2, borderRadius: 6, border: '1px solid var(--s3)', cursor: 'pointer' }} />
                    <input className="form-input" value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))}
                      style={{ fontFamily: 'monospace' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
                    <input type="checkbox" checked={form.published} onChange={e => setForm(f => ({ ...f, published: e.target.checked }))} />
                    <span style={{ fontWeight: 600 }}>{ar ? 'نشر الصفحة' : 'Publish Page'}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="form-label">{ar ? 'نص الشريط الترويجي' : 'Banner Text'}</label>
                <input className="form-input" value={form.bannerText} onChange={e => setForm(f => ({ ...f, bannerText: e.target.value }))} />
              </div>

              <div>
                <label className="form-label">{ar ? 'نص "من نحن"' : 'About Text'}</label>
                <textarea className="form-input" rows={2} value={form.aboutText} onChange={e => setForm(f => ({ ...f, aboutText: e.target.value }))} />
              </div>

              <div>
                <label className="form-label">{ar ? 'الأقسام الظاهرة' : 'Visible Sections'}</label>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {(Object.keys(form.sections) as Array<keyof typeof form.sections>).map(sec => (
                    <label key={sec} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input type="checkbox" checked={form.sections[sec]}
                        onChange={e => setForm(f => ({ ...f, sections: { ...f.sections, [sec]: e.target.checked } }))} />
                      {sec}
                    </label>
                  ))}
                </div>
              </div>

            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setModal(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn onClick={handleSave} disabled={!form.slug || !form.title}>{ar ? 'حفظ' : 'Save'}</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑 {ar ? 'حذف الصفحة' : 'Delete Page'}</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--muted)' }}>{ar ? 'هل أنت متأكد من حذف هذه الصفحة؟ لا يمكن التراجع.' : 'Are you sure you want to delete this page? This cannot be undone.'}</p>
            </div>
            <div className="modal-footer">
              <Btn variant="outline" onClick={() => setDeleteId(null)}>{ar ? 'إلغاء' : 'Cancel'}</Btn>
              <Btn variant="danger" onClick={() => handleDelete(deleteId)}>{ar ? 'حذف' : 'Delete'}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
