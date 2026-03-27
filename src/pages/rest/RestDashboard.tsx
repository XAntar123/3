import React, { useEffect, useRef, useState } from 'react'
import { Chart, registerables } from 'chart.js'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { StatCard, Card, Btn } from '@/components/ui'
import { MOCK_ORDERS, MOCK_TABLES, ORDER_DIST } from '@/data/mockData'
import type { Order } from '@/types'

Chart.register(...registerables)

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(dateStr: string, lang: 'ar' | 'en') {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return lang === 'ar' ? `${diff} ث` : `${diff}s`
  if (diff < 3600) return lang === 'ar' ? `${Math.floor(diff/60)} د` : `${Math.floor(diff/60)}m`
  return lang === 'ar' ? `${Math.floor(diff/3600)} س` : `${Math.floor(diff/3600)}h`
}

const STATUS_COLORS: Record<string, string> = {
  new: 'var(--info)', preparing: 'var(--warning)', ready: 'var(--success)',
  delivered: 'var(--muted)', cancelled: 'var(--danger)',
}
const STATUS_AR: Record<string, string> = {
  new: 'جديدة', preparing: 'تحضير', ready: 'جاهزة', delivered: 'مُسلَّمة', cancelled: 'ملغاة',
}
const STATUS_EN: Record<string, string> = {
  new: 'New', preparing: 'Preparing', ready: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled',
}

