import React, { useEffect, useRef, useState } from 'react'
import { Chart, registerables } from 'chart.js'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { StatCard, Card, ProgressRow, Btn } from '@/components/ui'
import { WEEKLY_SALES, PAYMENT_BREAKDOWN, MOCK_PRODUCTS, MOCK_NOTIFICATIONS } from '@/data/mockData'

Chart.register(...registerables)

// ─── Hourly sales data (mock) ─────────────────────────────────────────────────
const HOURLY_DATA = [
  0, 0, 0, 0, 0, 120, 480, 920, 1400, 1850, 2100, 2400,
  1800, 1600, 1200, 1500, 1900, 2200, 1700, 1100, 800, 500, 200, 80,
]
const TOP_PRODUCTS = [
  { name: 'حليب كامل الدسم', nameEn: 'Full Cream Milk', sales: 84, revenue: 462 },
  { name: 'بيبسي 1.5 لتر',   nameEn: 'Pepsi 1.5L',     sales: 70, revenue: 280 },
  { name: 'خبز توست أبيض',   nameEn: 'Bread Loaf',      sales: 62, revenue: 186 },
  { name: 'ماء معدني 1.5 لتر',nameEn: 'Water 1.5L',     sales: 58, revenue:  87 },
  { name: 'أرز بسمتي 5 كجم', nameEn: 'Rice 5kg',        sales: 41, revenue: 1148 },
]

// ─── Animated counter ─────────────────────────────────────────────────────────
function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const end = value
    const duration = 800
    const step = Math.ceil(end / (duration / 16))
    const timer = setInterval(() => {
      start = Math.min(start + step, end)
      setDisplay(start)
      if (start >= end) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [value])
  return <>{prefix}{display.toLocaleString()}{suffix}</>
}

