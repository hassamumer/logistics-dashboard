import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { UnauthorizedPage } from '../../pages/UnauthorizedPage'

export function RequireRole({
  roles,
  children,
}: {
  roles: Array<'Admin' | 'User'>
  children: ReactNode
}) {
  const { user } = useAuth()
  if (roles.includes(user.role)) return <>{children}</>
  return <UnauthorizedPage />
}

