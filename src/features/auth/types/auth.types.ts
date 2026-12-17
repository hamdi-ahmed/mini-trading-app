export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
  user: AuthUser
}

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'unavailable'
