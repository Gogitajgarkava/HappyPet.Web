import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import * as authApi from '../api/auth'
import { getUserByEmail } from '../api/users'
import {
  refreshSession,
  setAccessToken,
  setSessionExpiredHandler,
} from '../api/client'
import type { CreateUserRequest, LoginResponse, UserResponse } from '../types/api'

type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthContextValue {
  user: UserResponse | null
  status: AuthStatus
  login: (email: string, password: string) => Promise<LoginResponse>
  register: (payload: CreateUserRequest) => Promise<UserResponse>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  reloadUser: () => Promise<UserResponse | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let cancelled = false

    setSessionExpiredHandler(() => {
      if (cancelled) return
      setAccessToken(null)
      setUser(null)
      setStatus('anonymous')
    })

    async function bootstrap() {
      const session = await refreshSession()
      if (cancelled) return

      if (!session) {
        setStatus('anonymous')
        return
      }

      try {
        const profile = await getUserByEmail(session.email)
        if (cancelled) return
        setUser(profile)
        setStatus('authenticated')
      } catch {
        if (cancelled) return
        setAccessToken(null)
        setUser(null)
        setStatus('anonymous')
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
      setSessionExpiredHandler(null)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const session = await authApi.login(email, password)
    setAccessToken(session.accessToken)
    const profile = await getUserByEmail(session.email)
    setUser(profile)
    setStatus('authenticated')
    return session
  }, [])

  const register = useCallback(async (payload: CreateUserRequest) => {
    return authApi.register(payload)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // The local session is cleared even if the server call fails.
    }
    setAccessToken(null)
    setUser(null)
    setStatus('anonymous')
  }, [])

  const logoutAll = useCallback(async () => {
    // Revokes every refresh token server-side; surface failures to the caller.
    await authApi.logoutAll()
    setAccessToken(null)
    setUser(null)
    setStatus('anonymous')
  }, [])

  const reloadUser = useCallback(async () => {
    if (!user) return null
    const profile = await getUserByEmail(user.email)
    setUser(profile)
    return profile
  }, [user])

  const value = useMemo(
    () => ({ user, status, login, register, logout, logoutAll, reloadUser }),
    [user, status, login, register, logout, logoutAll, reloadUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
