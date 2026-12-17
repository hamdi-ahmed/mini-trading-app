import { ApiError, apiRequest } from '../../../lib/api'
import { ENDPOINTS } from '../../../constants/endpoints'
import type { AuthSession, AuthUser } from '../types/auth.types'

const storageKey = 'afaq.auth.session'

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function isUser(value: unknown): value is AuthUser {
  return (
    isRecord(value) &&
    ['id', 'email', 'firstName', 'lastName'].every((key) => typeof value[key] === 'string')
  )
}

function isSession(value: unknown): value is AuthSession {
  return (
    isRecord(value) &&
    typeof value.accessToken === 'string' &&
    value.accessToken.length > 0 &&
    typeof value.refreshToken === 'string' &&
    value.refreshToken.length > 0 &&
    typeof value.expiresAt === 'number' &&
    Number.isFinite(value.expiresAt) &&
    isUser(value.user)
  )
}

function parseSession(value: unknown, user?: AuthUser): AuthSession {
  if (
    !isRecord(value) ||
    typeof value.accessToken !== 'string' ||
    !value.accessToken ||
    typeof value.refreshToken !== 'string' ||
    !value.refreshToken ||
    typeof value.expiresIn !== 'number' ||
    !Number.isFinite(value.expiresIn) ||
    value.expiresIn <= 0 ||
    value.tokenType !== 'Bearer'
  ) {
    throw new ApiError('Backend returned an invalid authentication response')
  }
  const responseUser = user ?? value.user
  if (!isUser(responseUser)) throw new ApiError('Backend returned an invalid user')
  return {
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
    expiresAt: Date.now() + value.expiresIn * 1000,
    user: responseUser,
  }
}

export function readSession(): AuthSession | null {
  const stored = sessionStorage.getItem(storageKey)
  if (!stored) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    throw new Error('Stored session is invalid')
  }
  if (!isSession(parsed)) {
    throw new Error('Stored session is invalid')
  }
  return parsed
}

export function writeSession(session: AuthSession | null) {
  if (session) sessionStorage.setItem(storageKey, JSON.stringify(session))
  else sessionStorage.removeItem(storageKey)
}

export async function login(email: string, password: string): Promise<AuthSession> {
  return parseSession(
    await apiRequest(ENDPOINTS.auth.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),
  )
}

export async function refresh(session: AuthSession): Promise<AuthSession> {
  return parseSession(
    await apiRequest(ENDPOINTS.auth.refresh, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    }),
    session.user,
  )
}