export function MarketDashboard() {
  const { lang, theme, todaySales, dailyGoal, addToast } = useAppStore()
  const t = useT(lang)
  const navigate = useNavigate()
  const lineRef    = useRef<HTMLCanvasElement>(null)
  const hourlyRef  = useRef<HTMLCanvasElement>(null)
  const doughnutRef= useRef<HTMLCanvasElement>(null)
  const lineChart   = useRef<Chart | null>(null)
  const hourlyChart = useRef<Chart | null>(null)
  const doughnutChart = useRef<Chart | null>(null)

  // Simulate live sales ticker
  const [liveSales, setLiveSales] = useState(todaySales)
  useEffect(() => {
    const id = setInterval(() => {
      const increment = Math.floor(Math.random() * 80) + 20
      setLiveSales(prev => prev + increment)
    }, 8000)
    return () => clearInterval(id)
  }, [])

  const goalPct = Math.min(Math.round((liveSales / dailyGoal) * 100), 100)
  const lowStock = MOCK_PRODUCTS.filter(p => p.stock < 50)
  const expiryWarning = MOCK_PRODUCTS.filter(p => {
    if (!p.expiryDate) return false
    const days = Math.ceil((new Date(p.expiryDate).getTime() - Date.now()) / 86400000)
    return days <= 30 && days > 0
  })
  const totalWeekSales = WEEKLY_SALES.reduce((s, d) => s + d.value, 0)

  // Build charts
  useEffect(() => {
    const isDark = theme === 'dark'
    const grid  = isDark ? '#30363d' : '#e1e4e8'
    const label = isDark ? '#7d8590' : '#636c76'

    // Weekly line chart
    if (lineRef.current) {
      lineChart.current?.destroy()
      lineChart.current = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: WEEKLY_SALES.map(d => d.label),
          datasets: [{
            label: lang === 'ar' ? 'المبيعات' : 'Sales',
            data: WEEKLY_SALES.map(d => d.value),
            borderColor: '#3fb950',
            backgroundColor: 'rgba(63,185,80,0.1)',
            fill: true, tension: 0.4,
            pointBackgroundColor: '#3fb950', pointRadius: 4,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: grid }, ticks: { color: label } },
            y: { grid: { color: grid }, ticks: { color: label, callback: v => `${Number(v)/1000}k` } },
          },
        },
      })
    }

    // Hourly bar chart
    if (hourlyRef.current) {
      hourlyChart.current?.destroy()
      const currentHour = new Date().getHours()
      hourlyChart.current = new Chart(hourlyRef.current, {
        type: 'bar',
        data: {
          labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
          datasets: [{
            data: HOURLY_DATA,
            backgroundColor: HOURLY_DATA.map((_, i) =>
              i === currentHour ? '#3fb950' : 'rgba(63,185,80,0.4)'
            ),
            borderRadius: 3,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: {
            callbacks: { label: ctx => ` ${(ctx.parsed.y ?? 0).toLocaleString()} SAR` },
          }},
          scales: {
            x: { grid: { color: 'transparent' }, ticks: { color: label, maxTicksLimit: 8 } },
            y: { grid: { color: grid }, ticks: { color: label, callback: v => `${Number(v)/1000}k` } },
          },
        },
      })
    }

    // Payment doughnut
    if (doughnutRef.current) {
      doughnutChart.current?.destroy()
      doughnutChart.current = new Chart(doughnutRef.current, {
        type: 'doughnut',
        data: {
          labels: [
            lang === 'ar' ? 'نقدي' : 'Cash',
            lang === 'ar' ? 'بطاقة' : 'Card',
            lang === 'ar' ? 'تحويل' : 'Transfer',
            lang === 'ar' ? 'آجل' : 'Credit',
          ],
          datasets: [{
            data: [PAYMENT_BREAKDOWN.cash, PAYMENT_BREAKDOWN.card, PAYMENT_BREAKDOWN.transfer, PAYMENT_BREAKDOWN.credit],
            backgroundColor: ['#3fb950','#58a6ff','#f78166','#d29922'],
            borderWidth: 2,
            borderColor: isDark ? '#161b22' : '#ffffff',
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: label, padding: 14, font: { family: 'Cairo' } } },
          },
          cutout: '65%',
        },
      })
    }

    return () => {
      lineChart.current?.destroy()
      hourlyChart.current?.destroy()
      doughnutChart.current?.destroy()
    }
  }, [theme, lang])

  return (
    <div>
      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
            {lang === 'ar' ? '🛒 لوحة تحكم السوبر ماركت' : '🛒 Supermarket Dashboard'}
          </h1>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
            {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {/* Quick Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant="primary"   size="sm" onClick={() => navigate('/app/market/pos')}>🛒 {lang === 'ar' ? 'فتح POS' : 'Open POS'}</Btn>
          <Btn variant="secondary" size="sm" onClick={() => navigate('/app/market/inventory')}>📦 {lang === 'ar' ? 'المخزون' : 'Inventory'}</Btn>
          <Btn variant="ghost"     size="sm" onClick={() => addToast('info', lang === 'ar' ? 'تم تحديث البيانات' : 'Data refreshed', lang === 'ar' ? 'تحديث' : 'Refresh')}>🔄</Btn>
        </div>
      </div>

      {/* ── Live Sales Ticker + Goal ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          marginBottom: 20,
          padding: '18px 24px',
          background: 'linear-gradient(135deg, rgba(63,185,80,0.12), rgba(63,185,80,0.04))',
          border: '1px solid rgba(63,185,80,0.3)',
          borderRadius: 'var(--r-lg)',
        }}
      >
        {/* Today sales */}
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600, marginBottom: 6 }}>
            {lang === 'ar' ? '💰 مبيعات اليوم — مباشر' : '💰 Today\'s Sales — Live'}
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', marginInlineStart: 8, animation: 'pulse 2s infinite' }} />
          </div>
          <div
            style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}
            key={liveSales}
          >
            <AnimatedNumber value={liveSales} suffix=" SAR" />
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 6 }}>
            {lang === 'ar' ? `من هدف ${dailyGoal.toLocaleString()} SAR` : `of ${dailyGoal.toLocaleString()} SAR goal`}
          </div>
        </div>
        {/* Goal progress */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 8 }}>
            <span style={{ fontWeight: 700 }}>{lang === 'ar' ? 'تقدم الهدف اليومي' : 'Daily Goal Progress'}</span>
            <span style={{ color: 'var(--success)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{goalPct}%</span>
          </div>
          <div style={{ height: 12, background: 'var(--s4)', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${goalPct}%`,
              background: goalPct >= 100 ? 'var(--success)' : `linear-gradient(90deg, var(--success), #79c0ff)`,
              borderRadius: 6,
              transition: 'width 0.8s ease',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--muted)', marginTop: 6 }}>
            <span>{lang === 'ar' ? 'متبقي: ' : 'Remaining: '}<span style={{ color: 'var(--text)', fontWeight: 600 }}>{Math.max(0, dailyGoal - liveSales).toLocaleString()} SAR</span></span>
            {goalPct >= 100 && <span style={{ color: 'var(--success)', fontWeight: 700 }}>🎉 {lang === 'ar' ? 'تم تحقيق الهدف!' : 'Goal reached!'}</span>}
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard
          icon="📊" label={lang === 'ar' ? 'مبيعات الأسبوع' : 'Weekly Sales'}
          value={`${(totalWeekSales/1000).toFixed(1)}k`}
          change="8%" up
        />
        <StatCard
          icon="🧾" label={lang === 'ar' ? 'فواتير اليوم' : "Today's Invoices"}
          value="47" change="5%" up
        />
        <StatCard
          icon="⚠️" label={lang === 'ar' ? 'مخزون منخفض' : 'Low Stock'}
          value={lowStock.length}
          change={lang === 'ar' ? 'تحتاج مراجعة' : 'Needs review'}
        />
        <StatCard
          icon="📅" label={lang === 'ar' ? 'تنتهي قريباً' : 'Expiring Soon'}
          value={expiryWarning.length}
          change={lang === 'ar' ? 'خلال 30 يوم' : 'Within 30 days'}
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-2 gap-4" style={{ gap: 20, marginBottom: 20 }}>
        <Card title={lang === 'ar' ? '📈 المبيعات الأسبوعية' : '📈 Weekly Sales'}>
          <div className="chart-container"><canvas ref={lineRef} /></div>
        </Card>
        <Card title={lang === 'ar' ? '⏰ المبيعات بالساعة (اليوم)' : '⏰ Hourly Sales (Today)'}>
          <div className="chart-container"><canvas ref={hourlyRef} /></div>
        </Card>
      </div>

      {/* ── Bottom Row ── */}
      <div className="grid grid-2 gap-4" style={{ gap: 20, marginBottom: 20 }}>
        {/* Top Products */}
        <Card title={lang === 'ar' ? '🏆 أعلى 5 منتجات مبيعاً' : '🏆 Top 5 Products'}>
          {TOP_PRODUCTS.map((p, i) => (
            <div
              key={p.name}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: i < 4 ? '1px solid var(--border)' : 'none' }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--r-sm)',
                background: i === 0 ? 'rgba(210,153,34,0.2)' : i === 1 ? 'rgba(121,192,255,0.15)' : 'var(--s3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 800, color: i === 0 ? 'var(--warning)' : 'var(--muted)',
              }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{lang === 'ar' ? p.name : p.nameEn}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{p.sales} {lang === 'ar' ? 'مبيعة' : 'sold'}</div>
              </div>
              <div style={{ textAlign: 'end' }}>
                <div className="mono" style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.85rem' }}>
                  {p.revenue.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>SAR</div>
              </div>
            </div>
          ))}
        </Card>

        {/* Payment + Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title={lang === 'ar' ? '💳 توزيع طرق الدفع' : '💳 Payment Methods'}>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <ProgressRow label={lang === 'ar' ? '💵 نقدي' : '💵 Cash'} value={PAYMENT_BREAKDOWN.cash} color="#3fb950" />
                <ProgressRow label={lang === 'ar' ? '💳 بطاقة' : '💳 Card'} value={PAYMENT_BREAKDOWN.card} color="#58a6ff" />
                <ProgressRow label={lang === 'ar' ? '📲 تحويل' : '📲 Transfer'} value={PAYMENT_BREAKDOWN.transfer} color="#f78166" />
                <ProgressRow label={lang === 'ar' ? '📋 آجل' : '📋 Credit'} value={PAYMENT_BREAKDOWN.credit} color="#d29922" />
              </div>
              <div style={{ width: 100 }}><canvas ref={doughnutRef} style={{ maxHeight: 100 }} /></div>
            </div>
          </Card>

          {/* Alerts panel */}
          <Card title={lang === 'ar' ? '🔔 تنبيهات سريعة' : '🔔 Quick Alerts'}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lowStock.slice(0, 2).map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'rgba(210,153,34,0.08)', border: '1px solid rgba(210,153,34,0.25)', borderRadius: 'var(--r-sm)' }}>
                  <span>⚠️</span>
                  <div style={{ flex: 1, fontSize: '0.78rem' }}>
                    <span style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</span>
                    <span style={{ color: 'var(--warning)', marginInlineStart: 6 }}>{p.stock} {p.unit}</span>
                  </div>
                  <Btn variant="ghost" size="sm" onClick={() => navigate('/app/market/inventory')}>+</Btn>
                </div>
              ))}
              {expiryWarning.slice(0, 1).map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'rgba(248,81,73,0.07)', border: '1px solid rgba(248,81,73,0.25)', borderRadius: 'var(--r-sm)' }}>
                  <span>📅</span>
                  <div style={{ flex: 1, fontSize: '0.78rem' }}>
                    <span style={{ fontWeight: 600 }}>{lang === 'ar' ? p.nameAr : p.name}</span>
                    <span style={{ color: 'var(--danger)', marginInlineStart: 6 }}>{p.expiryDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
