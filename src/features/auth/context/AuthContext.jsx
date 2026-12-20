import { useCallback, useEffect, useState } from 'react'
import { tokenStorage } from '../../../api/client'
import { authApi } from '../api/authApi'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [activeCompany, setActiveCompany] = useState(null)
  const [activeRole, setActiveRole] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.getToken()))

  const applySession = useCallback((payload) => {
    if (payload.token) {
      tokenStorage.setToken(payload.token)
    }
    if (payload.active_company?.id) {
      tokenStorage.setCompanyId(payload.active_company.id)
    }
    setUser(payload.user)
    setActiveCompany(payload.active_company || null)
    setActiveRole(payload.active_role || null)
  }, [])

  const clearSession = useCallback(() => {
    tokenStorage.clearAll()
    setUser(null)
    setActiveCompany(null)
    setActiveRole(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setLoading(false)
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    if (!tokenStorage.getToken()) {
      return
    }

    let cancelled = false
    authApi
      .me()
      .then((data) => {
        if (!cancelled) {
          applySession(data)
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [applySession, clearSession])

  const login = async (credentials) => {
    const data = await authApi.login(credentials)
    applySession(data)
    return data
  }

  const registerCompany = async (payload) => {
    const data = await authApi.registerCompany(payload)
    applySession(data)
    return data
  }

  const registerCustomer = async (payload) => {
    const data = await authApi.registerCustomer(payload)
    applySession(data)
    return data
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      clearSession()
    }
  }

  const switchCompany = async (companyId) => {
    tokenStorage.setCompanyId(companyId)
    const data = await authApi.me()
    applySession(data)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        activeCompany,
        activeRole,
        loading,
        isAuthenticated: Boolean(user),
        login,
        registerCompany,
        registerCustomer,
        logout,
        switchCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

