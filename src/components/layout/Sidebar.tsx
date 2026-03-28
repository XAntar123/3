import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { useT } from '@/i18n'
import { hasPermission } from '@/auth/permissions'
import type { Portal } from '@/types'

interface NavItem {
  icon: string
  labelKey: string
  path: string
  perm?: string   // permission key required; absent = always visible
}

const ADMIN_NAV: NavItem[] = [
  { icon: '📊', labelKey: 'dashboard',     path: '/app/admin' },
  { icon: '🏢', labelKey: 'companies',     path: '/app/admin/companies' },
  { icon: '💳', labelKey: 'subscriptions', path: '/app/admin/subscriptions' },
  { icon: '👥', labelKey: 'users',         path: '/app/admin/users' },
  { icon: '💰', labelKey: 'commissions',   path: '/app/admin/commissions' },
  { icon: '🌐', labelKey: 'store_builder', path: '/app/admin/store-builder' },
  { icon: '💬', labelKey: 'messages',      path: '/app/admin/messages' },
  { icon: '📈', labelKey: 'reports',       path: '/app/admin/reports' },
  { icon: '⚙️', labelKey: 'settings',      path: '/app/admin/settings' },
]

const MARKET_NAV: NavItem[] = [
  { icon: '📊', labelKey: 'dashboard',     path: '/app/market' },
  { icon: '🛒', labelKey: 'pos',           path: '/app/market/pos',           perm: 'market.pos' },
  { icon: '📦', labelKey: 'inventory',     path: '/app/market/inventory',     perm: 'market.inventory' },
  { icon: '🏷️', labelKey: 'products',      path: '/app/market/products',      perm: 'market.products' },
  { icon: '👤', labelKey: 'customers',     path: '/app/market/customers',     perm: 'market.customers' },
  { icon: '🏦', labelKey: 'accounting',    path: '/app/market/accounting',    perm: 'market.accounting' },
  { icon: '💰', labelKey: 'commissions',   path: '/app/market/commissions',   perm: 'market.commissions' },
  { icon: '🌐', labelKey: 'online_orders', path: '/app/market/online-orders', perm: 'market.online_orders' },
  { icon: '💬', labelKey: 'messages',      path: '/app/market/messages',      perm: 'market.messages' },
  { icon: '⚙️', labelKey: 'settings',      path: '/app/market/settings',      perm: 'market.settings' },
  { icon: '🚛', labelKey: 'suppliers',     path: '/app/market/suppliers',     perm: 'market.suppliers' },
  { icon: '👨‍💼', labelKey: 'hr',            path: '/app/market/hr',            perm: 'market.hr' },
  { icon: '📅', labelKey: 'expiry',        path: '/app/market/expiry',        perm: 'market.expiry' },
  { icon: '📈', labelKey: 'reports',       path: '/app/market/reports',       perm: 'market.reports' },
]

const REST_NAV: NavItem[] = [
  { icon: '📊', labelKey: 'dashboard',     path: '/app/restaurant' },
  { icon: '🍳', labelKey: 'kitchen',       path: '/app/restaurant/kds',          perm: 'rest.kds' },
  { icon: '🛎️', labelKey: 'waiter',        path: '/app/restaurant/waiter',        perm: 'rest.waiter' },
  { icon: '🪑', labelKey: 'tables',        path: '/app/restaurant/tables',        perm: 'rest.tables' },
  { icon: '📋', labelKey: 'menu',          path: '/app/restaurant/menu',          perm: 'rest.menu' },
  { icon: '🚴', labelKey: 'delivery',      path: '/app/restaurant/delivery',      perm: 'rest.delivery' },
  { icon: '📆', labelKey: 'reservations',  path: '/app/restaurant/reservations',  perm: 'rest.reservations' },
  { icon: '💰', labelKey: 'commissions',   path: '/app/restaurant/commissions',   perm: 'rest.commissions' },
  { icon: '🌐', labelKey: 'online_orders', path: '/app/restaurant/online-orders', perm: 'rest.online_orders' },
  { icon: '💬', labelKey: 'messages',      path: '/app/restaurant/messages',      perm: 'rest.messages' },
  { icon: '👨‍💼', labelKey: 'hr',            path: '/app/restaurant/hr',            perm: 'rest.hr' },
  { icon: '📈', labelKey: 'reports',       path: '/app/restaurant/reports',       perm: 'rest.reports' },
]

const NAV_MAP: Record<Portal, NavItem[]> = {
  admin: ADMIN_NAV,
  market: MARKET_NAV,
  restaurant: REST_NAV,
}

const PORTAL_NAMES: Record<Portal, { ar: string; en: string; icon: string }> = {
  admin:      { ar: 'NexaERP Admin',  en: 'NexaERP Admin',  icon: '🛡️' },
  market:     { ar: 'سوبر ماركت النور', en: 'Nour Market', icon: '🛒' },
  restaurant: { ar: 'مطعم البرج',      en: 'Al Burj Rest.', icon: '🍽️' },
}

export function Sidebar() {
  const { user, logout } = useAuth()
  const { sidebarOpen, setSidebarOpen, lang } = useAppStore()
  const t = useT(lang)
  const navigate = useNavigate()

  const portal = user?.portal ?? 'admin'
  const userPerms = user?.permissions ?? []
  const allNavItems = NAV_MAP[portal]
  // Admin users (admin.*) see everything; others filtered by perm key
  const navItems = allNavItems.filter(item =>
    !item.perm || hasPermission(userPerms, item.perm)
  )
  const portalInfo = PORTAL_NAMES[portal]

  function handleNavClick() {
    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={clsx('sidebar-overlay', sidebarOpen && 'visible')}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={clsx('sidebar', sidebarOpen ? 'open' : '')}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">{portalInfo.icon}</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">
              {lang === 'ar' ? portalInfo.ar : portalInfo.en}
            </span>
            <span className="sidebar-logo-sub">{user?.role}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.split('/').length === 3}
              className={({ isActive }) => clsx('sidebar-item', isActive && 'active')}
              onClick={handleNavClick}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{t(item.labelKey as Parameters<typeof t>[0])}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button
            className="sidebar-item"
            style={{ width: '100%', background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontFamily: 'Cairo,sans-serif' }}
            onClick={() => { logout(); navigate('/') }}
          >
            <span className="sidebar-icon">🚪</span>
            <span className="sidebar-label">{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
