import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, SectionHeader, Btn } from '@/components/ui'
import type { ScaleSettings, ScaleBrand, ScalePreset } from '@/types'

const COMPANY_ID = 'c1'

// ── Scale brand presets ──────────────────────────────────────────────────────
const SCALE_PRESETS: ScalePreset[] = [
  {
    brand: 'standard',
    label: 'Standard EAN-13 (القياسي)',
    prefix: '2',
    pluStart: 1, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'dibal',
    label: 'Dibal',
    prefix: '2',
    pluStart: 1, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'digi',
    label: 'Digi SM-series',
    prefix: '22',
    pluStart: 2, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'mettler',
    label: 'Mettler Toledo',
    prefix: '28',
    pluStart: 2, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'bizerba',
    label: 'Bizerba',
    prefix: '29',
    pluStart: 2, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'cas',
    label: 'CAS',
    prefix: '20',
    pluStart: 2, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'ishida',
    label: 'Ishida',
    prefix: '26',
    pluStart: 2, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
  {
    brand: 'custom',
    label: 'مخصص (Custom)',
    prefix: '2',
    pluStart: 1, pluLength: 5,
    weightStart: 7, weightLength: 5,
    weightDivisor: 1000,
  },
]

function Toggle({ on, onChange, label, desc }: { on: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{label}</div>
        {desc && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      <button type="button" onClick={() => onChange(!on)}
        style={{ flexShrink: 0, width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer', position: 'relative',
          background: on ? 'var(--accent)' : 'var(--s4)', transition: 'background .25s' }}>
        <span style={{ position: 'absolute', top: 3, width: 20, height: 20, borderRadius: '50%', background: '#fff',
          transition: 'inset-inline-start .25s', insetInlineStart: on ? 'calc(100% - 23px)' : '3px' }} />
      </button>
    </div>
  )
}

// Decode a test barcode using current settings
function decodeSample(barcode: string, s: ScaleSettings): { plu: string; weightKg: number } | string {
  if (barcode.length < 12) return 'الباركود قصير جداً (يجب 12+ رقم)'
  if (!barcode.startsWith(s.prefix)) return `الباركود لا يبدأ بـ "${s.prefix}" — تحقق من البادئة`
  const plu       = barcode.substring(s.pluStart, s.pluStart + s.pluLength)
  const weightRaw = barcode.substring(s.weightStart, s.weightStart + s.weightLength)
  if (!/^\d+$/.test(weightRaw)) return 'تعذر قراءة الوزن من الباركود'
  const weightKg  = parseInt(weightRaw, 10) / s.weightDivisor
  return { plu, weightKg }
}

export function MarketSettings() {
  const { lang, scaleSettings, setScaleSettings } = useAppStore()
  const ar = lang === 'ar'

  const stored = scaleSettings[COMPANY_ID] ?? SCALE_PRESETS[0]
  const [settings, setSettings] = useState<ScaleSettings>({ ...stored })
  const [saved, setSaved] = useState(false)
  const [testBarcode, setTestBarcode] = useState('')

  const preset = SCALE_PRESETS.find(p => p.brand === settings.brand) ?? SCALE_PRESETS[0]
  const isCustom = settings.brand === 'custom'

  function applyPreset(brand: ScaleBrand) {
    const p = SCALE_PRESETS.find(x => x.brand === brand) ?? SCALE_PRESETS[0]
    setSettings(s => ({ ...s, brand, prefix: p.prefix, pluStart: p.pluStart, pluLength: p.pluLength, weightStart: p.weightStart, weightLength: p.weightLength, weightDivisor: p.weightDivisor }))
  }

  function handleSave() {
    setScaleSettings(COMPANY_ID, settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const testResult = testBarcode.length >= 8 ? decodeSample(testBarcode.trim(), settings) : null

  // Build barcode breakdown for visual display
  function buildBreakdown(barcode: string, s: ScaleSettings) {
    const parts: { text: string; role: string; color: string }[] = []
    for (let i = 0; i < barcode.length && i < 13; i++) {
      let role = ''
      let color = 'var(--muted)'
      if (i < s.prefix.length) { role = ar ? 'بادئة' : 'prefix'; color = 'var(--warning)' }
      else if (i >= s.pluStart && i < s.pluStart + s.pluLength) { role = 'PLU'; color = 'var(--accent)' }
      else if (i >= s.weightStart && i < s.weightStart + s.weightLength) { role = ar ? 'وزن' : 'weight'; color = 'var(--info)' }
      else { role = ar ? 'تحقق' : 'check'; color = 'var(--success)' }
      parts.push({ text: barcode[i], role, color })
    }
    return parts
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <SectionHeader title={ar ? '⚙️ إعدادات الشركة' : '⚙️ Company Settings'} />

      {/* ── Scale / Balance Settings ── */}
      <Card title={ar ? '⚖️ إعدادات الميزان الإلكتروني' : '⚖️ Electronic Scale Settings'}
        style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          <Toggle
            on={settings.enabled}
            onChange={v => setSettings(s => ({ ...s, enabled: v }))}
            label={ar ? 'تفعيل قراءة باركود الميزان' : 'Enable Scale Barcode Reading'}
            desc={ar
              ? 'عند تفعيله يتعرف النظام تلقائياً على باركود الميزان ويستخرج الوزن والسعر'
              : 'When enabled, the system auto-detects scale barcodes and extracts weight & price'} />

          {settings.enabled && (
            <>
              {/* Brand selector */}
              <div>
                <label className="form-label">{ar ? 'ماركة الميزان' : 'Scale Brand'}</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
                  {SCALE_PRESETS.map(p => (
                    <button key={p.brand} onClick={() => applyPreset(p.brand)}
                      style={{ padding: '8px 10px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: 'Cairo,sans-serif', fontSize: '0.8rem', fontWeight: settings.brand === p.brand ? 700 : 400,
                        border: settings.brand === p.brand ? '2px solid var(--accent)' : '1px solid var(--border)',
                        background: settings.brand === p.brand ? 'var(--accent-bg)' : 'var(--s2)',
                        color: settings.brand === p.brand ? 'var(--accent)' : 'var(--fg)', transition: 'all .15s' }}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Barcode format info */}
              <div style={{ background: 'var(--s2)', borderRadius: 'var(--r-sm)', padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10 }}>
                  {ar ? `📋 تنسيق باركود ${preset.label}` : `📋 ${preset.label} Barcode Format`}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '1rem', letterSpacing: 3, marginBottom: 8, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {/* Visual barcode segments */}
                  <span style={{ background: 'var(--warning)20', color: 'var(--warning)', padding: '2px 4px', borderRadius: 3 }}>{settings.prefix}</span>
                  <span style={{ background: 'var(--accent)20', color: 'var(--accent)', padding: '2px 4px', borderRadius: 3 }}>{'P'.repeat(settings.pluLength)}</span>
                  {settings.weightStart > settings.pluStart + settings.pluLength && (
                    <span style={{ background: 'var(--s3)', color: 'var(--muted)', padding: '2px 4px', borderRadius: 3 }}>{'X'.repeat(settings.weightStart - settings.pluStart - settings.pluLength)}</span>
                  )}
                  <span style={{ background: 'var(--info)20', color: 'var(--info)', padding: '2px 4px', borderRadius: 3 }}>{'W'.repeat(settings.weightLength)}</span>
                  <span style={{ background: 'var(--success)20', color: 'var(--success)', padding: '2px 4px', borderRadius: 3 }}>C</span>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.72rem' }}>
                  <span><span style={{ color: 'var(--warning)', fontWeight: 700 }}>■</span> {ar ? 'البادئة' : 'Prefix'}</span>
                  <span><span style={{ color: 'var(--accent)', fontWeight: 700 }}>■</span> PLU ({ar ? 'كود المنتج' : 'Product code'})</span>
                  <span><span style={{ color: 'var(--info)', fontWeight: 700 }}>■</span> {ar ? 'الوزن' : 'Weight'} (÷{settings.weightDivisor} = kg)</span>
                  <span><span style={{ color: 'var(--success)', fontWeight: 700 }}>■</span> {ar ? 'رقم التحقق' : 'Check digit'}</span>
                </div>
              </div>

              {/* Custom settings (only shown for custom brand) */}
              {isCustom && (
                <div style={{ background: 'var(--s2)', borderRadius: 'var(--r-sm)', padding: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 12, color: 'var(--warning)' }}>
                    ⚙️ {ar ? 'إعدادات مخصصة' : 'Custom Settings'}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    <div>
                      <label className="form-label">{ar ? 'البادئة (prefix)' : 'Prefix'}</label>
                      <input className="form-input" value={settings.prefix}
                        onChange={e => setSettings(s => ({ ...s, prefix: e.target.value }))}
                        style={{ fontFamily: 'monospace' }} placeholder="2" />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'بداية PLU' : 'PLU Start'}</label>
                      <input className="form-input" type="number" min="0" max="10" value={settings.pluStart}
                        onChange={e => setSettings(s => ({ ...s, pluStart: parseInt(e.target.value) || 0 }))} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'طول PLU' : 'PLU Length'}</label>
                      <input className="form-input" type="number" min="1" max="8" value={settings.pluLength}
                        onChange={e => setSettings(s => ({ ...s, pluLength: parseInt(e.target.value) || 5 }))} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'بداية الوزن' : 'Weight Start'}</label>
                      <input className="form-input" type="number" min="0" max="11" value={settings.weightStart}
                        onChange={e => setSettings(s => ({ ...s, weightStart: parseInt(e.target.value) || 7 }))} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'طول الوزن' : 'Weight Length'}</label>
                      <input className="form-input" type="number" min="3" max="7" value={settings.weightLength}
                        onChange={e => setSettings(s => ({ ...s, weightLength: parseInt(e.target.value) || 5 }))} />
                    </div>
                    <div>
                      <label className="form-label">{ar ? 'قسمة الوزن' : 'Weight Divisor'}</label>
                      <select className="form-input" value={settings.weightDivisor}
                        onChange={e => setSettings(s => ({ ...s, weightDivisor: parseInt(e.target.value) }))}>
                        <option value={1000}>1000 (جرام → كيلو)</option>
                        <option value={100}>100 (10جرام → كيلو)</option>
                        <option value={10}>10 (100جرام → كيلو)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Test barcode */}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10 }}>
                  🧪 {ar ? 'اختبار قراءة باركود الميزان' : 'Test Scale Barcode'}
                </div>
                <input className="form-input" value={testBarcode}
                  onChange={e => setTestBarcode(e.target.value.replace(/\D/g, ''))}
                  placeholder={ar ? 'أدخل باركود من الميزان للاختبار...' : 'Enter a scale barcode to test...'}
                  style={{ fontFamily: 'monospace', letterSpacing: 2, marginBottom: 10 }} />

                {/* Visual digit breakdown */}
                {testBarcode.length > 0 && (
                  <div style={{ display: 'flex', gap: 2, marginBottom: 10, flexWrap: 'wrap' }}>
                    {buildBreakdown(testBarcode, settings).map((d, i) => (
                      <div key={i} style={{ textAlign: 'center' }}>
                        <div style={{ width: 22, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: `${d.color}25`, border: `1px solid ${d.color}`, borderRadius: 4,
                          fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: d.color }}>
                          {d.text}
                        </div>
                        <div style={{ fontSize: '0.55rem', color: d.color, marginTop: 2, maxWidth: 22, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {d.role}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {testResult && (
                  <div style={{ padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: '0.82rem',
                    background: typeof testResult === 'string' ? 'var(--danger)15' : 'var(--success)15',
                    color: typeof testResult === 'string' ? 'var(--danger)' : 'var(--success)',
                    border: `1px solid ${typeof testResult === 'string' ? 'var(--danger)' : 'var(--success)'}40` }}>
                    {typeof testResult === 'string' ? (
                      <span>❌ {testResult}</span>
                    ) : (
                      <span>
                        ✅ {ar ? 'تمت القراءة بنجاح —' : 'Parsed successfully —'}
                        {' '}PLU: <strong style={{ fontFamily: 'monospace' }}>{testResult.plu}</strong>
                        {' · '}{ar ? 'الوزن:' : 'Weight:'} <strong>{testResult.weightKg.toFixed(3)} kg</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Btn onClick={handleSave}>
              {saved ? `✅ ${ar ? 'تم الحفظ' : 'Saved'}` : (ar ? '💾 حفظ الإعدادات' : '💾 Save Settings')}
            </Btn>
          </div>
        </div>
      </Card>

      {/* ── How it works ── */}
      <Card title={ar ? '💡 كيف يعمل نظام الميزان؟' : '💡 How does the scale system work?'}>
        <ol style={{ paddingInlineStart: 20, lineHeight: 2, fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
          <li>{ar ? 'اختر ماركة الميزان المناسبة من القائمة أعلاه وفعّل الخيار' : 'Select your scale brand and enable the option above'}</li>
          <li>{ar ? 'في صفحة المنتجات، فعّل "يُباع بالوزن" للمنتجات المناسبة وأدخل رقم PLU الخاص بها في الميزان' : 'In Products page, enable "Sold by Weight" and enter the PLU code assigned in the scale'}</li>
          <li>{ar ? 'عند وزن منتج في الميزان، يطبع الميزان ملصقاً بباركود يحتوي على كود المنتج والوزن' : 'When weighing a product, the scale prints a label barcode containing the product code and weight'}</li>
          <li>{ar ? 'امسح الباركود في نقطة البيع — سيتعرف النظام تلقائياً على المنتج ووزنه ويحسب السعر' : 'Scan the barcode at POS — the system auto-recognizes the product, weight, and calculates price'}</li>
          <li>{ar ? 'للمنتجات الإلكترونية فعّل "طلب IMEI" في إعدادات المنتج — ستظهر نافذة إدخال IMEI عند البيع' : 'For electronics, enable "Require IMEI" in product settings — an IMEI dialog appears at sale time'}</li>
        </ol>
      </Card>
    </div>
  )
}
