import { createContext, useContext } from 'react'
import type { AuthSession, AuthStatus } from './types/auth.types'

export interface AuthContextValue {
  status: AuthStatus
  session: AuthSession | null
  sessionGeneration: number
  message: 'expired' | 'invalidSession' | 'signOutUnconfirmed' | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  retry: () => void
  authorizedRequest: (path: string, init?: RequestInit) => Promise<unknown>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
