import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { UserRole } from '../data/constants'

interface CitizenUser {
  type: 'citizen'
  name: string
  phone: string
  ward: number
}

interface OfficialUser {
  type: 'official'
  name: string
  phone: string
  role: UserRole
  roleName: string
}

type User = CitizenUser | OfficialUser

interface AuthContextType {
  user: User | null
  login: (user: User) => void
  logout: () => void
  isOfficial: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('egs_user')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })

  useEffect(() => {
    if (user) localStorage.setItem('egs_user', JSON.stringify(user))
    else localStorage.removeItem('egs_user')
  }, [user])

  const login = useCallback((u: User) => setUser(u), [])
  const logout = useCallback(() => setUser(null), [])
  const isOfficial = user?.type === 'official'

  return (
    <AuthContext.Provider value={{ user, login, logout, isOfficial }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