export function RestDashboard() {
  const { lang, theme, addToast } = useAppStore()
  const navigate = useNavigate()
  const doughnutRef = useRef<HTMLCanvasElement>(null)
  const revenueRef  = useRef<HTMLCanvasElement>(null)
  const dChart = useRef<Chart | null>(null)
  const rChart = useRef<Chart | null>(null)

  // Simulate live order stream
  const [liveOrders, setLiveOrders] = useState<Order[]>(MOCK_ORDERS)
  const [newOrderFlash, setNewOrderFlash] = useState(false)

  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() > 0.6) {
        const fakeOrder: Order = {
          id: `live-${Date.now()}`,
          tableId: `t${Math.floor(Math.random() * 6) + 1}`,
          waiter: lang === 'ar' ? 'ليلى' : 'Layla',
          items: [{ menuItem: { id: 'm1', name: 'Shawarma', nameAr: 'شاورما دجاج', category: 'main', price: 25, available: true, preparationTime: 10 }, qty: 1 }],
          status: 'new',
          total: 25 + Math.floor(Math.random() * 60),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        setLiveOrders(prev => [fakeOrder, ...prev.slice(0, 8)])
        setNewOrderFlash(true)
        setTimeout(() => setNewOrderFlash(false), 2000)
        addToast('info', lang === 'ar' ? `طلبية جديدة — طاولة ${fakeOrder.tableId?.replace('t','')}` : `New order — Table ${fakeOrder.tableId?.replace('t','')}`, '🆕')
      }
    }, 15000)
    return () => clearInterval(id)
  }, [lang])

  // Build charts
  useEffect(() => {
    const isDark = theme === 'dark'
    const grid  = isDark ? '#30363d' : '#e1e4e8'
    const lbl   = isDark ? '#7d8590' : '#636c76'

    if (doughnutRef.current) {
      dChart.current?.destroy()
      dChart.current = new Chart(doughnutRef.current, {
        type: 'doughnut',
        data: {
          labels: [lang === 'ar' ? 'داخل' : 'Dine In', lang === 'ar' ? 'توصيل' : 'Delivery', lang === 'ar' ? 'تيك أواي' : 'Takeaway'],
          datasets: [{
            data: [ORDER_DIST.dine_in, ORDER_DIST.delivery, ORDER_DIST.takeaway],
            backgroundColor: ['#f78166','#58a6ff','#3fb950'],
            borderWidth: 2, borderColor: isDark ? '#161b22' : '#ffffff',
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: lbl, padding: 12, font: { family: 'Cairo', size: 11 } } } },
          cutout: '68%',
        },
      })
    }

    // Revenue bars (last 7 days)
    const days = lang === 'ar'
      ? ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']
      : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
    const revData = [3200, 4100, 3800, 5200, 6500, 7800, 6200]

    if (revenueRef.current) {
      rChart.current?.destroy()
      rChart.current = new Chart(revenueRef.current, {
        type: 'bar',
        data: {
          labels: days,
          datasets: [{
            data: revData,
            backgroundColor: revData.map((v, i) =>
              v === Math.max(...revData) ? '#f78166' : 'rgba(247,129,102,0.45)'
            ),
            borderRadius: 5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: {
            callbacks: { label: ctx => ` ${(ctx.parsed.y ?? 0).toLocaleString()} SAR` },
          }},
          scales: {
            x: { grid: { color: 'transparent' }, ticks: { color: lbl } },
            y: { grid: { color: grid }, ticks: { color: lbl, callback: v => `${Number(v)/1000}k` } },
          },
        },
      })
    }

    return () => { dChart.current?.destroy(); rChart.current?.destroy() }
  }, [theme, lang])

  const activeOrders    = liveOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled')
  const newCount        = liveOrders.filter(o => o.status === 'new').length
  const preparingCount  = liveOrders.filter(o => o.status === 'preparing').length
  const readyCount      = liveOrders.filter(o => o.status === 'ready').length
  const todayRevenue    = liveOrders.reduce((s, o) => s + o.total, 0)
  const occupiedTables  = MOCK_TABLES.filter(t => t.status === 'occupied').length
  const totalTables     = MOCK_TABLES.length
  const occupancyPct    = Math.round((occupiedTables / totalTables) * 100)

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
            {lang === 'ar' ? '🍽️ لوحة تحكم المطعم' : '🍽️ Restaurant Dashboard'}
          </h1>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
            {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant="primary"   size="sm" onClick={() => navigate('/app/restaurant/waiter')}>🛎️ {lang === 'ar' ? 'طلبية جديدة' : 'New Order'}</Btn>
          <Btn variant="secondary" size="sm" onClick={() => navigate('/app/restaurant/kds')}>🍳 KDS</Btn>
          <Btn variant="ghost"     size="sm" onClick={() => navigate('/app/restaurant/tables')}>🪑 {lang === 'ar' ? 'الطاولات' : 'Tables'}</Btn>
        </div>
      </div>

      {/* ── Live Status Strip ── */}
      <div
        style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20,
          padding: '16px 20px',
          background: 'linear-gradient(135deg, rgba(247,129,102,0.1), rgba(247,129,102,0.04))',
          border: `1px solid ${newOrderFlash ? 'var(--rest-primary)' : 'rgba(247,129,102,0.25)'}`,
          borderRadius: 'var(--r-lg)',
          transition: 'border-color 0.3s ease',
        }}
      >
        {[
          { label: lang === 'ar' ? '🆕 جديدة' : '🆕 New', value: newCount, color: 'var(--info)' },
          { label: lang === 'ar' ? '🍳 تحضير' : '🍳 Preparing', value: preparingCount, color: 'var(--warning)' },
          { label: lang === 'ar' ? '✅ جاهزة' : '✅ Ready', value: readyCount, color: 'var(--success)' },
          { label: lang === 'ar' ? '💰 إيرادات اليوم' : '💰 Today Revenue', value: `${todayRevenue}`, color: 'var(--rest-primary)', suffix: ' SAR' },
        ].map(item => (
          <div key={item.label} style={{ textAlign: 'center' }}>
            <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: item.color }}>
              {item.value}{item.suffix ?? ''}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 20, gap: 16 }}>
        <StatCard icon="📋" label={lang === 'ar' ? 'طلبيات اليوم' : "Today's Orders"} value={liveOrders.length} change="5%" up />
        <StatCard icon="🪑" label={lang === 'ar' ? 'الطاولات المشغولة' : 'Occupied Tables'} value={`${occupiedTables}/${totalTables}`} change={`${occupancyPct}%`} up />
        <StatCard icon="⏱️" label={lang === 'ar' ? 'متوسط وقت التحضير' : 'Avg Prep Time'} value={lang === 'ar' ? '14 دقيقة' : '14 min'} />
        <StatCard icon="👥" label={lang === 'ar' ? 'أغطية اليوم' : "Today's Covers"} value="87" change="12%" up />
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-2 gap-4" style={{ gap: 20, marginBottom: 20 }}>
        <Card title={lang === 'ar' ? '📊 توزيع الطلبيات' : '📊 Order Distribution'}>
          <div className="chart-container"><canvas ref={doughnutRef} /></div>
        </Card>
        <Card title={lang === 'ar' ? '💰 إيرادات الأسبوع' : '💰 Weekly Revenue'}>
          <div className="chart-container"><canvas ref={revenueRef} /></div>
        </Card>
      </div>

      {/* ── Table Occupancy + Live Orders ── */}
      <div className="grid grid-2 gap-4" style={{ gap: 20 }}>
        {/* Occupancy */}
        <Card title={lang === 'ar' ? '🪑 إشغال الطاولات' : '🪑 Table Occupancy'}>
          {/* Gauge */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <svg width="140" height="80" viewBox="0 0 140 80">
                <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="var(--s4)" strokeWidth="10" strokeLinecap="round" />
                <path
                  d="M 10 75 A 60 60 0 0 1 130 75"
                  fill="none"
                  stroke="var(--rest-primary)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${occupancyPct * 1.88} 188`}
                />
              </svg>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', color: 'var(--rest-primary)' }}>
                  {occupancyPct}%
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(['available','occupied','reserved','cleaning'] as const).map(s => {
              const count = MOCK_TABLES.filter(t => t.status === s).length
              const colors: Record<string, string> = { available: 'var(--success)', occupied: 'var(--rest-primary)', reserved: 'var(--warning)', cleaning: 'var(--info)' }
              const labelsAr: Record<string, string> = { available: 'متاحة', occupied: 'مشغولة', reserved: 'محجوزة', cleaning: 'تنظيف' }
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--s3)', borderRadius: 'var(--r-sm)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors[s], flexShrink: 0 }} />
                  <span style={{ fontSize: '0.75rem', flex: 1 }}>{lang === 'ar' ? labelsAr[s] : s}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: colors[s], fontSize: '0.85rem' }}>{count}</span>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Live order stream */}
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{lang === 'ar' ? '🔴 الطلبيات المباشرة' : '🔴 Live Orders'}</span>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
            </div>
          }
          action={<Btn variant="ghost" size="sm" onClick={() => navigate('/app/restaurant/kds')}>→</Btn>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 240, overflowY: 'auto' }}>
            {activeOrders.slice(0, 6).map(o => (
              <div
                key={o.id}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'var(--s3)', borderRadius: 'var(--r-sm)', borderInlineStart: `3px solid ${STATUS_COLORS[o.status]}` }}
              >
                <span style={{ fontSize: '1rem' }}>{o.isDelivery ? '🚴' : '🪑'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {o.isDelivery ? o.customerName : `${lang === 'ar' ? 'طاولة' : 'Table'} ${o.tableId?.replace('t','')}`}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>
                    {o.items.length} {lang === 'ar' ? 'أصناف' : 'items'} · {timeAgo(o.createdAt, lang)}
                  </div>
                </div>
                <div style={{ textAlign: 'end' }}>
                  <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700 }}>{o.total} SAR</div>
                  <span style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 99, background: `${STATUS_COLORS[o.status]}20`, color: STATUS_COLORS[o.status], fontWeight: 700 }}>
                    {lang === 'ar' ? STATUS_AR[o.status] : STATUS_EN[o.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
