import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, Btn, Input } from '@/components/ui'

export function AdminSettings() {
  const { lang, theme, toggleTheme, setLang } = useAppStore()
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>
        {lang === 'ar' ? 'إعدادات النظام' : 'System Settings'}
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
        <Card title={lang === 'ar' ? 'المظهر واللغة' : 'Appearance & Language'}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{lang === 'ar' ? 'الوضع المظلم' : 'Dark Mode'}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
                  {lang === 'ar' ? 'التبديل بين الوضع المظلم والفاتح' : 'Toggle between dark and light theme'}
                </div>
              </div>
              <button
                onClick={toggleTheme}
                style={{
                  width: 48, height: 26,
                  borderRadius: 13,
                  background: theme === 'dark' ? 'var(--accent)' : 'var(--s4)',
                  border: 'none', cursor: 'pointer',
                  position: 'relative', transition: 'background 0.3s ease',
                }}
              >
                <div style={{
                  width: 20, height: 20,
                  borderRadius: '50%', background: '#fff',
                  position: 'absolute', top: 3,
                  left: theme === 'dark' ? 'calc(100% - 23px)' : 3,
                  transition: 'left 0.3s ease',
                }} />
              </button>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{lang === 'ar' ? 'اللغة' : 'Language'}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
                  {lang === 'ar' ? 'العربية / الإنجليزية' : 'Arabic / English'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn variant={lang === 'ar' ? 'primary' : 'secondary'} size="sm" onClick={() => setLang('ar')}>العربية</Btn>
                <Btn variant={lang === 'en' ? 'primary' : 'secondary'} size="sm" onClick={() => setLang('en')}>English</Btn>
              </div>
            </div>
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'معلومات النظام' : 'System Info'}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'NexaERP Version', value: 'v4.0.0' },
              { label: 'React', value: '18.3.1' },
              { label: 'TypeScript', value: '5.5.3' },
              { label: 'Vite', value: '5.4.0' },
              { label: 'Chart.js', value: '4.4.4' },
              { label: 'Zustand', value: '4.5.4' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed var(--border)', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                <span className="mono" style={{ color: 'var(--accent)' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title={lang === 'ar' ? 'إعدادات الضريبة' : 'Tax Settings'}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label={lang === 'ar' ? 'نسبة ضريبة القيمة المضافة' : 'VAT Rate'} type="number" defaultValue="15" />
            <Input label={lang === 'ar' ? 'رقم التسجيل الضريبي' : 'Tax Registration Number'} defaultValue="3101234567890" />
            <Btn onClick={handleSave} variant={saved ? 'success' : 'primary'}>
              {saved ? '✓ ' + (lang === 'ar' ? 'تم الحفظ' : 'Saved!') : (lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings')}
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  )
}
