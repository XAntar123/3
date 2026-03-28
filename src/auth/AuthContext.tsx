import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { User, Portal } from '@/types'
import { MOCK_USERS } from '@/data/mockData'
import { loadEmployeePermsFromStorage } from './permissions'

interface AuthContextValue {
  user: User | null
  token: string | null
  portal: Portal | null
  isLoading: boolean
  login: (email: string, portal: Portal) => Promise<boolean>
  logout: () => void
  setPortal: (portal: Portal) => void
}

const SESSION_DURATION = 8 * 60 * 60 * 1000 // 8 hours
const STORAGE_KEY = 'nexaerp_session'

interface SessionData {
  user: User
  token: string
  expiresAt: number
  portal: Portal
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [portal, setPortalState] = useState<Portal | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const session: SessionData = JSON.parse(raw)
        if (session.expiresAt > Date.now()) {
          setUser(session.user)
          setToken(session.token)
          setPortalState(session.portal)
        } else {
          localStorage.removeItem(STORAGE_KEY)
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, selectedPortal: Portal): Promise<boolean> => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 400))

    const foundUser = MOCK_USERS.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.portal === selectedPortal
    )

    if (!foundUser) return false

    // Load permissions from employee record (or fall back to role defaults)
    const permissions = loadEmployeePermsFromStorage(foundUser.id, foundUser.role)
    const userWithPerms: User = { ...foundUser, permissions }

    // Simulate JWT token
    const simulatedToken = btoa(JSON.stringify({
      sub: foundUser.id,
      email: foundUser.email,
      role: foundUser.role,
      portal: selectedPortal,
      iat: Date.now(),
      exp: Date.now() + SESSION_DURATION,
    }))

    const session: SessionData = {
      user: userWithPerms,
      token: simulatedToken,
      expiresAt: Date.now() + SESSION_DURATION,
      portal: selectedPortal,
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    setUser(userWithPerms)
    setToken(simulatedToken)
    setPortalState(selectedPortal)
    return true
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setToken(null)
    setPortalState(null)
  }, [])

  const setPortal = useCallback((p: Portal) => {
    setPortalState(p)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, portal, isLoading, login, logout, setPortal }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

// Higher-order component for protected routes
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!user) {
    // Redirect to portal selector
    window.location.href = '/'
    return null
  }

  return <>{children}</>
}
