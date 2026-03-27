import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useAppStore } from '@/store/useAppStore'
import { Topbar } from './Topbar'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '@/components/ui/Toast'

export function AppShell() {
  const { user } = useAuth()
  const { theme, lang } = useAppStore()

  // Sync HTML attributes on mount and when theme/lang change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
    if (user?.portal) {
      document.documentElement.setAttribute('data-portal', user.portal)
    }
  }, [theme, lang, user?.portal])

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar />
        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
