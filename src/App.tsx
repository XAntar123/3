import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, RequireAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { AppShell } from '@/components/layout/AppShell'

// Pages
import { PortalPage }   from '@/pages/PortalPage'
import { LoginPage }    from '@/pages/LoginPage'

// Admin
import { AdminDashboard }    from '@/pages/admin/AdminDashboard'
import { AdminCompanies }    from '@/pages/admin/AdminCompanies'
import { AdminSubs }         from '@/pages/admin/AdminSubs'
import { AdminUsers }        from '@/pages/admin/AdminUsers'
import { AdminReports }      from '@/pages/admin/AdminReports'
import { AdminSettings }     from '@/pages/admin/AdminSettings'
import { AdminCommissions }  from '@/pages/admin/AdminCommissions'

// Market
import { MarketDashboard }  from '@/pages/market/MarketDashboard'
import { MarketPOS }        from '@/pages/market/MarketPOS'
import { MarketInventory }  from '@/pages/market/MarketInventory'
import { MarketProducts }   from '@/pages/market/MarketProducts'
import { MarketCustomers }  from '@/pages/market/MarketCustomers'
import { MarketAccounting } from '@/pages/market/MarketAccounting'
import { MarketSuppliers }  from '@/pages/market/MarketSuppliers'
import { MarketHR }         from '@/pages/market/MarketHR'
import { MarketExpiry }     from '@/pages/market/MarketExpiry'
import { MarketReports }       from '@/pages/market/MarketReports'
import { MarketCommissions }   from '@/pages/market/MarketCommissions'
import { MarketOnlineOrders }  from '@/pages/market/MarketOnlineOrders'
import { MarketSettings }      from '@/pages/market/MarketSettings'

// Restaurant
import { RestDashboard }    from '@/pages/rest/RestDashboard'
import { RestKDS }          from '@/pages/rest/RestKDS'
import { RestWaiter }       from '@/pages/rest/RestWaiter'
import { RestTables }       from '@/pages/rest/RestTables'
import { RestMenu }         from '@/pages/rest/RestMenu'
import { RestDelivery }     from '@/pages/rest/RestDelivery'
import { RestReservations } from '@/pages/rest/RestReservations'
import { RestHR }           from '@/pages/rest/RestHR'
import { RestReports }        from '@/pages/rest/RestReports'
import { RestCommissions }    from '@/pages/rest/RestCommissions'
import { RestOnlineOrders }  from '@/pages/rest/RestOnlineOrders'

// Admin store builder
import { AdminStoreBuilder } from '@/pages/admin/AdminStoreBuilder'
import { AdminMessages }     from '@/pages/admin/AdminMessages'
import { MarketMessages }    from '@/pages/market/MarketMessages'
import { RestMessages }      from '@/pages/rest/RestMessages'

// Public store page
import { StorePage } from '@/pages/public/StorePage'

function AppInit() {
  const { theme, lang } = useAppStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  }, [theme, lang])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInit />
        <Routes>
          {/* Public */}
          <Route path="/" element={<PortalPage />} />
          <Route path="/login/:portal" element={<LoginPage />} />
          <Route path="/store/:slug" element={<StorePage />} />

          {/* Protected App Routes */}
          <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
            {/* Admin */}
            <Route path="admin"                    element={<AdminDashboard />} />
            <Route path="admin/companies"          element={<AdminCompanies />} />
            <Route path="admin/subscriptions"      element={<AdminSubs />} />
            <Route path="admin/users"              element={<AdminUsers />} />
            <Route path="admin/reports"            element={<AdminReports />} />
            <Route path="admin/settings"           element={<AdminSettings />} />
            <Route path="admin/commissions"        element={<AdminCommissions />} />
            <Route path="admin/store-builder"      element={<AdminStoreBuilder />} />
            <Route path="admin/messages"           element={<AdminMessages />} />

            {/* Market */}
            <Route path="market"                   element={<MarketDashboard />} />
            <Route path="market/pos"               element={<MarketPOS />} />
            <Route path="market/inventory"         element={<MarketInventory />} />
            <Route path="market/products"          element={<MarketProducts />} />
            <Route path="market/customers"         element={<MarketCustomers />} />
            <Route path="market/accounting"        element={<MarketAccounting />} />
            <Route path="market/suppliers"         element={<MarketSuppliers />} />
            <Route path="market/hr"                element={<MarketHR />} />
            <Route path="market/expiry"            element={<MarketExpiry />} />
            <Route path="market/reports"           element={<MarketReports />} />
            <Route path="market/commissions"       element={<MarketCommissions />} />
            <Route path="market/online-orders"     element={<MarketOnlineOrders />} />
            <Route path="market/messages"          element={<MarketMessages />} />
            <Route path="market/settings"          element={<MarketSettings />} />

            {/* Restaurant */}
            <Route path="restaurant"               element={<RestDashboard />} />
            <Route path="restaurant/kds"           element={<RestKDS />} />
            <Route path="restaurant/waiter"        element={<RestWaiter />} />
            <Route path="restaurant/tables"        element={<RestTables />} />
            <Route path="restaurant/menu"          element={<RestMenu />} />
            <Route path="restaurant/delivery"      element={<RestDelivery />} />
            <Route path="restaurant/reservations"  element={<RestReservations />} />
            <Route path="restaurant/hr"            element={<RestHR />} />
            <Route path="restaurant/reports"       element={<RestReports />} />
            <Route path="restaurant/commissions"   element={<RestCommissions />} />
            <Route path="restaurant/online-orders" element={<RestOnlineOrders />} />
            <Route path="restaurant/messages"      element={<RestMessages />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
