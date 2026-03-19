/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'

export type UserRole = 'Admin' | 'User'

type AuthUser = {
  name: string
  email: string
  role: UserRole
}

type AuthContextValue = {
  user: AuthUser
  setRole: (role: UserRole) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>('Admin')

  const value = useMemo<AuthContextValue>(
    () => ({
      user: {
        name: 'Alex Morgan',
        email: 'alex.morgan@logi.example',
        role,
      },
      setRole: (r) => setRoleState(r),
    }),
    [role],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

