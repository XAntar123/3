import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { hasPermission } from '@/auth/permissions'
import type { Portal } from '@/types'

interface BottomNavItem {
  icon: string
  labelAr: string
  labelEn: string
  path: string
  perm?: string
}

const MARKET_BOTTOM: BottomNavItem[] = [
  { icon: '📊', labelAr: 'الرئيسية', labelEn: 'Home',      path: '/app/market' },
  { icon: '🛒', labelAr: 'البيع',    labelEn: 'POS',       path: '/app/market/pos',       perm: 'market.pos' },
  { icon: '📦', labelAr: 'المخزون',  labelEn: 'Stock',     path: '/app/market/inventory', perm: 'market.inventory' },
  { icon: '👤', labelAr: 'العملاء',  labelEn: 'Customers', path: '/app/market/customers', perm: 'market.customers' },
  { icon: '📈', labelAr: 'التقارير', labelEn: 'Reports',   path: '/app/market/reports',   perm: 'market.reports' },
]

const REST_BOTTOM: BottomNavItem[] = [
  { icon: '📊', labelAr: 'الرئيسية', labelEn: 'Home',     path: '/app/restaurant' },
  { icon: '🍳', labelAr: 'المطبخ',   labelEn: 'Kitchen',  path: '/app/restaurant/kds',   perm: 'rest.kds' },
  { icon: '🛎️', labelAr: 'النادل',   labelEn: 'Waiter',   path: '/app/restaurant/waiter',perm: 'rest.waiter' },
  { icon: '🪑', labelAr: 'الطاولات', labelEn: 'Tables',   path: '/app/restaurant/tables',perm: 'rest.tables' },
  { icon: '📈', labelAr: 'التقارير', labelEn: 'Reports',  path: '/app/restaurant/reports',perm: 'rest.reports' },
]

const ADMIN_BOTTOM: BottomNavItem[] = [
  { icon: '📊', labelAr: 'الرئيسية',  labelEn: 'Home',    path: '/app/admin' },
  { icon: '🏢', labelAr: 'الشركات',   labelEn: 'Companies',path: '/app/admin/companies' },
  { icon: '💳', labelAr: 'الاشتراكات',labelEn: 'Subs',    path: '/app/admin/subscriptions' },
  { icon: '💬', labelAr: 'الرسائل',   labelEn: 'Messages',path: '/app/admin/messages' },
  { icon: '📈', labelAr: 'التقارير',  labelEn: 'Reports', path: '/app/admin/reports' },
]

const NAV_MAP: Record<Portal, BottomNavItem[]> = {
  admin: ADMIN_BOTTOM,
  market: MARKET_BOTTOM,
  restaurant: REST_BOTTOM,
}

export function MobileBottomNav() {
  const { user } = useAuth()
  const { lang } = useAppStore()
  const location = useLocation()

  if (!user) return null

  const portal = user.portal ?? 'admin'
  const userPerms = user.permissions ?? []
  const items = NAV_MAP[portal].filter(item =>
    !item.perm || hasPermission(userPerms, item.perm)
  )

  // Hide bottom nav on POS page (uses its own cart bar)
  const isPOS = location.pathname.includes('/pos')

  return (
    <nav className={`mobile-bottom-nav${isPOS ? ' hidden' : ''}`} role="navigation" aria-label="Bottom navigation">
      {items.map(item => {
        const isActive = item.path.split('/').length === 3
          ? location.pathname === item.path
          : location.pathname.startsWith(item.path)
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={`mobile-bottom-item${isActive ? ' active' : ''}`}
            aria-label={lang === 'ar' ? item.labelAr : item.labelEn}
          >
            <span className="mobile-bottom-icon">{item.icon}</span>
            <span className="mobile-bottom-label">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
